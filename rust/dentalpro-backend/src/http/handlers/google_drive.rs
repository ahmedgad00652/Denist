//! Owner-only full backup (PostgreSQL + patient attachments) and Google Drive
//! OAuth 2.0 (PKCE S256) handlers.

use std::fs;

use laravel::db;
use laravel::prelude::*;
use serde_json::{Value, json};
use url::Url;

use crate::backup::archive::private_storage_stats;
use crate::backup::crypto::{
    BackupError, decrypt_secret, encrypt_secret, has_backup_key, load_or_create_backup_key,
    sha256_hex,
};
use crate::backup::google_drive::{
    DRIVE_FILE_SCOPE, build_auth_url, ensure_backup_folder, exchange_code, fetch_account_info,
    refresh_access_token, revoke_token, sanitize_return_origin, upload_encrypted_file,
};
use crate::backup::pg::pg_tools_available;
use crate::backup::runner::{
    backup_outbox_dir, backup_root_dir, create_full_backup, private_storage_dir,
    resolve_outbox_file, verify_backup_file,
};
use crate::http::handlers::common::{
    audit, clean_filter, flag, int, next_code, notify, opt_text, require_owner, text,
};
use crate::http::handlers::system::load_backup;
use crate::models::User;

const CALLBACK_PATH: &str = "/api/v1/backups/google-drive/callback";

struct DriveCredentials {
    client_id: String,
    client_secret: String,
    folder_name: String,
    folder_id: Option<String>,
    refresh_token_enc: Option<String>,
    access_token_enc: Option<String>,
    access_token_valid: bool,
    auto_backup_enabled: bool,
}

fn default_app_origin() -> String {
    std::env::var("APP_URL")
        .ok()
        .map(|s| s.trim().trim_end_matches('/').to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "http://127.0.0.1:8080".to_string())
}

fn resolved_redirect_uri(return_origin: Option<&str>) -> String {
    if let Ok(explicit) = std::env::var("GOOGLE_DRIVE_REDIRECT_URI") {
        let trimmed = explicit.trim();
        if !trimmed.is_empty() {
            return trimmed.to_string();
        }
    }
    let origin = sanitize_return_origin(return_origin, &default_app_origin());
    format!("{origin}{CALLBACK_PATH}")
}

fn mask_client_id(id: &str) -> String {
    let trimmed = id.trim();
    if trimmed.len() <= 16 {
        return trimmed.to_string();
    }
    format!(
        "{}...{}",
        &trimmed[..8],
        &trimmed[trimmed.len().saturating_sub(14)..]
    )
}

async fn load_drive_credentials() -> laravel::Result<Option<DriveCredentials>> {
    let row = db::query!(
        r#"SELECT client_id, client_secret_enc, folder_name, folder_id,
            refresh_token_enc, access_token_enc, auto_backup_enabled,
            (access_token_expires_at IS NOT NULL AND access_token_expires_at > (now() AT TIME ZONE 'UTC') + interval '60 seconds') AS access_token_valid
         FROM google_drive_connections WHERE id = 1"#
    )
    .select_one()
    .await?;

    let env_id = std::env::var("GOOGLE_DRIVE_CLIENT_ID")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let env_secret = std::env::var("GOOGLE_DRIVE_CLIENT_SECRET")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let backup_root = backup_root_dir();

    let (
        db_client_id,
        db_secret_enc,
        folder_name,
        folder_id,
        refresh_token_enc,
        access_token_enc,
        access_token_valid,
        auto_backup_enabled,
    ) = match row {
        Some(r) => (
            opt_text(&r, "client_id").filter(|s| !s.trim().is_empty()),
            opt_text(&r, "client_secret_enc").filter(|s| !s.trim().is_empty()),
            text(&r, "folder_name"),
            opt_text(&r, "folder_id").filter(|s| !s.trim().is_empty()),
            opt_text(&r, "refresh_token_enc").filter(|s| !s.trim().is_empty()),
            opt_text(&r, "access_token_enc").filter(|s| !s.trim().is_empty()),
            flag(&r, "access_token_valid"),
            flag(&r, "auto_backup_enabled"),
        ),
        None => (
            None,
            None,
            "DentalPro Backups".to_string(),
            None,
            None,
            None,
            false,
            true,
        ),
    };

    let client_id = db_client_id.or(env_id);
    let client_secret = if let Some(enc) = db_secret_enc {
        let (key, _) = load_or_create_backup_key(&backup_root)
            .map_err(|e| laravel::abort_with(500, e.to_string()))?;
        Some(decrypt_secret(&key, &enc).map_err(|e| laravel::abort_with(500, e.to_string()))?)
    } else {
        env_secret
    };

    match (client_id, client_secret) {
        (Some(client_id), Some(client_secret)) => Ok(Some(DriveCredentials {
            client_id,
            client_secret,
            folder_name,
            folder_id,
            refresh_token_enc,
            access_token_enc,
            access_token_valid,
            auto_backup_enabled,
        })),
        _ => Ok(None),
    }
}

