//! Deterministic, path-traversal-proof `DPAR1` bundle format for DentalPro backups.
//!
//! Each bundle carries `database.dump`, `manifest.json`, and every file found under
//! the private patient storage directory under `files/<relative-path>`.

use std::collections::BTreeMap;
use std::fs;
use std::path::{Component, Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::backup::crypto::{BackupError, sha256_hex};

pub const ARCHIVE_MAGIC: &[u8; 6] = b"DPAR1\n";
pub const DATABASE_ENTRY: &str = "database.dump";
pub const MANIFEST_ENTRY: &str = "manifest.json";
const FILES_PREFIX: &str = "files/";
const MAX_ENTRY_PATH_LEN: usize = 512;

/// Checksum metadata for one archived patient attachment.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct ArchivedFileEntry {
    pub path: String,
    pub size_bytes: u64,
    pub sha256: String,
}

/// Integrity manifest stored inside every `DPAR1` bundle and mirrored next to it.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct BackupManifest {
    pub format: String,
    pub encryption: String,
    pub created_at_utc: String,
    pub database_file: String,
    pub database_sha256: String,
    pub database_bytes: u64,
    pub includes_files: bool,
    pub file_count: u64,
    pub files_total_bytes: u64,
    pub files: Vec<ArchivedFileEntry>,
}

/// Verified unpacked backup contents.
#[derive(Debug)]
pub struct VerifiedBundle {
    pub manifest: BackupManifest,
    pub database_dump: Vec<u8>,
    pub files: Vec<(String, Vec<u8>)>,
}

/// Rejects absolute paths, drive prefixes, backslashes, `..`, and control characters.
fn validate_entry_name(name: &str) -> Result<(), BackupError> {
    if name.is_empty() || name.len() > MAX_ENTRY_PATH_LEN {
        return Err(BackupError::Archive("entry path length invalid".to_string()));
    }
    if name.starts_with('/') || name.contains('\\') || name.contains('\0') || name.contains(':') {
        return Err(BackupError::Archive(format!("unsafe archive path: {name}")));
    }
    if name.chars().any(char::is_control) {
        return Err(BackupError::Archive("control char in archive path".to_string()));
    }
    for component in Path::new(name).components() {
        match component {
            Component::Normal(_) => {}
            _ => {
                return Err(BackupError::Archive(format!(
                    "disallowed path component in {name}"
                )));
            }
        }
    }
    Ok(())
}

/// Collects regular files recursively in deterministic sorted order.
pub fn scan_private_files(root: &Path) -> Result<Vec<(String, PathBuf, u64)>, BackupError> {
    if !root.exists() {
        return Ok(Vec::new());
    }
    let mut found = Vec::new();
    collect_dir(root, root, &mut found)?;
    found.sort_by(|a, b| a.0.cmp(&b.0));
    Ok(found)
}

fn collect_dir(
    root: &Path,
    current: &Path,
    out: &mut Vec<(String, PathBuf, u64)>,
) -> Result<(), BackupError> {
    for entry in fs::read_dir(current)? {
        let entry = entry?;
        let file_type = entry.file_type()?;
        let path = entry.path();
        if file_type.is_symlink() {
            // Never follow symlinks when archiving private storage.
            continue;
        }
        if file_type.is_dir() {
            collect_dir(root, &path, out)?;
        } else if file_type.is_file() {
            let rel = path
                .strip_prefix(root)
                .map_err(|_| BackupError::Archive("failed to strip storage root".to_string()))?;
            let rel_posix = rel
                .components()
                .map(|c| c.as_os_str().to_string_lossy())
                .collect::<Vec<_>>()
                .join("/");
            validate_entry_name(&rel_posix)?;
            let size = entry.metadata()?.len();
            out.push((rel_posix, path, size));
        }
    }
    Ok(())
}

/// Returns total file count and byte size currently stored in `storage_root`.
pub fn private_storage_stats(storage_root: &Path) -> Result<(u64, u64), BackupError> {
    let files = scan_private_files(storage_root)?;
    let count = files.len() as u64;
    let total_bytes = files.iter().map(|(_, _, sz)| *sz).sum();
    Ok((count, total_bytes))
}

fn write_entry(buf: &mut Vec<u8>, name: &str, data: &[u8]) -> Result<(), BackupError> {
    validate_entry_name(name)?;
    let name_bytes = name.as_bytes();
    let name_len = u32::try_from(name_bytes.len())
        .map_err(|_| BackupError::Archive("entry name too long".to_string()))?;
    let data_len = u64::try_from(data.len())
        .map_err(|_| BackupError::Archive("entry data too large".to_string()))?;
    buf.extend_from_slice(&name_len.to_le_bytes());
    buf.extend_from_slice(name_bytes);
    buf.extend_from_slice(&data_len.to_le_bytes());
    buf.extend_from_slice(data);
    Ok(())
}

