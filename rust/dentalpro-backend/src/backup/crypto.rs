//! DentalPro encrypted backup container (`DPBK1`) and secret envelope helpers.
//!
//! Binary layout matches `backend-offline-kit/scripts/DentalPro.Common.ps1` byte
//! for byte: `"DPBK1" (5) || IV (16) || AES-256-CBC-PKCS7(payload) || HMAC-SHA256 (32)`.

use std::fmt;
use std::fs;
use std::path::{Path, PathBuf};

use aes::Aes256;
use aes::cipher::{BlockModeDecrypt, BlockModeEncrypt, KeyIvInit, block_padding::Pkcs7};
use base64::Engine as _;
use base64::engine::general_purpose::STANDARD as BASE64;
use hmac::{Hmac, KeyInit, Mac};
use sha2_digest::{Digest, Sha256};

const MAGIC: &[u8; 5] = b"DPBK1";
const IV_LEN: usize = 16;
const MAC_LEN: usize = 32;
const KEY_LEN: usize = 32;
const SECRET_PREFIX: &str = "dpsec1:";
const OAUTH_KEY_DOMAIN: &[u8] = b"dentalpro:google-oauth-token:v1";

type Aes256CbcEnc = cbc::Encryptor<Aes256>;
type Aes256CbcDec = cbc::Decryptor<Aes256>;
type HmacSha256 = Hmac<Sha256>;

/// A 256-bit symmetric key whose `Debug` output is always redacted.
#[derive(Clone)]
pub struct BackupKey([u8; KEY_LEN]);

impl fmt::Debug for BackupKey {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("BackupKey([REDACTED])")
    }
}

impl BackupKey {
    /// Creates a key from raw bytes.
    #[must_use]
    pub fn from_bytes(bytes: [u8; KEY_LEN]) -> Self {
        Self(bytes)
    }

    /// Parses a 64-character hex string into a 256-bit key.
    ///
    /// # Errors
    /// Returns an error if the hex string is invalid or not 32 bytes.
    pub fn from_hex(hex_str: &str) -> Result<Self, BackupError> {
        let decoded = hex::decode(hex_str.trim())
            .map_err(|_| BackupError::InvalidKey("backup key must be valid hex".to_string()))?;
        let bytes: [u8; KEY_LEN] = decoded
            .try_into()
            .map_err(|_| BackupError::InvalidKey("backup key must be 32 bytes".to_string()))?;
        Ok(Self(bytes))
    }

    /// Generates a fresh cryptographically random 256-bit key.
    #[must_use]
    pub fn generate() -> Self {
        let mut bytes = [0u8; KEY_LEN];
        rand::fill(&mut bytes);
        Self(bytes)
    }

    /// Encodes the key as lowercase hex for storing in `backup.key`.
    #[must_use]
    pub fn to_hex(&self) -> String {
        hex::encode(self.0)
    }

    /// Exposes the raw bytes for cryptographic primitives only.
    #[must_use]
    pub fn as_bytes(&self) -> &[u8; KEY_LEN] {
        &self.0
    }

    /// Derives a domain-separated subkey for encrypting OAuth tokens at rest.
    #[must_use]
    pub fn oauth_token_key(&self) -> Self {
        let mut hasher = Sha256::new();
        hasher.update(self.0);
        hasher.update(OAUTH_KEY_DOMAIN);
        let digest = hasher.finalize();
        let mut out = [0u8; KEY_LEN];
        out.copy_from_slice(&digest);
        Self(out)
    }
}

