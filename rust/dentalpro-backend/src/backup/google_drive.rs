//! Direct Google Drive OAuth 2.0 (PKCE S256) and Drive API v3 upload client.
//!
//! Uses only the least-privilege `https://www.googleapis.com/auth/drive.file` scope
//! so DentalPro can only access backup files and folders it created itself.

use base64::Engine as _;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use serde::Deserialize;
use serde_json::{Value, json};
use sha2_digest::{Digest, Sha256};
use url::Url;

use crate::backup::crypto::{BackupError, random_urlsafe_token, sha256_hex};

const GOOGLE_AUTH_ENDPOINT: &str = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT: &str = "https://oauth2.googleapis.com/token";
const GOOGLE_REVOKE_ENDPOINT: &str = "https://oauth2.googleapis.com/revoke";
const GOOGLE_DRIVE_API: &str = "https://www.googleapis.com/drive/v3";
const GOOGLE_DRIVE_UPLOAD_API: &str = "https://www.googleapis.com/upload/drive/v3/files";
pub const DRIVE_FILE_SCOPE: &str = "https://www.googleapis.com/auth/drive.file";

/// OAuth token payload returned by Google. `Debug` redacts all token material.
#[derive(Deserialize)]
pub struct TokenResponse {
    pub access_token: String,
    pub refresh_token: Option<String>,
    pub expires_in: Option<i64>,
    pub scope: Option<String>,
}

impl std::fmt::Debug for TokenResponse {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("TokenResponse")
            .field("access_token", &"[REDACTED]")
            .field("refresh_token", &self.refresh_token.as_ref().map(|_| "[REDACTED]"))
            .field("expires_in", &self.expires_in)
            .field("scope", &self.scope)
            .finish()
    }
}

/// Basic identity of the connected Google account.
#[derive(Debug, Clone)]
pub struct GoogleAccountInfo {
    pub email: Option<String>,
    pub display_name: Option<String>,
}

/// Result of uploading one encrypted backup bundle to Google Drive.
#[derive(Debug, Clone)]
pub struct DriveUploadResult {
    pub file_id: String,
    pub file_name: String,
}

/// Generated authorization URL plus state hash and PKCE verifier to store server-side.
pub struct AuthStart {
    pub auth_url: String,
    pub state_hash: String,
    pub code_verifier: String,
}

fn http_client() -> Result<reqwest::Client, BackupError> {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()
        .map_err(|e| BackupError::GoogleDrive(format!("http client init failed: {e}")))
}

/// Builds a Google OAuth 2.0 authorization URL with PKCE S256 and offline access.
///
/// # Errors
/// Returns an error if the base auth URL cannot be constructed.
pub fn build_auth_url(client_id: &str, redirect_uri: &str) -> Result<AuthStart, BackupError> {
    let raw_state = random_urlsafe_token(32);
    let state_hash = sha256_hex(raw_state.as_bytes());
    let code_verifier = random_urlsafe_token(48);

    let mut hasher = Sha256::new();
    hasher.update(code_verifier.as_bytes());
    let code_challenge = URL_SAFE_NO_PAD.encode(hasher.finalize());

    let mut url = Url::parse(GOOGLE_AUTH_ENDPOINT)
        .map_err(|_| BackupError::GoogleDrive("invalid google auth url".to_string()))?;
    url.query_pairs_mut()
        .append_pair("client_id", client_id.trim())
        .append_pair("redirect_uri", redirect_uri.trim())
        .append_pair("response_type", "code")
        .append_pair("scope", DRIVE_FILE_SCOPE)
        .append_pair("access_type", "offline")
        .append_pair("prompt", "consent")
        .append_pair("include_granted_scopes", "true")
        .append_pair("code_challenge", &code_challenge)
        .append_pair("code_challenge_method", "S256")
        .append_pair("state", &raw_state);

    Ok(AuthStart {
        auth_url: url.into(),
        state_hash,
        code_verifier,
    })
}