async fn ensure_valid_access_token(creds: &DriveCredentials) -> Result<String, BackupError> {
    let backup_root = backup_root_dir();
    let (key, _) = load_or_create_backup_key(&backup_root)?;

    if creds.access_token_valid
        && let Some(enc) = &creds.access_token_enc
        && let Ok(token) = decrypt_secret(&key, enc)
    {
        return Ok(token);
    }

    let refresh_enc = creds
        .refresh_token_enc
        .as_deref()
        .ok_or_else(|| BackupError::GoogleDrive("Google Drive is not connected".to_string()))?;
    let refresh_token = decrypt_secret(&key, refresh_enc)?;
    let refreshed = refresh_access_token(&creds.client_id, &creds.client_secret, &refresh_token).await?;
    let access_enc = encrypt_secret(&key, &refreshed.access_token)?;
    let expires_in = refreshed.expires_in.unwrap_or(3500).max(60);

    db::query!(
        "UPDATE google_drive_connections
         SET access_token_enc = {access_enc},
             access_token_expires_at = (now() AT TIME ZONE 'UTC') + make_interval(secs => {expires_in}::double precision),
             updated_at = now() AT TIME ZONE 'UTC'
         WHERE id = 1"
    )
    .update()
    .await
    .map_err(|e| BackupError::GoogleDrive(format!("failed to cache refreshed token: {e}")))?;

    Ok(refreshed.access_token)
}