/// Packs `dump_bytes` and all files under `storage_root` into a `DPAR1` archive.
///
/// # Errors
/// Returns an error if any file path is unsafe, unreadable, or serialization fails.
pub fn pack_bundle(
    dump_bytes: &[u8],
    storage_root: &Path,
    created_at_utc: &str,
) -> Result<(Vec<u8>, BackupManifest), BackupError> {
    let discovered = scan_private_files(storage_root)?;
    let mut archived_files = Vec::with_capacity(discovered.len());
    let mut raw_entries: Vec<(String, Vec<u8>)> = Vec::with_capacity(discovered.len());
    let mut files_total_bytes = 0u64;

    for (rel_posix, abs_path, _) in discovered {
        let bytes = fs::read(&abs_path)?;
        let size = bytes.len() as u64;
        files_total_bytes += size;
        let archive_name = format!("{FILES_PREFIX}{rel_posix}");
        validate_entry_name(&archive_name)?;
        archived_files.push(ArchivedFileEntry {
            path: rel_posix,
            size_bytes: size,
            sha256: sha256_hex(&bytes),
        });
        raw_entries.push((archive_name, bytes));
    }

    let manifest = BackupManifest {
        format: "DPAR1".to_string(),
        encryption: "DPBK1 (AES-256-CBC + HMAC-SHA256)".to_string(),
        created_at_utc: created_at_utc.to_string(),
        database_file: DATABASE_ENTRY.to_string(),
        database_sha256: sha256_hex(dump_bytes),
        database_bytes: dump_bytes.len() as u64,
        includes_files: true,
        file_count: archived_files.len() as u64,
        files_total_bytes,
        files: archived_files,
    };

    let manifest_json = serde_json::to_vec_pretty(&manifest)
        .map_err(|e| BackupError::Archive(format!("manifest json error: {e}")))?;

    let approx_size = ARCHIVE_MAGIC.len()
        + dump_bytes.len()
        + manifest_json.len()
        + usize::try_from(files_total_bytes).unwrap_or(0)
        + (raw_entries.len() + 2) * 128;
    let mut buf = Vec::with_capacity(approx_size);
    buf.extend_from_slice(ARCHIVE_MAGIC);
    write_entry(&mut buf, MANIFEST_ENTRY, &manifest_json)?;
    write_entry(&mut buf, DATABASE_ENTRY, dump_bytes)?;
    for (name, bytes) in &raw_entries {
        write_entry(&mut buf, name, bytes)?;
    }
    buf.extend_from_slice(&0u32.to_le_bytes());

    Ok((buf, manifest))
}

/// Checks whether decrypted bytes are a `DPAR1` full bundle or a legacy raw dump.
#[must_use]
pub fn is_dpar1_archive(bytes: &[u8]) -> bool {
    bytes.starts_with(ARCHIVE_MAGIC)
}

/// Unpacks a `DPAR1` archive and verifies SHA-256 checksums for the database
/// dump and every single patient file against the embedded manifest.
///
/// # Errors
/// Returns an error on malformed framing, traversal paths, missing entries, or
/// any checksum/size mismatch.
pub fn unpack_and_verify(archive_bytes: &[u8]) -> Result<VerifiedBundle, BackupError> {
    if !is_dpar1_archive(archive_bytes) {
        return Err(BackupError::Archive("missing DPAR1 magic header".to_string()));
    }

    let mut cursor = ARCHIVE_MAGIC.len();
    let mut manifest_bytes: Option<Vec<u8>> = None;
    let mut dump_bytes: Option<Vec<u8>> = None;
    let mut file_map: BTreeMap<String, Vec<u8>> = BTreeMap::new();

    loop {
        if cursor + 4 > archive_bytes.len() {
            return Err(BackupError::Archive("truncated entry name length".to_string()));
        }
        let name_len = u32::from_le_bytes(
            archive_bytes[cursor..cursor + 4]
                .try_into()
                .map_err(|_| BackupError::Archive("invalid name len bytes".to_string()))?,
        ) as usize;
        cursor += 4;
        if name_len == 0 {
            break;
        }
        if name_len > MAX_ENTRY_PATH_LEN || cursor + name_len + 8 > archive_bytes.len() {
            return Err(BackupError::Archive("truncated archive entry header".to_string()));
        }
        let name = std::str::from_utf8(&archive_bytes[cursor..cursor + name_len])
            .map_err(|_| BackupError::Archive("entry name is not UTF-8".to_string()))?
            .to_string();
        cursor += name_len;
        validate_entry_name(&name)?;

        let data_len = u64::from_le_bytes(
            archive_bytes[cursor..cursor + 8]
                .try_into()
                .map_err(|_| BackupError::Archive("invalid data len bytes".to_string()))?,
        );
        cursor += 8;
        let data_len_usize = usize::try_from(data_len)
            .map_err(|_| BackupError::Archive("entry size exceeds platform limit".to_string()))?;
        if cursor + data_len_usize > archive_bytes.len() {
            return Err(BackupError::Archive(format!("truncated entry body: {name}")));
        }
        let data = archive_bytes[cursor..cursor + data_len_usize].to_vec();
        cursor += data_len_usize;

        if name == MANIFEST_ENTRY {
            manifest_bytes = Some(data);
        } else if name == DATABASE_ENTRY {
            dump_bytes = Some(data);
        } else if let Some(rel) = name.strip_prefix(FILES_PREFIX) {
            validate_entry_name(rel)?;
            if file_map.insert(rel.to_string(), data).is_some() {
                return Err(BackupError::Archive(format!("duplicate file entry: {rel}")));
            }
        } else {
            return Err(BackupError::Archive(format!("unexpected archive entry: {name}")));
        }
    }

    let manifest_raw = manifest_bytes
        .ok_or_else(|| BackupError::Archive("missing manifest.json".to_string()))?;
    let manifest: BackupManifest = serde_json::from_slice(&manifest_raw)
        .map_err(|e| BackupError::Archive(format!("invalid manifest.json: {e}")))?;
    let database_dump = dump_bytes
        .ok_or_else(|| BackupError::Archive("missing database.dump".to_string()))?;

    if database_dump.len() as u64 != manifest.database_bytes
        || sha256_hex(&database_dump) != manifest.database_sha256
    {
        return Err(BackupError::Integrity(
            "database dump checksum mismatch inside archive".to_string(),
        ));
    }

    if file_map.len() as u64 != manifest.file_count {
        return Err(BackupError::Integrity(format!(
            "archived file count mismatch: found {}, manifest says {}",
            file_map.len(),
            manifest.file_count
        )));
    }

    let mut verified_files = Vec::with_capacity(manifest.files.len());
    for entry in &manifest.files {
        validate_entry_name(&entry.path)?;
        let bytes = file_map
            .remove(&entry.path)
            .ok_or_else(|| BackupError::Integrity(format!("missing file: {}", entry.path)))?;
        if bytes.len() as u64 != entry.size_bytes || sha256_hex(&bytes) != entry.sha256 {
            return Err(BackupError::Integrity(format!(
                "file checksum mismatch: {}",
                entry.path
            )));
        }
        verified_files.push((entry.path.clone(), bytes));
    }

    if !file_map.is_empty() {
        return Err(BackupError::Integrity(
            "archive contains unlisted extra files".to_string(),
        ));
    }

    Ok(VerifiedBundle {
        manifest,
        database_dump,
        files: verified_files,
    })
}