/// Exchanges a one-time authorization code + PKCE verifier for Google tokens.
///
/// # Errors
/// Returns a sanitized error if Google rejects the exchange or network fails.
pub async fn exchange_code(
    client_id: &str,
    client_secret: &str,
    redirect_uri: &str,
    code: &str,
    code_verifier: &str,
) -> Result<TokenResponse, BackupError> {
    let body = url::form_urlencoded::Serializer::new(String::new())
        .append_pair("code", code)
        .append_pair("client_id", client_id.trim())
        .append_pair("client_secret", client_secret.trim())
        .append_pair("redirect_uri", redirect_uri.trim())
        .append_pair("code_verifier", code_verifier)
        .append_pair("grant_type", "authorization_code")
        .finish();

    post_token_form(body).await
}

/// Uses a stored refresh token to obtain a fresh short-lived access token.
///
/// # Errors
/// Returns a sanitized error if Google rejects the refresh token (e.g. revoked).
pub async fn refresh_access_token(
    client_id: &str,
    client_secret: &str,
    refresh_token: &str,
) -> Result<TokenResponse, BackupError> {
    let body = url::form_urlencoded::Serializer::new(String::new())
        .append_pair("refresh_token", refresh_token)
        .append_pair("client_id", client_id.trim())
        .append_pair("client_secret", client_secret.trim())
        .append_pair("grant_type", "refresh_token")
        .finish();

    post_token_form(body).await
}

async fn post_token_form(body: String) -> Result<TokenResponse, BackupError> {
    let client = http_client()?;
    let response = client
        .post(GOOGLE_TOKEN_ENDPOINT)
        .header("Content-Type", "application/x-www-form-urlencoded")
        .body(body)
        .send()
        .await
        .map_err(|_| BackupError::GoogleDrive("could not reach Google OAuth server".to_string()))?;

    if !response.status().is_success() {
        let err_json: Value = response.json().await.unwrap_or(Value::Null);
        let code = err_json
            .get("error")
            .and_then(Value::as_str)
            .unwrap_or("oauth_error");
        return Err(BackupError::GoogleDrive(format!(
            "Google token request failed ({code})"
        )));
    }

    response
        .json::<TokenResponse>()
        .await
        .map_err(|_| BackupError::GoogleDrive("invalid token response from Google".to_string()))
}

/// Best-effort revocation when the doctor disconnects Google Drive.
pub async fn revoke_token(token: &str) {
    let Ok(client) = http_client() else { return };
    let body = url::form_urlencoded::Serializer::new(String::new())
        .append_pair("token", token)
        .finish();
    let _ = client
        .post(GOOGLE_REVOKE_ENDPOINT)
        .header("Content-Type", "application/x-www-form-urlencoded")
        .body(body)
        .send()
        .await;
}

/// Fetches the connected Google account email and display name via Drive API.
///
/// # Errors
/// Returns an error if the Drive API rejects the token or network fails.
pub async fn fetch_account_info(access_token: &str) -> Result<GoogleAccountInfo, BackupError> {
    let client = http_client()?;
    let response = client
        .get(format!("{GOOGLE_DRIVE_API}/about?fields=user(emailAddress,displayName)"))
        .bearer_auth(access_token)
        .send()
        .await
        .map_err(|_| BackupError::GoogleDrive("could not reach Google Drive API".to_string()))?;

    if !response.status().is_success() {
        return Err(BackupError::GoogleDrive(format!(
            "Drive account check failed (HTTP {})",
            response.status().as_u16()
        )));
    }
    let body: Value = response
        .json()
        .await
        .map_err(|_| BackupError::GoogleDrive("invalid Drive account response".to_string()))?;
    let user = body.get("user");
    Ok(GoogleAccountInfo {
        email: user
            .and_then(|u| u.get("emailAddress"))
            .and_then(Value::as_str)
            .map(str::to_string),
        display_name: user
            .and_then(|u| u.get("displayName"))
            .and_then(Value::as_str)
            .map(str::to_string),
    })
}

