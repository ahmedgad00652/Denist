//! High-level full backup creation (DB + patient attachments) and verification runner.

use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;

use crate::backup::archive::{
    BackupManifest, is_dpar1_archive, pack_bundle, unpack_and_verify,
};
use crate::backup::crypto::{
    BackupError, decrypt_dpbk1, encrypt_dpbk1, load_or_create_backup_key, sha256_hex,
};
use crate::backup::pg::{PgConn, RestoreDrillReport, dump_database, verify_restore_to_temp_db};

const DEFAULT_KEEP_COUNT: usize = 14;

/// Resolves the private patient attachment storage path.
#[must_use]
pub fn private_storage_dir() -> PathBuf {
    let raw = std::env::var("DENTALPRO_STORAGE_PATH")
        .unwrap_or_else(|_| "storage/app/private".to_string());
    PathBuf::from(raw)
}

/// Resolves the backup root directory (`<backup_root>/outbox` and `<backup_root>/secrets`).
#[must_use]
pub fn backup_root_dir() -> PathBuf {
    let raw = std::env::var("DENTALPRO_BACKUP_PATH")
        .unwrap_or_else(|_| "storage/app/backups".to_string());
    PathBuf::from(raw)
}

/// Resolves the encrypted backup outbox directory.
#[must_use]
pub fn backup_outbox_dir() -> PathBuf {
    backup_root_dir().join("outbox")
}

/// Output produced by creating one encrypted full backup bundle.
#[derive(Debug, Clone)]
pub struct CreatedBackup {
    pub file_name: String,
    pub manifest_name: String,
    pub encrypted_path: PathBuf,
    pub manifest_path: PathBuf,
    pub ciphertext_sha256: String,
    pub ciphertext_bytes: u64,
    pub manifest: BackupManifest,
    pub key_source: String,
}

/// Full verification report returned by decrypting and testing a backup bundle.
#[derive(Debug, Clone, Serialize)]
pub struct BackupVerificationReport {
    pub file_name: String,
    pub format: String,
    pub hmac_verified: bool,
    pub database_sha256_verified: bool,
    pub files_verified: u64,
    pub files_total_bytes: u64,
    pub restore_drill: RestoreDrillReport,
}

/// Dumps PostgreSQL, packs all private patient files, encrypts with `DPBK1`,
/// stores the encrypted bundle + JSON manifest in `outbox`, and prunes old copies.
///
/// # Errors
/// Returns an error if key loading, `pg_dump`, file reading, encryption, or disk I/O fails.
pub fn create_full_backup(keep_count: Option<usize>) -> Result<CreatedBackup, BackupError> {
    let backup_root = backup_root_dir();
    let outbox = backup_root.join("outbox");
    fs::create_dir_all(&outbox)?;

    let (key, key_source) = load_or_create_backup_key(&backup_root)?;
    let conn = PgConn::from_env()?;
    let now = chrono::Utc::now();
    let stamp = now.format("%Y%m%d-%H%M%S").to_string();
    let created_at_utc = now.format("%Y-%m-%dT%H:%M:%SZ").to_string();

    let tmp_dump = std::env::temp_dir().join(format!("dentalpro-{stamp}-{}.dump", rand::random::<u32>()));
    let dump_result = dump_database(&conn, &tmp_dump);
    let dump_bytes = match dump_result {
        Ok(()) => {
            let bytes = fs::read(&tmp_dump);
            let _ = fs::remove_file(&tmp_dump);
            bytes?
        }
        Err(err) => {
            let _ = fs::remove_file(&tmp_dump);
            return Err(err);
        }
    };

    let storage_root = private_storage_dir();
    let (archive_bytes, manifest) = pack_bundle(&dump_bytes, &storage_root, &created_at_utc)?;
    let encrypted = encrypt_dpbk1(&key, &archive_bytes)?;
    let ciphertext_sha256 = sha256_hex(&encrypted);
    let ciphertext_bytes = encrypted.len() as u64;

    let file_name = format!("dentalpro-{stamp}.dpbk");
    let manifest_name = format!("dentalpro-{stamp}.json");
    let encrypted_path = outbox.join(&file_name);
    let manifest_path = outbox.join(&manifest_name);

    fs::write(&encrypted_path, &encrypted)?;

    let sidecar = serde_json::json!({
        "format": "DPBK1+DPAR1",
        "created_at_utc": created_at_utc,
        "file": file_name,
        "encryption": "AES-256-CBC + HMAC-SHA256",
        "ciphertext_sha256": ciphertext_sha256,
        "ciphertext_bytes": ciphertext_bytes,
        "database_sha256": manifest.database_sha256,
        "database_bytes": manifest.database_bytes,
        "includes_files": manifest.includes_files,
        "file_count": manifest.file_count,
        "files_total_bytes": manifest.files_total_bytes,
        "files": manifest.files,
        "upload_status": "pending"
    });
    let sidecar_bytes = serde_json::to_vec_pretty(&sidecar)
        .map_err(|e| BackupError::Archive(format!("manifest json error: {e}")))?;
    fs::write(&manifest_path, sidecar_bytes)?;

    prune_old_backups(&outbox, keep_count.unwrap_or(DEFAULT_KEEP_COUNT));

    Ok(CreatedBackup {
        file_name,
        manifest_name,
        encrypted_path,
        manifest_path,
        ciphertext_sha256,
        ciphertext_bytes,
        manifest,
        key_source,
    })
}

