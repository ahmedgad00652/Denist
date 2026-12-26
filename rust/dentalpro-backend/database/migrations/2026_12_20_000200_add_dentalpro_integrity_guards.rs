/// PostgreSQL integrity guards for DentalPro.
///
/// The schema builder cannot express exclusion constraints, partial unique
/// indexes, triggers, and views, so this forward migration adds them as raw
/// PostgreSQL DDL. These guards are the last line of defence behind the
/// application transactions.
pub async fn migrate(tx: &mut laravel::db::Transaction<'_>) -> laravel::Result<()> {
    laravel::db::query!(
        tx,
        r#"
        CREATE EXTENSION IF NOT EXISTS btree_gist;

        -- Human-readable codes for clinic records.
        CREATE SEQUENCE IF NOT EXISTS patient_code_seq;
        CREATE SEQUENCE IF NOT EXISTS appointment_code_seq;
        CREATE SEQUENCE IF NOT EXISTS visit_code_seq;
        CREATE SEQUENCE IF NOT EXISTS plan_code_seq;
        CREATE SEQUENCE IF NOT EXISTS charge_code_seq;
        CREATE SEQUENCE IF NOT EXISTS receipt_number_seq;
        CREATE SEQUENCE IF NOT EXISTS refund_number_seq;
        CREATE SEQUENCE IF NOT EXISTS expense_code_seq;
        CREATE SEQUENCE IF NOT EXISTS prescription_code_seq;
        CREATE SEQUENCE IF NOT EXISTS lab_case_code_seq;
        CREATE SEQUENCE IF NOT EXISTS sterilization_code_seq;
        CREATE SEQUENCE IF NOT EXISTS backup_code_seq;
        CREATE SEQUENCE IF NOT EXISTS outbox_event_seq;
        CREATE SEQUENCE IF NOT EXISTS document_key_seq;

        -- Exactly one owner-doctor account. Reception may have several accounts.
        CREATE UNIQUE INDEX IF NOT EXISTS users_single_doctor_owner
            ON users (role) WHERE role = 'doctor_owner';
        ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_allowed;
        ALTER TABLE users ADD CONSTRAINT users_role_allowed
            CHECK (role IN ('doctor_owner', 'reception'));

        -- One doctor: no two active appointments may overlap.
        -- tsrange over UTC wall-clock values is immutable, so it can back a GiST exclusion.
        ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_no_overlap;
        ALTER TABLE appointments ADD CONSTRAINT appointments_no_overlap
            EXCLUDE USING gist (tsrange(starts_at, ends_at, '[)') WITH &&)
            WHERE (status NOT IN ('cancelled', 'needs_reschedule', 'rescheduled', 'no_show'));

        -- Positive money amounts.
        ALTER TABLE patient_charges DROP CONSTRAINT IF EXISTS patient_charges_amount_positive;
        ALTER TABLE patient_charges ADD CONSTRAINT patient_charges_amount_positive CHECK (amount > 0);
        ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_amount_positive;
        ALTER TABLE payments ADD CONSTRAINT payments_amount_positive CHECK (amount > 0);
        ALTER TABLE refunds DROP CONSTRAINT IF EXISTS refunds_amount_positive;
        ALTER TABLE refunds ADD CONSTRAINT refunds_amount_positive CHECK (amount > 0);
        ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_amount_positive;
        ALTER TABLE expenses ADD CONSTRAINT expenses_amount_positive CHECK (amount > 0);

        -- A ledger row is either a debit or a credit, never both.
        ALTER TABLE patient_ledger_entries DROP CONSTRAINT IF EXISTS patient_ledger_one_side;
        ALTER TABLE patient_ledger_entries ADD CONSTRAINT patient_ledger_one_side
            CHECK (NOT (debit > 0 AND credit > 0) AND (debit > 0 OR credit > 0));

        ALTER TABLE daily_closings DROP CONSTRAINT IF EXISTS daily_closings_expected_formula;
        ALTER TABLE daily_closings ADD CONSTRAINT daily_closings_expected_formula
            CHECK (expected_cash = opening_cash + cash_collected - authorized_expenses);
        ALTER TABLE daily_closings DROP CONSTRAINT IF EXISTS daily_closings_variance_formula;
        ALTER TABLE daily_closings ADD CONSTRAINT daily_closings_variance_formula
            CHECK (variance = counted_cash - expected_cash);
        "#,
    )
    .unprepared()
    .await?;

    // Immutable financial and clinical records. Reject silent edit/delete.
    laravel::db::query!(
        tx,
        r#"
        CREATE OR REPLACE FUNCTION dentalpro_reject_mutation() RETURNS trigger AS $$
        BEGIN
            RAISE EXCEPTION 'This record is append-only. Create a compensating record instead.';
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS payments_immutable ON payments;
        CREATE TRIGGER payments_immutable BEFORE UPDATE OR DELETE ON payments
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS refunds_immutable ON refunds;
        CREATE TRIGGER refunds_immutable BEFORE UPDATE OR DELETE ON refunds
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS charges_immutable ON patient_charges;
        CREATE TRIGGER charges_immutable BEFORE UPDATE OR DELETE ON patient_charges
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS patient_ledger_immutable ON patient_ledger_entries;
        CREATE TRIGGER patient_ledger_immutable BEFORE UPDATE OR DELETE ON patient_ledger_entries
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS finance_transactions_immutable ON finance_transactions;
        CREATE TRIGGER finance_transactions_immutable BEFORE UPDATE OR DELETE ON finance_transactions
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS daily_closings_immutable ON daily_closings;
        CREATE TRIGGER daily_closings_immutable BEFORE UPDATE OR DELETE ON daily_closings
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS expenses_immutable ON expenses;
        CREATE TRIGGER expenses_immutable BEFORE UPDATE OR DELETE ON expenses
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS audit_logs_immutable ON audit_logs;
        CREATE TRIGGER audit_logs_immutable BEFORE UPDATE OR DELETE ON audit_logs
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();
        "#,
    )
    .unprepared()
    .await?;

    // Closed clinical visits and their addenda.
    laravel::db::query!(
        tx,
        r#"
        CREATE OR REPLACE FUNCTION dentalpro_protect_closed_visit() RETURNS trigger AS $$
        BEGIN
            IF OLD.status = 'closed' AND OLD.closed_at IS NOT NULL THEN
                RAISE EXCEPTION 'Closed visit is immutable. Add a clinical addendum instead.';
            END IF;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS clinical_visit_closed_immutable ON clinical_visits;
        CREATE TRIGGER clinical_visit_closed_immutable BEFORE UPDATE OR DELETE ON clinical_visits
            FOR EACH ROW EXECUTE FUNCTION dentalpro_protect_closed_visit();

        DROP TRIGGER IF EXISTS visit_addenda_immutable ON visit_addenda;
        CREATE TRIGGER visit_addenda_immutable BEFORE UPDATE OR DELETE ON visit_addenda
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();

        DROP TRIGGER IF EXISTS dental_chart_immutable ON dental_chart_records;
        CREATE TRIGGER dental_chart_immutable BEFORE UPDATE OR DELETE ON dental_chart_records
            FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_mutation();
        "#,
    )
    .unprepared()
    .await?;

    // Refund cannot exceed the original receipt's remaining refundable amount.
    laravel::db::query!(
        tx,
        r#"
        CREATE OR REPLACE FUNCTION dentalpro_check_refund_total() RETURNS trigger AS $$
        DECLARE paid NUMERIC(14,2); refunded NUMERIC(14,2);
        BEGIN
            SELECT amount INTO paid FROM payments WHERE id = NEW.original_payment_id FOR UPDATE;
            IF paid IS NULL THEN
                RAISE EXCEPTION 'Original payment receipt not found.';
            END IF;
            SELECT COALESCE(SUM(amount),0) INTO refunded FROM refunds
                WHERE original_payment_id = NEW.original_payment_id;
            IF refunded + NEW.amount > paid THEN
                RAISE EXCEPTION 'Refund exceeds remaining refundable amount on original receipt.';
            END IF;
            IF NEW.patient_id <> (SELECT patient_id FROM payments WHERE id = NEW.original_payment_id) THEN
                RAISE EXCEPTION 'Refund patient must match the original receipt patient.';
            END IF;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS refunds_within_original_payment ON refunds;
        CREATE TRIGGER refunds_within_original_payment BEFORE INSERT ON refunds
            FOR EACH ROW EXECUTE FUNCTION dentalpro_check_refund_total();
        "#,
    )
    .unprepared()
    .await?;

    // Views used by ledger and closing queries.
    laravel::db::query!(
        tx,
        r#"
        CREATE OR REPLACE VIEW payment_refund_balances AS
        SELECT p.id AS payment_id,
               p.patient_id,
               p.receipt_number,
               p.amount AS original_amount,
               COALESCE(SUM(r.amount), 0)::NUMERIC(14,2) AS refunded_amount,
               (p.amount - COALESCE(SUM(r.amount), 0))::NUMERIC(14,2) AS refundable_remaining,
               CASE
                   WHEN COALESCE(SUM(r.amount), 0) = 0 THEN 'posted'
                   WHEN COALESCE(SUM(r.amount), 0) < p.amount THEN 'partially_refunded'
                   ELSE 'refunded'
               END AS derived_status
        FROM payments p
        LEFT JOIN refunds r ON r.original_payment_id = p.id
        GROUP BY p.id, p.patient_id, p.receipt_number, p.amount;

        CREATE OR REPLACE VIEW patient_balances AS
        SELECT p.id AS patient_id,
               COALESCE(SUM(l.debit - l.credit), 0)::NUMERIC(14,2) AS balance_egp
        FROM patients p
        LEFT JOIN patient_ledger_entries l ON l.patient_id = p.id
        GROUP BY p.id;
        "#,
    )
    .unprepared()
    .await?;

    Ok(())
}