/// Errors produced by backup crypto, archive, database dump, or Drive sync.
#[derive(Debug, thiserror::Error)]
pub enum BackupError {
    #[error("invalid backup key: {0}")]
    InvalidKey(String),
    #[error("backup integrity check failed: {0}")]
    Integrity(String),
    #[error("invalid archive entry: {0}")]
    Archive(String),
    #[error("backup i/o failed: {0}")]
    Io(#[from] std::io::Error),
    #[error("database backup tool failed: {0}")]
    DatabaseTool(String),
    #[error("google drive request failed: {0}")]
    GoogleDrive(String),
    #[error("configuration error: {0}")]
    Config(String),
}

/// Encrypts `plaintext` into the `DPBK1` authenticated binary container.
///
/// # Errors
/// Returns an error if HMAC initialization fails (never for a 32-byte key).
pub fn encrypt_dpbk1(key: &BackupKey, plaintext: &[u8]) -> Result<Vec<u8>, BackupError> {
    let mut iv = [0u8; IV_LEN];
    rand::fill(&mut iv);

    let ciphertext = Aes256CbcEnc::new(key.as_bytes().into(), &iv.into())
        .encrypt_padded_vec::<Pkcs7>(plaintext);

    let mut out = Vec::with_capacity(MAGIC.len() + IV_LEN + ciphertext.len() + MAC_LEN);
    out.extend_from_slice(MAGIC);
    out.extend_from_slice(&iv);
    out.extend_from_slice(&ciphertext);

    let mut mac = <HmacSha256 as KeyInit>::new_from_slice(key.as_bytes())
        .map_err(|_| BackupError::InvalidKey("hmac key init failed".to_string()))?;
    mac.update(&out);
    let tag = mac.finalize().into_bytes();
    out.extend_from_slice(&tag);
    Ok(out)
}

/// Verifies the HMAC in constant time and decrypts a `DPBK1` container.
///
/// # Errors
/// Returns [`BackupError::Integrity`] when truncated, tampered, wrong key, or
/// unknown format magic.
pub fn decrypt_dpbk1(key: &BackupKey, container: &[u8]) -> Result<Vec<u8>, BackupError> {
    let min_len = MAGIC.len() + IV_LEN + 16 + MAC_LEN;
    if container.len() < min_len {
        return Err(BackupError::Integrity(
            "backup file is too short or damaged".to_string(),
        ));
    }

    let body_len = container.len() - MAC_LEN;
    let (body, tag) = container.split_at(body_len);

    let mut mac = <HmacSha256 as KeyInit>::new_from_slice(key.as_bytes())
        .map_err(|_| BackupError::InvalidKey("hmac key init failed".to_string()))?;
    mac.update(body);
    mac.verify_slice(tag).map_err(|_| {
        BackupError::Integrity("backup checksum (HMAC) failed or key is wrong".to_string())
    })?;

    if &body[..MAGIC.len()] != MAGIC {
        return Err(BackupError::Integrity("unknown backup format".to_string()));
    }

    let iv_start = MAGIC.len();
    let iv_end = iv_start + IV_LEN;
    let mut iv = [0u8; IV_LEN];
    iv.copy_from_slice(&body[iv_start..iv_end]);
    let ciphertext = &body[iv_end..];

    Aes256CbcDec::new(key.as_bytes().into(), &iv.into())
        .decrypt_padded_vec::<Pkcs7>(ciphertext)
        .map_err(|_| BackupError::Integrity("backup decryption failed".to_string()))
}

/// Encrypts a short secret string (e.g. OAuth token) for storage in PostgreSQL.
///
/// # Errors
/// Returns an error if encryption fails.
pub fn encrypt_secret(master_key: &BackupKey, plaintext: &str) -> Result<String, BackupError> {
    let subkey = master_key.oauth_token_key();
    let encrypted = encrypt_dpbk1(&subkey, plaintext.as_bytes())?;
    Ok(format!("{SECRET_PREFIX}{}", BASE64.encode(encrypted)))
}

/// Decrypts a secret string produced by [`encrypt_secret`].
///
/// # Errors
/// Returns an error if the prefix is missing, base64 is invalid, or integrity fails.
pub fn decrypt_secret(master_key: &BackupKey, encoded: &str) -> Result<String, BackupError> {
    let raw_b64 = encoded
        .strip_prefix(SECRET_PREFIX)
        .ok_or_else(|| BackupError::Integrity("unknown secret envelope".to_string()))?;
    let bytes = BASE64
        .decode(raw_b64)
        .map_err(|_| BackupError::Integrity("corrupt secret encoding".to_string()))?;
    let subkey = master_key.oauth_token_key();
    let plain = decrypt_dpbk1(&subkey, &bytes)?;
    String::from_utf8(plain)
        .map_err(|_| BackupError::Integrity("secret payload is not valid UTF-8".to_string()))
}

/// Computes lowercase SHA-256 hex digest of a byte slice.
#[must_use]
pub fn sha256_hex(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    hex::encode(hasher.finalize())
}

/// Returns the path of the `backup.key` file inside `backup_root`.
#[must_use]
pub fn backup_key_path(backup_root: &Path) -> PathBuf {
    backup_root.join("secrets").join("backup.key")
}

/// Loads the master backup key from `DENTALPRO_BACKUP_KEY` or `backup.key`.
/// If neither exists, generates and persists a new key in `<backup_root>/secrets/backup.key`.
///
/// # Errors
/// Returns an error if a configured key is malformed or disk I/O fails.
pub fn load_or_create_backup_key(backup_root: &Path) -> Result<(BackupKey, String), BackupError> {
    if let Ok(env_key) = std::env::var("DENTALPRO_BACKUP_KEY")
        && !env_key.trim().is_empty()
    {
        return Ok((BackupKey::from_hex(&env_key)?, "env".to_string()));
    }

    let key_path = backup_key_path(backup_root);
    if key_path.exists() {
        let content = fs::read_to_string(&key_path)?;
        return Ok((BackupKey::from_hex(&content)?, "file".to_string()));
    }

    if let Some(parent) = key_path.parent() {
        fs::create_dir_all(parent)?;
    }
    let key = BackupKey::generate();
    fs::write(&key_path, key.to_hex())?;
    restrict_file_permissions(&key_path);
    Ok((key, "generated".to_string()))
}

/// Checks whether a backup key is already configured without creating one.
#[must_use]
pub fn has_backup_key(backup_root: &Path) -> bool {
    if std::env::var("DENTALPRO_BACKUP_KEY")
        .map(|v| !v.trim().is_empty())
        .unwrap_or(false)
    {
        return true;
    }
    backup_key_path(backup_root).exists()
}

#[cfg(unix)]
fn restrict_file_permissions(path: &Path) {
    use std::os::unix::fs::PermissionsExt;
    let _ = fs::set_permissions(path, fs::Permissions::from_mode(0o600));
}

#[cfg(not(unix))]
fn restrict_file_permissions(_path: &Path) {}

/// Generates a URL-safe base64 string from `byte_len` CSPRNG bytes.
#[must_use]
pub fn random_urlsafe_token(byte_len: usize) -> String {
    let mut bytes = vec![0u8; byte_len];
    rand::fill(&mut bytes);
    base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(bytes)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dpbk1_round_trip_and_tamper_detection() {
        let key = BackupKey::generate();
        let payload = b"DentalPro DB dump + patient X-rays payload!";
        let encrypted = encrypt_dpbk1(&key, payload).expect("encrypt succeeds");
        assert!(encrypted.starts_with(MAGIC));

        let decrypted = decrypt_dpbk1(&key, &encrypted).expect("decrypt succeeds");
        assert_eq!(decrypted, payload);

        let wrong_key = BackupKey::generate();
        assert!(decrypt_dpbk1(&wrong_key, &encrypted).is_err());

        let mut tampered = encrypted.clone();
        let flip_idx = MAGIC.len() + IV_LEN + 1;
        tampered[flip_idx] ^= 0x01;
        assert!(decrypt_dpbk1(&key, &tampered).is_err());
    }

    #[test]
    fn secret_envelope_round_trip_uses_derived_key() {
        let master = BackupKey::generate();
        let encoded = encrypt_secret(&master, "ya29.refresh-token-value").expect("encrypt secret");
        assert!(encoded.starts_with(SECRET_PREFIX));
        assert!(!encoded.contains("refresh-token"));

        let decoded = decrypt_secret(&master, &encoded).expect("decrypt secret");
        assert_eq!(decoded, "ya29.refresh-token-value");
    }

    #[test]
    fn debug_redacts_backup_key() {
        let key = BackupKey::generate();
        assert_eq!(format!("{key:?}"), "BackupKey([REDACTED])");
    }
}
