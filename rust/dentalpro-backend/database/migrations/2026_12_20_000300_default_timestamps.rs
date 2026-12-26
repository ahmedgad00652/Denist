/// The schema builder's `timestamps()` columns are nullable with no default in
/// Laravel Rust 0.4.0. DentalPro handlers rely on `created_at` being set by
/// PostgreSQL so receipts, ledgers, and reports always have a real time.
///
/// This migration sets `DEFAULT now()` on every `created_at`/`updated_at`
/// column that does not already have a default. Existing NULL values in a
/// fresh database are left as-is; new rows always get a timestamp.
pub async fn migrate(tx: &mut laravel::db::Transaction<'_>) -> laravel::Result<()> {
    laravel::db::query!(
        tx,
        r#"
        DO $$
        DECLARE
            r RECORD;
        BEGIN
            FOR r IN
                SELECT table_name, column_name
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name <> 'migrations'
                  AND column_name IN ('created_at', 'updated_at')
                  AND column_default IS NULL
            LOOP
                EXECUTE format(
                    'ALTER TABLE %I ALTER COLUMN %I SET DEFAULT now()',
                    r.table_name,
                    r.column_name
                );
            END LOOP;
        END
        $$;
        "#
    )
    .unprepared()
    .await?;

    Ok(())
}
