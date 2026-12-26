use laravel::db::Transaction;

/// Adds Google Drive OAuth2 connection storage, single-use PKCE/CSRF OAuth state
/// tracking, and full backup bundle metadata (including patient attachments).
pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    laravel::db::query!(
        tx,
        r#"
        ALTER TABLE backup_runs
            ADD COLUMN IF NOT EXISTS includes_files boolean NOT NULL DEFAULT false,
            ADD COLUMN IF NOT EXISTS file_count bigint NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS files_size_bytes bigint NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS db_size_bytes bigint NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS drive_file_id text,
            ADD COLUMN IF NOT EXISTS drive_file_name text,
            ADD COLUMN IF NOT EXISTS drive_status text NOT NULL DEFAULT 'not_configured',
            ADD COLUMN IF NOT EXISTS drive_error text,
            ADD COLUMN IF NOT EXISTS restored_verified_at timestamp;

        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM pg_constraint WHERE conname = 'backup_runs_drive_status_check'
            ) THEN
                ALTER TABLE backup_runs
                    ADD CONSTRAINT backup_runs_drive_status_check
                    CHECK (drive_status IN ('not_configured', 'pending', 'uploaded', 'failed', 'skipped'));
            END IF;
        END $$;

        CREATE TABLE IF NOT EXISTS google_drive_connections (
            id bigint PRIMARY KEY CHECK (id = 1),
            connected_by bigint REFERENCES users(id),
            google_email text,
            google_display_name text,
            folder_id text,
            folder_name text NOT NULL DEFAULT 'DentalPro Backups',
            client_id text,
            client_secret_enc text,
            refresh_token_enc text,
            access_token_enc text,
            access_token_expires_at timestamp,
            scopes text,
            auto_backup_enabled boolean NOT NULL DEFAULT true,
            last_sync_at timestamp,
            last_sync_status text,
            last_sync_error text,
            created_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'),
            updated_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
        );

        CREATE TABLE IF NOT EXISTS google_oauth_states (
            state_hash text PRIMARY KEY,
            user_id bigint NOT NULL REFERENCES users(id),
            code_verifier_enc text NOT NULL,
            redirect_uri text NOT NULL,
            return_origin text NOT NULL,
            expires_at timestamp NOT NULL,
            consumed_at timestamp,
            created_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
        );

        CREATE INDEX IF NOT EXISTS google_oauth_states_expires_at_idx
            ON google_oauth_states (expires_at);
        "#
    )
    .unprepared()
    .await?;
    Ok(())
}