/// Safely extracts verified patient files into `target_dir`.
///
/// # Errors
/// Returns an error if any path fails traversal validation or writing fails.
pub fn extract_files_to(bundle: &VerifiedBundle, target_dir: &Path) -> Result<usize, BackupError> {
    fs::create_dir_all(target_dir)?;
    let canon_root = fs::canonicalize(target_dir)?;
    let mut written = 0usize;

    for (rel, bytes) in &bundle.files {
        validate_entry_name(rel)?;
        let dest = target_dir.join(rel);
        if let Some(parent) = dest.parent() {
            fs::create_dir_all(parent)?;
            let canon_parent = fs::canonicalize(parent)?;
            if !canon_parent.starts_with(&canon_root) {
                return Err(BackupError::Archive(format!(
                    "refused to extract outside target directory: {rel}"
                )));
            }
        }
        fs::write(&dest, bytes)?;
        written += 1;
    }
    Ok(written)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bundle_round_trip_with_patient_files() {
        let base = std::env::temp_dir().join(format!(
            "dentalpro-archive-test-{}",
            rand::random::<u64>()
        ));
        let patient_dir = base.join("patients").join("1");
        fs::create_dir_all(&patient_dir).expect("create dir");
        fs::write(patient_dir.join("xray.bin"), b"FAKE-XRAY-DATA").expect("write xray");
        fs::write(patient_dir.join("consent.pdf"), b"%PDF-1.4 sample").expect("write pdf");

        let dump = b"PGDMP-FAKE-DATABASE-CONTENT";
        let (packed, manifest) = pack_bundle(dump, &base, "2026-12-22T10:00:00Z").expect("pack");
        assert_eq!(manifest.file_count, 2);
        assert!(manifest.includes_files);

        let verified = unpack_and_verify(&packed).expect("unpack and verify");
        assert_eq!(verified.database_dump, dump);
        assert_eq!(verified.files.len(), 2);

        let restore_dir = std::env::temp_dir().join(format!(
            "dentalpro-restore-test-{}",
            rand::random::<u64>()
        ));
        let count = extract_files_to(&verified, &restore_dir).expect("extract");
        assert_eq!(count, 2);
        assert_eq!(
            fs::read(restore_dir.join("patients/1/xray.bin")).expect("read xray"),
            b"FAKE-XRAY-DATA"
        );

        let _ = fs::remove_dir_all(&base);
        let _ = fs::remove_dir_all(&restore_dir);
    }

    #[test]
    fn traversal_paths_are_rejected() {
        assert!(validate_entry_name("../secret.key").is_err());
        assert!(validate_entry_name("/etc/passwd").is_err());
        assert!(validate_entry_name("patients\\1\\a.png").is_err());
        assert!(validate_entry_name("C:/windows/win.ini").is_err());
        assert!(validate_entry_name("patients/1/ok.png").is_ok());
    }
}
