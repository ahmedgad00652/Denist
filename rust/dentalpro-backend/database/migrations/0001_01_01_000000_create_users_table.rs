use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.id();
            table.string("name");
            table.string("email").unique();
            table.timestamp("email_verified_at").nullable();
            table.string("password");
            table.remember_token();
            // DentalPro: exactly two roles exist. `doctor_owner` is the clinic
            // owner and manager; `reception` is a front-desk account.
            table.string("role").default("reception");
            table.boolean("is_active").default(true);
            table.timestamp("last_login_at").nullable();
            table.timestamps();

            table.index(["role", "is_active"]);
        })
        .await
}