/// Verifies an existing folder ID or creates a dedicated backup folder in Drive.
///
/// # Errors
/// Returns an error if Drive cannot create or inspect the folder.
pub async fn ensure_backup_folder(
    access_token: &str,
    folder_name: &str,
    existing_folder_id: Option<&str>,
) -> Result<String, BackupError> {
    let client = http_client()?;
    if let Some(id) = existing_folder_id.map(str::trim).filter(|s| !s.is_empty()) {
        let check = client
            .get(format!("{GOOGLE_DRIVE_API}/files/{id}?fields=id,trashed"))
            .bearer_auth(access_token)
            .send()
            .await;
        if let Ok(resp) = check
            && resp.status().is_success()
            && let Ok(val) = resp.json::<Value>().await
            && !val.get("trashed").and_then(Value::as_bool).unwrap_or(false)
        {
            return Ok(id.to_string());
        }
    }

    let safe_name = folder_name.trim().replace('\'', "");
    let final_name = if safe_name.is_empty() {
        "DentalPro Backups"
    } else {
        safe_name.as_str()
    };

    // Look for an existing DentalPro folder created by this app before creating a new one.
    let mut search_url = Url::parse(&format!("{GOOGLE_DRIVE_API}/files"))
        .map_err(|_| BackupError::GoogleDrive("invalid Drive search url".to_string()))?;
    search_url
        .query_pairs_mut()
        .append_pair(
            "q",
            &format!(
                "mimeType='application/vnd.google-apps.folder' and name='{final_name}' and trashed=false"
            ),
        )
        .append_pair("fields", "files(id,name)")
        .append_pair("pageSize", "1");

    if let Ok(resp) = client.get(search_url).bearer_auth(access_token).send().await
        && resp.status().is_success()
        && let Ok(val) = resp.json::<Value>().await
        && let Some(id) = val
            .get("files")
            .and_then(Value::as_array)
            .and_then(|arr| arr.first())
            .and_then(|item| item.get("id"))
            .and_then(Value::as_str)
    {
        return Ok(id.to_string());
    }

    let metadata = json!({
        "name": final_name,
        "mimeType": "application/vnd.google-apps.folder",
    });
    let created = client
        .post(format!("{GOOGLE_DRIVE_API}/files?fields=id"))
        .bearer_auth(access_token)
        .json(&metadata)
        .send()
        .await
        .map_err(|_| BackupError::GoogleDrive("could not create Drive backup folder".to_string()))?;
    if !created.status().is_success() {
        return Err(BackupError::GoogleDrive(format!(
            "Drive folder creation failed (HTTP {})",
            created.status().as_u16()
        )));
    }
    let body: Value = created
        .json()
        .await
        .map_err(|_| BackupError::GoogleDrive("invalid Drive folder response".to_string()))?;
    body.get("id")
        .and_then(Value::as_str)
        .map(str::to_string)
        .ok_or_else(|| BackupError::GoogleDrive("Drive folder response missing id".to_string()))
}

