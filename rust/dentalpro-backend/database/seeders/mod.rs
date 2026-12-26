use laravel::db::seeder;

/// DentalPro does not seed demo users or fake clinic data.
/// The one-time first-run setup endpoint creates the doctor-owner account,
/// and the owner creates reception accounts. This seeder only makes sure the
/// singleton clinic settings row exists.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    laravel::db::query!(
        "INSERT INTO clinic_settings
            (id, clinic_name, doctor_name, timezone, currency, consultation_fee)
         VALUES (1, 'عيادتي', 'الطبيب', 'Africa/Cairo', 'EGP', 0)
         ON CONFLICT (id) DO NOTHING"
    )
    .insert()
    .await?;

    Ok(())
}
