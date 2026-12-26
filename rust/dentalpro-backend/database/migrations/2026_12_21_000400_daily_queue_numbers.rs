pub async fn migrate(tx: &mut laravel::db::Transaction<'_>) -> laravel::Result<()> {
    laravel::db::query!(tx, r#"
        ALTER TABLE appointments ADD COLUMN is_walk_in boolean NOT NULL DEFAULT false;
        ALTER TABLE treatment_plans ADD COLUMN minimum_deposit_amount numeric(14,2)
            CHECK (minimum_deposit_amount >= 0);
        ALTER TABLE appointments DROP CONSTRAINT appointments_no_overlap;
        ALTER TABLE appointments ADD CONSTRAINT appointments_no_overlap
            EXCLUDE USING gist (tsrange(starts_at, ends_at, '[)') WITH &&)
            WHERE (NOT is_walk_in AND status NOT IN ('cancelled', 'needs_reschedule', 'rescheduled', 'no_show'));
        CREATE TABLE clinic_daily_queue_counters (
            queue_date date PRIMARY KEY,
            last_number integer NOT NULL CHECK (last_number > 0)
        );
        CREATE TABLE clinic_queue_numbers (
            appointment_id bigint PRIMARY KEY REFERENCES appointments(id),
            queue_date date NOT NULL,
            queue_number integer NOT NULL CHECK (queue_number > 0),
            UNIQUE (queue_date, queue_number)
        );
        CREATE FUNCTION assign_clinic_queue_number() RETURNS trigger LANGUAGE plpgsql AS $$
        DECLARE
            clinic_day date := (CURRENT_TIMESTAMP AT TIME ZONE 'Africa/Cairo')::date;
            next_number integer;
        BEGIN
            IF NEW.status IN ('checked_in', 'waiting', 'in_consultation')
               AND NOT EXISTS (SELECT 1 FROM clinic_queue_numbers WHERE appointment_id = NEW.id) THEN
                INSERT INTO clinic_daily_queue_counters (queue_date, last_number)
                VALUES (clinic_day, 1)
                ON CONFLICT (queue_date) DO UPDATE
                SET last_number = clinic_daily_queue_counters.last_number + 1
                RETURNING last_number INTO next_number;
                INSERT INTO clinic_queue_numbers (appointment_id, queue_date, queue_number)
                VALUES (NEW.id, clinic_day, next_number);
            END IF;
            RETURN NEW;
        END $$;
        CREATE TRIGGER appointments_assign_queue_number
        AFTER INSERT OR UPDATE OF status ON appointments
        FOR EACH ROW EXECUTE FUNCTION assign_clinic_queue_number();
    "#).unprepared().await?;
    Ok(())
}