async fn drive_status_json(request_origin: Option<&str>) -> laravel::Result<Value> {
    let row = db::query!(
        r#"SELECT google_email, google_display_name, folder_name, folder_id,
            client_id, client_secret_enc IS NOT NULL AS has_db_secret,
            refresh_token_enc IS NOT NULL AS connected,
            scopes, auto_backup_enabled, last_sync_status, last_sync_error,
            to_char(last_sync_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS last_sync_at,
            to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM google_drive_connections WHERE id = 1"#
    )
    .select_one()
    .await?;

    let env_id = std::env::var("GOOGLE_DRIVE_CLIENT_ID")
        .ok()
        .filter(|s| !s.trim().is_empty());
    let env_secret = std::env::var("GOOGLE_DRIVE_CLIENT_SECRET")
        .ok()
        .filter(|s| !s.trim().is_empty());

    let (
        connected,
        google_email,
        google_display_name,
        folder_name,
        folder_id,
        db_client_id,
        has_db_secret,
        scopes,
        auto_backup_enabled,
        last_sync_at,
        last_sync_status,
        last_sync_error,
        updated_at,
    ) = match row {
        Some(r) => (
            flag(&r, "connected"),
            opt_text(&r, "google_email"),
            opt_text(&r, "google_display_name"),
            text(&r, "folder_name"),
            opt_text(&r, "folder_id"),
            opt_text(&r, "client_id").filter(|s| !s.trim().is_empty()),
            flag(&r, "has_db_secret"),
            opt_text(&r, "scopes"),
            flag(&r, "auto_backup_enabled"),
            opt_text(&r, "last_sync_at"),
            opt_text(&r, "last_sync_status"),
            opt_text(&r, "last_sync_error"),
            opt_text(&r, "updated_at"),
        ),
        None => (
            false,
            None,
            None,
            "DentalPro Backups".to_string(),
            None,
            None,
            false,
            None,
            true,
            None,
            None,
            None,
            None,
        ),
    };

    let effective_client_id = db_client_id.clone().or(env_id.clone());
    let client_id_configured = effective_client_id.is_some();
    let client_secret_configured = has_db_secret || env_secret.is_some();
    let oauth_configured = client_id_configured && client_secret_configured;

    Ok(json!({
        "connected": connected,
        "google_email": google_email,
        "google_display_name": google_display_name,
        "folder_name": folder_name,
        "folder_id": folder_id,
        "scope": scopes.unwrap_or_else(|| DRIVE_FILE_SCOPE.to_string()),
        "auto_backup_enabled": auto_backup_enabled,
        "oauth_configured": oauth_configured,
        "client_id_configured": client_id_configured,
        "client_secret_configured": client_secret_configured,
        "client_id_hint": effective_client_id.as_deref().map(mask_client_id),
        "redirect_uri": resolved_redirect_uri(request_origin),
        "credentials_source": if db_client_id.is_some() || has_db_secret { "settings" } else if oauth_configured { "env" } else { "none" },
        "last_sync_at": last_sync_at,
        "last_sync_status": last_sync_status,
        "last_sync_error": last_sync_error,
        "updated_at": updated_at,
    }))
}

/// Owner summary of full backup readiness (storage files, encryption key, pg tools, Drive).
pub async fn backups_status(
    Authenticated(user): Authenticated<User>,
    request: Request,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let storage_dir = private_storage_dir();
    let backup_root = backup_root_dir();
    let (file_count, files_total_bytes) = private_storage_stats(&storage_dir)
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;
    let origin = request.header("origin").map(str::to_string);
    let drive = drive_status_json(origin.as_deref()).await?;

    let last_backup = db::query!(
        r#"SELECT id FROM backup_runs ORDER BY id DESC LIMIT 1"#
    )
    .scalar::<i64>()
    .await?;
    let last_backup_json = match last_backup {
        Some(id) => load_backup(id).await?.unwrap_or(Value::Null),
        None => Value::Null,
    };

    Ok(Json(json!({
        "encryption_format": "DPBK1 (AES-256-CBC + HMAC-SHA256)",
        "bundle_format": "DPAR1 (PostgreSQL + private patient files)",
        "key_configured": has_backup_key(&backup_root),
        "pg_tools_available": pg_tools_available(),
        "private_file_count": file_count,
        "private_files_bytes": files_total_bytes,
        "outbox_path": backup_outbox_dir().display().to_string(),
        "last_backup": last_backup_json,
        "google_drive": drive,
    })))
}

/// Returns sanitized Google Drive connection status (never returns secrets or tokens).
pub async fn drive_status(
    Authenticated(user): Authenticated<User>,
    request: Request,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let origin = request.header("origin").map(str::to_string);
    Ok(Json(drive_status_json(origin.as_deref()).await?))
}

#[laravel::input]
#[validate(authenticated)]
pub struct DriveConfigInput {
    pub client_id: Option<String>,
    pub client_secret: Option<String>,
    pub folder_name: Option<String>,
    pub auto_backup_enabled: Option<bool>,
}

/// Saves Google OAuth app settings and folder preferences. Secrets are encrypted at rest.
pub async fn drive_config_update(
    Authenticated(user): Authenticated<User>,
    headers: laravel::http::HeaderMap,
    Valid(input): Valid<DriveConfigInput>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let client_id = clean_filter(input.client_id.clone());
    let client_secret_plain = clean_filter(input.client_secret.clone());
    let folder_name = clean_filter(input.folder_name.clone())
        .map(|s| s.chars().take(100).collect::<String>());
    let auto_backup_enabled = input.auto_backup_enabled;

    let backup_root = backup_root_dir();
    let client_secret_enc = match client_secret_plain {
        Some(secret) => {
            let (key, _) = load_or_create_backup_key(&backup_root)
                .map_err(|e| laravel::abort_with(500, e.to_string()))?;
            Some(
                encrypt_secret(&key, &secret)
                    .map_err(|e| laravel::abort_with(500, e.to_string()))?,
            )
        }
        None => None,
    };

    db::query!(
        "INSERT INTO google_drive_connections (id, client_id, client_secret_enc, folder_name, auto_backup_enabled)
         VALUES (1, {client_id}::text, {client_secret_enc}::text, COALESCE({folder_name}::text, 'DentalPro Backups'), COALESCE({auto_backup_enabled}::boolean, true))
         ON CONFLICT (id) DO UPDATE SET
            client_id = COALESCE(EXCLUDED.client_id, google_drive_connections.client_id),
            client_secret_enc = COALESCE(EXCLUDED.client_secret_enc, google_drive_connections.client_secret_enc),
            folder_name = COALESCE({folder_name}::text, google_drive_connections.folder_name),
            folder_id = CASE
                WHEN {folder_name}::text IS NOT NULL AND {folder_name}::text <> google_drive_connections.folder_name THEN NULL
                ELSE google_drive_connections.folder_id
            END,
            auto_backup_enabled = COALESCE({auto_backup_enabled}::boolean, google_drive_connections.auto_backup_enabled),
            updated_at = now() AT TIME ZONE 'UTC'"
    )
    .insert()
    .await?;

    audit(
        &user,
        "google_drive.config_updated",
        "google_drive_connection",
        "1",
        json!({
            "client_id_updated": client_id.is_some(),
            "client_secret_updated": client_secret_enc.is_some(),
            "folder_name": folder_name,
            "auto_backup_enabled": auto_backup_enabled,
        }),
    )
    .await?;

    let origin = headers
        .get("origin")
        .and_then(|value| value.to_str().ok());
    Ok(Json(drive_status_json(origin).await?))
}

#[laravel::input]
#[validate(authenticated)]
pub struct DriveConnectInput {
    pub return_origin: Option<String>,
}

/// Starts Google OAuth 2.0 with PKCE S256 and a single-use server-stored state hash.
pub async fn drive_connect(
    Authenticated(user): Authenticated<User>,
    headers: laravel::http::HeaderMap,
    Valid(input): Valid<DriveConnectInput>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let Some(creds) = load_drive_credentials().await? else {
        laravel::abort!(
            422,
            "Enter your Google OAuth Client ID and Client Secret first (or set GOOGLE_DRIVE_CLIENT_ID and GOOGLE_DRIVE_CLIENT_SECRET)."
        );
    };

    let req_origin = input
        .return_origin
        .as_deref()
        .or_else(|| headers.get("origin").and_then(|value| value.to_str().ok()));
    let return_origin = sanitize_return_origin(req_origin, &default_app_origin());
    let redirect_uri = resolved_redirect_uri(Some(&return_origin));

    let auth_start = build_auth_url(&creds.client_id, &redirect_uri)
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;

    let backup_root = backup_root_dir();
    let (key, _) = load_or_create_backup_key(&backup_root)
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;
    let code_verifier_enc = encrypt_secret(&key, &auth_start.code_verifier)
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;

    let user_id = user.id as i64;
    let state_hash = auth_start.state_hash;

    // Clean up expired states and insert this single-use state atomically.
    db::transaction(async |_tx| {
        db::query!(
            "DELETE FROM google_oauth_states WHERE expires_at <= (now() AT TIME ZONE 'UTC') OR consumed_at IS NOT NULL"
        )
        .delete()
        .await?;

        db::query!(
            "INSERT INTO google_oauth_states (state_hash, user_id, code_verifier_enc, redirect_uri, return_origin, expires_at)
             VALUES ({state_hash}, {user_id}, {code_verifier_enc}, {redirect_uri}, {return_origin}, (now() AT TIME ZONE 'UTC') + interval '10 minutes')"
        )
        .insert()
        .await?;
        Ok(())
    })
    .await?;

    Ok(Json(json!({
        "auth_url": auth_start.auth_url,
        "redirect_uri": redirect_uri,
    })))
}

#[laravel::query]
pub struct DriveCallbackQuery {
    pub code: Option<String>,
    pub state: Option<String>,
    pub error: Option<String>,
}

fn callback_redirect_url(origin: &str, status: &str, reason: Option<&str>) -> String {
    let base = sanitize_return_origin(Some(origin), &default_app_origin());
    let mut target = Url::parse(&base).unwrap_or_else(|_| {
        Url::parse("http://127.0.0.1:8080").expect("static loopback url is valid")
    });
    target
        .query_pairs_mut()
        .append_pair("drive", status);
    if let Some(reason) = reason {
        target.query_pairs_mut().append_pair("reason", reason);
    }
    target.into()
}

/// Google OAuth browser callback. Atomically consumes the single-use `state` hash,
/// exchanges the authorization code with PKCE verifier, and encrypts tokens at rest.
pub async fn drive_callback(Query(query): Query<DriveCallbackQuery>) -> laravel::Result<Redirect> {
    let fallback_origin = default_app_origin();
    let Some(raw_state) = clean_filter(query.state.clone()) else {
        return Ok(Redirect::to(callback_redirect_url(
            &fallback_origin,
            "error",
            Some("missing_state"),
        )));
    };

    let state_hash = sha256_hex(raw_state.as_bytes());
    let consumed = db::query!(
        "UPDATE google_oauth_states
         SET consumed_at = now() AT TIME ZONE 'UTC'
         WHERE state_hash = {state_hash}
           AND consumed_at IS NULL
           AND expires_at > (now() AT TIME ZONE 'UTC')
         RETURNING user_id, code_verifier_enc, redirect_uri, return_origin"
    )
    .select_one()
    .await?;

    let Some(state_row) = consumed else {
        return Ok(Redirect::to(callback_redirect_url(
            &fallback_origin,
            "error",
            Some("invalid_or_expired_state"),
        )));
    };

    let user_id = int(&state_row, "user_id");
    let code_verifier_enc = text(&state_row, "code_verifier_enc");
    let redirect_uri = text(&state_row, "redirect_uri");
    let return_origin = text(&state_row, "return_origin");

    if query.error.is_some() {
        return Ok(Redirect::to(callback_redirect_url(
            &return_origin,
            "error",
            Some("cancelled"),
        )));
    }

    let Some(code) = clean_filter(query.code.clone()) else {
        return Ok(Redirect::to(callback_redirect_url(
            &return_origin,
            "error",
            Some("missing_code"),
        )));
    };

    let Some(creds) = load_drive_credentials().await? else {
        return Ok(Redirect::to(callback_redirect_url(
            &return_origin,
            "error",
            Some("oauth_not_configured"),
        )));
    };

    let backup_root = backup_root_dir();
    let (key, _) = load_or_create_backup_key(&backup_root)
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;
    let code_verifier = decrypt_secret(&key, &code_verifier_enc)
        .map_err(|_| laravel::abort_with(500, "Failed to read OAuth verifier."))?;

    let token_res = match exchange_code(
        &creds.client_id,
        &creds.client_secret,
        &redirect_uri,
        &code,
        &code_verifier,
    )
    .await
    {
        Ok(tokens) => tokens,
        Err(_) => {
            return Ok(Redirect::to(callback_redirect_url(
                &return_origin,
                "error",
                Some("token_exchange_failed"),
            )));
        }
    };

    let account = fetch_account_info(&token_res.access_token).await.ok();
    let google_email = account.as_ref().and_then(|a| a.email.clone());
    let google_display_name = account.as_ref().and_then(|a| a.display_name.clone());

    let folder_id = ensure_backup_folder(
        &token_res.access_token,
        &creds.folder_name,
        creds.folder_id.as_deref(),
    )
    .await
    .ok();

    let access_enc = encrypt_secret(&key, &token_res.access_token)
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;
    let refresh_enc = match token_res.refresh_token.as_deref() {
        Some(rt) => Some(
            encrypt_secret(&key, rt).map_err(|e| laravel::abort_with(500, e.to_string()))?,
        ),
        None => creds.refresh_token_enc.clone(),
    };
    let expires_in = token_res.expires_in.unwrap_or(3500).max(60);
    let scopes = token_res
        .scope
        .unwrap_or_else(|| DRIVE_FILE_SCOPE.to_string());

    let folder_name = creds.folder_name;
    db::query!(
        "INSERT INTO google_drive_connections
            (id, connected_by, google_email, google_display_name, folder_id, folder_name,
             refresh_token_enc, access_token_enc, access_token_expires_at, scopes, last_sync_error)
         VALUES (1, {user_id}, {google_email}::text, {google_display_name}::text, {folder_id}::text, {folder_name},
                 {refresh_enc}::text, {access_enc}, (now() AT TIME ZONE 'UTC') + make_interval(secs => {expires_in}::double precision), {scopes}, NULL)
         ON CONFLICT (id) DO UPDATE SET
            connected_by = {user_id},
            google_email = COALESCE({google_email}::text, google_drive_connections.google_email),
            google_display_name = COALESCE({google_display_name}::text, google_drive_connections.google_display_name),
            folder_id = COALESCE({folder_id}::text, google_drive_connections.folder_id),
            refresh_token_enc = COALESCE({refresh_enc}::text, google_drive_connections.refresh_token_enc),
            access_token_enc = {access_enc},
            access_token_expires_at = (now() AT TIME ZONE 'UTC') + make_interval(secs => {expires_in}::double precision),
            scopes = {scopes},
            last_sync_error = NULL,
            updated_at = now() AT TIME ZONE 'UTC'"
    )
    .insert()
    .await?;

    let audit_after = json!({
        "google_email": google_email,
        "folder_id": folder_id,
    })
    .to_string();
    db::query!(
        "INSERT INTO audit_logs (actor_id, actor_role, action, resource_type, resource_id, after_data)
         VALUES ({user_id}, 'doctor_owner', 'google_drive.connected', 'google_drive_connection', '1', {audit_after}::jsonb)"
    )
    .insert()
    .await?;

    Ok(Redirect::to(callback_redirect_url(
        &return_origin,
        "connected",
        None,
    )))
}

/// Revokes Google OAuth token (best-effort) and clears encrypted tokens from DB.
pub async fn drive_disconnect(
    Authenticated(user): Authenticated<User>,
    request: Request,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    if let Some(creds) = load_drive_credentials().await? {
        let backup_root = backup_root_dir();
        if let Ok((key, _)) = load_or_create_backup_key(&backup_root) {
            if let Some(enc) = creds.refresh_token_enc.as_deref()
                && let Ok(token) = decrypt_secret(&key, enc)
            {
                revoke_token(&token).await;
            } else if let Some(enc) = creds.access_token_enc.as_deref()
                && let Ok(token) = decrypt_secret(&key, enc)
            {
                revoke_token(&token).await;
            }
        }
    }

    db::query!(
        "UPDATE google_drive_connections
         SET google_email = NULL,
             google_display_name = NULL,
             refresh_token_enc = NULL,
             access_token_enc = NULL,
             access_token_expires_at = NULL,
             scopes = NULL,
             last_sync_status = 'disconnected',
             last_sync_error = NULL,
             updated_at = now() AT TIME ZONE 'UTC'
         WHERE id = 1"
    )
    .update()
    .await?;

    audit(
        &user,
        "google_drive.disconnected",
        "google_drive_connection",
        "1",
        json!({}),
    )
    .await?;

    let origin = request.header("origin").map(str::to_string);
    Ok(Json(drive_status_json(origin.as_deref()).await?))
}

async fn upload_backup_row_to_drive(backup_id: i64, file_name: &str) -> Result<(String, String), BackupError> {
    let creds = load_drive_credentials()
        .await
        .map_err(|_| BackupError::GoogleDrive("could not load Drive configuration".to_string()))?
        .ok_or_else(|| BackupError::GoogleDrive("Google Drive is not configured".to_string()))?;

    let access_token = ensure_valid_access_token(&creds).await?;
    let folder_id = ensure_backup_folder(
        &access_token,
        &creds.folder_name,
        creds.folder_id.as_deref(),
    )
    .await?;

    let encrypted_path = resolve_outbox_file(file_name)?;
    let encrypted_bytes = fs::read(&encrypted_path)?;
    let uploaded = upload_encrypted_file(
        &access_token,
        &folder_id,
        file_name,
        "application/octet-stream",
        &encrypted_bytes,
    )
    .await?;

    // Best-effort companion manifest JSON alongside the encrypted bundle.
    let manifest_name = file_name
        .strip_suffix(".dpbk")
        .or_else(|| file_name.strip_suffix(".dump.enc"))
        .map(|stem| format!("{stem}.json"));
    if let Some(mname) = manifest_name
        && let Ok(mpath) = resolve_outbox_file(&mname)
        && let Ok(mbytes) = fs::read(&mpath)
    {
        let _ = upload_encrypted_file(
            &access_token,
            &folder_id,
            &mname,
            "application/json",
            &mbytes,
        )
        .await;
    }

    let _ = db::query!(
        "UPDATE google_drive_connections
         SET folder_id = {folder_id},
             last_sync_at = now() AT TIME ZONE 'UTC',
             last_sync_status = 'uploaded',
             last_sync_error = NULL,
             updated_at = now() AT TIME ZONE 'UTC'
         WHERE id = 1"
    )
    .update()
    .await;

    let drive_file_id = uploaded.file_id.clone();
    let drive_file_name = uploaded.file_name.clone();
    let _ = db::query!(
        "UPDATE backup_runs
         SET drive_file_id = {drive_file_id},
             drive_file_name = {drive_file_name},
             drive_status = 'uploaded',
             drive_error = NULL,
             destination = 'local_outbox+google_drive',
             uploaded_at = now() AT TIME ZONE 'UTC',
             updated_at = now() AT TIME ZONE 'UTC'
         WHERE id = {backup_id}"
    )
    .update()
    .await;

    Ok((uploaded.file_id, uploaded.file_name))
}

#[laravel::input]
#[validate(authenticated)]
pub struct RunBackupInput {
    pub upload_to_drive: Option<bool>,
}

/// Executes a real full encrypted backup (PostgreSQL + all private patient files)
/// and optionally uploads the encrypted bundle to the connected Google Drive.
pub async fn backups_run(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<RunBackupInput>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let created_by = user.id as i64;
    let code = next_code("backup_code_seq", "BK").await?;
    let backup_id: i64 = db::query!(
        "INSERT INTO backup_runs (backup_code, kind, status, destination, drive_status, requested_by)
         VALUES ({code}, 'manual', 'running', 'local_outbox', 'pending', {created_by})
         RETURNING id"
    )
    .insert_returning_id()
    .await?
    .or_abort(500)?;

    let created = match tokio::task::spawn_blocking(|| create_full_backup(None)).await {
        Ok(Ok(result)) => result,
        Ok(Err(err)) => {
            let msg = err.to_string();
            let _ = db::query!(
                "UPDATE backup_runs SET status = 'failed', drive_status = 'skipped', error_message = {msg}, updated_at = now() AT TIME ZONE 'UTC' WHERE id = {backup_id}"
            )
            .update()
            .await;
            laravel::abort!(500, msg);
        }
        Err(_) => {
            let msg = "Backup worker task panicked.".to_string();
            let _ = db::query!(
                "UPDATE backup_runs SET status = 'failed', drive_status = 'skipped', error_message = {msg}, updated_at = now() AT TIME ZONE 'UTC' WHERE id = {backup_id}"
            )
            .update()
            .await;
            laravel::abort!(500, msg);
        }
    };

    let file_name = created.file_name.clone();
    let sha256 = created.ciphertext_sha256.clone();
    let size_bytes = created.ciphertext_bytes as i64;
    let file_count = created.manifest.file_count as i64;
    let files_size_bytes = created.manifest.files_total_bytes as i64;
    let db_size_bytes = created.manifest.database_bytes as i64;

    let drive_creds = load_drive_credentials().await?;
    let drive_connected = drive_creds
        .as_ref()
        .and_then(|c| c.refresh_token_enc.as_ref())
        .is_some();
    let should_upload = match input.upload_to_drive {
        Some(explicit) => explicit && drive_connected,
        None => {
            drive_connected
                && drive_creds
                    .as_ref()
                    .map(|c| c.auto_backup_enabled)
                    .unwrap_or(false)
        }
    };

    let initial_drive_status = if !drive_connected {
        "not_configured"
    } else if should_upload {
        "pending"
    } else {
        "skipped"
    };

    db::query!(
        "UPDATE backup_runs
         SET status = 'completed',
             file_name = {file_name},
             sha256 = {sha256},
             size_bytes = {size_bytes},
             includes_files = true,
             file_count = {file_count},
             files_size_bytes = {files_size_bytes},
             db_size_bytes = {db_size_bytes},
             drive_status = {initial_drive_status},
             updated_at = now() AT TIME ZONE 'UTC'
         WHERE id = {backup_id}"
    )
    .update()
    .await?;

    if should_upload && let Err(err) = upload_backup_row_to_drive(backup_id, &file_name).await {
        let err_msg = err.to_string();
        let _ = db::query!(
            "UPDATE backup_runs SET drive_status = 'failed', drive_error = {err_msg}, updated_at = now() AT TIME ZONE 'UTC' WHERE id = {backup_id}"
        )
        .update()
        .await;
        let _ = db::query!(
            "UPDATE google_drive_connections SET last_sync_at = now() AT TIME ZONE 'UTC', last_sync_status = 'failed', last_sync_error = {err_msg}, updated_at = now() AT TIME ZONE 'UTC' WHERE id = 1"
        )
        .update()
        .await;
    }

    audit(
        &user,
        "backup.created_full",
        "backup_run",
        &backup_id.to_string(),
        json!({
            "file_name": file_name,
            "file_count": file_count,
            "db_size_bytes": db_size_bytes,
            "files_size_bytes": files_size_bytes,
            "key_source": created.key_source,
        }),
    )
    .await?;
    notify(
        "backup.updated",
        "backup_run",
        &backup_id.to_string(),
        1,
        &["clinic.backups", "clinic.system-health"],
        json!({ "backup_id": backup_id }),
    )
    .await?;

    let backup = load_backup(backup_id).await?.or_abort(404)?;
    Ok(Json(json!({ "backup": backup })))
}

/// Uploads (or retries uploading) an existing local encrypted backup bundle to Google Drive.
pub async fn backups_upload_drive(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let row = db::query!("SELECT file_name FROM backup_runs WHERE id = {id}")
        .select_one()
        .await?
        .or_abort(404)?;
    let Some(file_name) = opt_text(&row, "file_name").filter(|s| !s.trim().is_empty()) else {
        laravel::abort!(422, "This backup record has no local archive file yet.");
    };

    if let Err(err) = upload_backup_row_to_drive(id, &file_name).await {
        let msg = err.to_string();
        let _ = db::query!(
            "UPDATE backup_runs SET drive_status = 'failed', drive_error = {msg}, updated_at = now() AT TIME ZONE 'UTC' WHERE id = {id}"
        )
        .update()
        .await;
        let _ = db::query!(
            "UPDATE google_drive_connections SET last_sync_at = now() AT TIME ZONE 'UTC', last_sync_status = 'failed', last_sync_error = {msg}, updated_at = now() AT TIME ZONE 'UTC' WHERE id = 1"
        )
        .update()
        .await;
        laravel::abort!(502, msg);
    }

    audit(
        &user,
        "backup.uploaded_drive",
        "backup_run",
        &id.to_string(),
        json!({ "file_name": file_name }),
    )
    .await?;

    let backup = load_backup(id).await?.or_abort(404)?;
    Ok(Json(json!({ "backup": backup })))
}

/// Decrypts the backup bundle, verifies HMAC and every patient file checksum,
/// and runs a real `pg_restore` drill against a temporary database.
pub async fn backups_verify(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let row = db::query!("SELECT file_name FROM backup_runs WHERE id = {id}")
        .select_one()
        .await?
        .or_abort(404)?;
    let Some(file_name) = opt_text(&row, "file_name").filter(|s| !s.trim().is_empty()) else {
        laravel::abort!(422, "This backup record has no local archive file to verify.");
    };

    let report = tokio::task::spawn_blocking(move || verify_backup_file(&file_name))
        .await
        .map_err(|_| laravel::abort_with(500, "Verification worker panicked.".to_string()))?
        .map_err(|e| laravel::abort_with(500, e.to_string()))?;

    if report.restore_drill.passed {
        db::query!(
            "UPDATE backup_runs
             SET status = 'verified',
                 verified_at = now() AT TIME ZONE 'UTC',
                 restored_verified_at = now() AT TIME ZONE 'UTC',
                 updated_at = now() AT TIME ZONE 'UTC'
             WHERE id = {id}"
        )
        .update()
        .await?;
    }

    audit(
        &user,
        "backup.verified",
        "backup_run",
        &id.to_string(),
        json!({
            "passed": report.restore_drill.passed,
            "tables_restored": report.restore_drill.tables_restored,
            "files_verified": report.files_verified,
        }),
    )
    .await?;

    let backup = load_backup(id).await?.or_abort(404)?;
    Ok(Json(json!({
        "backup": backup,
        "verification": report,
    })))
}
