use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    laravel::db::query!(tx, r#"
        CREATE TABLE IF NOT EXISTS appointment_anesthesia_events (
            id bigserial PRIMARY KEY,
            appointment_id bigint NOT NULL REFERENCES appointments(id),
            administered_at timestamptz NOT NULL,
            recorded_by bigint NOT NULL REFERENCES users(id),
            created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS appointment_anesthesia_events_latest
            ON appointment_anesthesia_events (appointment_id, administered_at DESC);
    "#).unprepared().await?;
    Ok(())
}