/// Uploads an encrypted backup file into `folder_id` using Drive multipart/related upload.
///
/// # Errors
/// Returns an error if the upload request fails or Google returns a non-success status.
pub async fn upload_encrypted_file(
    access_token: &str,
    folder_id: &str,
    file_name: &str,
    mime_type: &str,
    bytes: &[u8],
) -> Result<DriveUploadResult, BackupError> {
    let boundary = format!("dp-boundary-{}", random_urlsafe_token(12));
    let metadata = json!({
        "name": file_name,
        "parents": [folder_id],
    });
    let meta_json = serde_json::to_string(&metadata)
        .map_err(|e| BackupError::GoogleDrive(format!("metadata encode failed: {e}")))?;

    let mut body = Vec::with_capacity(meta_json.len() + bytes.len() + 256);
    body.extend_from_slice(
        format!(
            "--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{meta_json}\r\n--{boundary}\r\nContent-Type: {mime_type}\r\n\r\n"
        )
        .as_bytes(),
    );
    body.extend_from_slice(bytes);
    body.extend_from_slice(format!("\r\n--{boundary}--\r\n").as_bytes());

    let client = http_client()?;
    let response = client
        .post(format!("{GOOGLE_DRIVE_UPLOAD_API}?uploadType=multipart&fields=id,name"))
        .bearer_auth(access_token)
        .header(
            "Content-Type",
            format!("multipart/related; boundary={boundary}"),
        )
        .body(body)
        .send()
        .await
        .map_err(|_| BackupError::GoogleDrive("upload to Google Drive failed".to_string()))?;

    if !response.status().is_success() {
        return Err(BackupError::GoogleDrive(format!(
            "Drive upload failed (HTTP {})",
            response.status().as_u16()
        )));
    }
    let val: Value = response
        .json()
        .await
        .map_err(|_| BackupError::GoogleDrive("invalid Drive upload response".to_string()))?;
    let file_id = val
        .get("id")
        .and_then(Value::as_str)
        .ok_or_else(|| BackupError::GoogleDrive("Drive upload missing file id".to_string()))?
        .to_string();
    let returned_name = val
        .get("name")
        .and_then(Value::as_str)
        .unwrap_or(file_name)
        .to_string();

    Ok(DriveUploadResult {
        file_id,
        file_name: returned_name,
    })
}

/// Validates that a redirect target stays on the same configured origin or loopback.
#[must_use]
pub fn sanitize_return_origin(candidate: Option<&str>, fallback: &str) -> String {
    let Some(raw) = candidate.map(str::trim).filter(|s| !s.is_empty()) else {
        return fallback.trim_end_matches('/').to_string();
    };
    let Ok(parsed) = Url::parse(raw) else {
        return fallback.trim_end_matches('/').to_string();
    };
    let scheme_ok = matches!(parsed.scheme(), "http" | "https");
    let host = parsed.host_str().unwrap_or("");
    let fallback_host = Url::parse(fallback)
        .ok()
        .and_then(|u| u.host_str().map(str::to_string));
    let host_ok = matches!(host, "localhost" | "127.0.0.1")
        || fallback_host.as_deref() == Some(host);

    if scheme_ok && host_ok {
        format!(
            "{}://{}{}",
            parsed.scheme(),
            host,
            parsed.port().map(|p| format!(":{p}")).unwrap_or_default()
        )
    } else {
        fallback.trim_end_matches('/').to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn auth_url_uses_pkce_s256_and_least_privilege_scope() {
        let start = build_auth_url("1234.apps.googleusercontent.com", "http://127.0.0.1:8080/cb")
            .expect("build url");
        let parsed = Url::parse(&start.auth_url).expect("parse url");
        let params: std::collections::HashMap<_, _> = parsed.query_pairs().into_owned().collect();

        assert_eq!(params.get("scope").map(String::as_str), Some(DRIVE_FILE_SCOPE));
        assert_eq!(params.get("code_challenge_method").map(String::as_str), Some("S256"));
        assert_eq!(params.get("access_type").map(String::as_str), Some("offline"));
        assert_eq!(params.get("prompt").map(String::as_str), Some("consent"));
        assert!(!start.state_hash.is_empty());
        assert!(!start.code_verifier.is_empty());
    }

    #[test]
    fn sanitize_return_origin_blocks_open_redirect() {
        assert_eq!(
            sanitize_return_origin(Some("https://evil.example"), "http://127.0.0.1:8080"),
            "http://127.0.0.1:8080"
        );
        assert_eq!(
            sanitize_return_origin(Some("http://localhost:8080/anything"), "http://127.0.0.1:8080"),
            "http://localhost:8080"
        );
    }
}
