pub async fn migrate(tx: &mut laravel::db::Transaction<'_>) -> laravel::Result<()> {
    laravel::db::query!(tx, r#"
        CREATE TABLE owner_withdrawals (
            id bigserial PRIMARY KEY,
            amount numeric(14,2) NOT NULL CHECK (amount > 0),
            method text NOT NULL CHECK (method IN ('cash', 'instapay')),
            notes text,
            recorded_by bigint NOT NULL REFERENCES users(id),
            created_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
        );
        ALTER TABLE daily_closings ADD COLUMN owner_cash_withdrawals numeric(14,2) NOT NULL DEFAULT 0;
        ALTER TABLE daily_closings DROP CONSTRAINT IF EXISTS daily_closings_expected_formula;
        ALTER TABLE daily_closings ADD CONSTRAINT daily_closings_expected_formula
            CHECK (expected_cash = opening_cash + cash_collected - authorized_expenses - owner_cash_withdrawals);
    "#).unprepared().await?;
    Ok(())
}