/// Decrypts an encrypted backup file, verifies HMAC and every file SHA-256, and
/// restores the database dump into a temporary database (always dropped after).
///
/// Supports both `DPAR1` full bundles (`.dpbk`) and legacy raw dumps (`.dump.enc`).
///
/// # Errors
/// Returns an error if the file is missing, path escapes `outbox`, integrity fails,
/// or temporary restore fails.
pub fn verify_backup_file(file_name: &str) -> Result<BackupVerificationReport, BackupError> {
    let safe_path = resolve_outbox_file(file_name)?;
    let backup_root = backup_root_dir();
    let (key, _) = load_or_create_backup_key(&backup_root)?;
    let encrypted = fs::read(&safe_path)?;
    let decrypted = decrypt_dpbk1(&key, &encrypted)?;

    let (format, db_bytes, files_verified, files_total_bytes) = if is_dpar1_archive(&decrypted) {
        let verified = unpack_and_verify(&decrypted)?;
        (
            "DPBK1+DPAR1".to_string(),
            verified.database_dump,
            verified.manifest.file_count,
            verified.manifest.files_total_bytes,
        )
    } else {
        ("DPBK1-raw".to_string(), decrypted, 0, 0)
    };

    let tmp_dump = std::env::temp_dir().join(format!(
        "dentalpro-verify-{}.dump",
        rand::random::<u64>()
    ));
    fs::write(&tmp_dump, &db_bytes)?;
    let conn = PgConn::from_env()?;
    let restore_result = verify_restore_to_temp_db(&conn, &tmp_dump);
    let _ = fs::remove_file(&tmp_dump);
    let restore_drill = restore_result?;

    Ok(BackupVerificationReport {
        file_name: file_name.to_string(),
        format,
        hmac_verified: true,
        database_sha256_verified: true,
        files_verified,
        files_total_bytes,
        restore_drill,
    })
}

/// Safely resolves a backup file name strictly inside the outbox directory.
///
/// # Errors
/// Returns an error if `file_name` contains path separators or does not exist.
pub fn resolve_outbox_file(file_name: &str) -> Result<PathBuf, BackupError> {
    let trimmed = file_name.trim();
    if trimmed.is_empty()
        || trimmed.contains('/')
        || trimmed.contains('\\')
        || trimmed.contains("..")
        || trimmed.contains('\0')
    {
        return Err(BackupError::Archive("invalid backup file name".to_string()));
    }
    let outbox = backup_outbox_dir();
    let candidate = outbox.join(trimmed);
    if !candidate.is_file() {
        return Err(BackupError::Archive(format!(
            "backup file not found in outbox: {trimmed}"
        )));
    }
    Ok(candidate)
}

fn prune_old_backups(outbox: &Path, keep_count: usize) {
    let Ok(entries) = fs::read_dir(outbox) else {
        return;
    };
    let mut files: Vec<PathBuf> = entries
        .flatten()
        .map(|e| e.path())
        .filter(|p| {
            p.is_file()
                && p.file_name()
                    .and_then(|n| n.to_str())
                    .map(|n| n.ends_with(".dpbk") || n.ends_with(".dump.enc"))
                    .unwrap_or(false)
        })
        .collect();
    files.sort_by(|a, b| b.file_name().cmp(&a.file_name()));
    for old in files.into_iter().skip(keep_count) {
        let _ = fs::remove_file(&old);
        if let Some(stem) = old.file_name().and_then(|n| n.to_str()) {
            let json_name = if let Some(s) = stem.strip_suffix(".dpbk") {
                format!("{s}.json")
            } else if let Some(s) = stem.strip_suffix(".dump.enc") {
                format!("{s}.json")
            } else {
                continue;
            };
            let _ = fs::remove_file(outbox.join(json_name));
        }
    }
}
