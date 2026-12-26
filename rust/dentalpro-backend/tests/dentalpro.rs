use laravel::db;
use laravel::testing::prelude::*;

use app::models::User;

#[laravel::test]
async fn available_timeline_reflects_bookings_and_doctor_absence(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let owner = User::factory().owner().create().await?;
    let reception = User::factory().receptionist().create().await?;
    app.post("/api/v1/patients").acting_as(&reception)
        .json(json!({ "full_name": "Timeline Patient", "phone": "01000000991" }))
        .await.assert_successful();
    let patient: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000991'")
        .scalar::<i64>().await?.unwrap();
    app.get("/api/v1/appointments/availability?from=2099-01-15&days=1").acting_as(&reception)
        .await.assert_ok().assert_json_path("slots.0.time", "09:00");
    app.post("/api/v1/appointments").acting_as(&reception)
        .json(json!({ "patient_id": patient, "starts_at": "2099-01-15T07:00:00Z",
            "ends_at": "2099-01-15T07:30:00Z", "visit_type": "Follow-up" }))
        .await.assert_successful();
    app.get("/api/v1/appointments/availability?from=2099-01-15&days=1").acting_as(&reception)
        .await.assert_ok().assert_json_path("slots.0.time", "09:30");
    app.post("/api/v1/absences").acting_as(&owner)
        .json(json!({ "starts_at": "2099-01-15T07:30:00Z", "ends_at": "2099-01-15T08:30:00Z", "reason": "Leave" }))
        .await.assert_successful();
    app.get("/api/v1/appointments/availability?from=2099-01-15&days=1").acting_as(&reception)
        .await.assert_ok().assert_json_path("slots.0.time", "10:30");
    app.get("/api/v1/appointments/availability?from=2099-01-15&days=99").acting_as(&reception)
        .await.assert_client_error();
    Ok(())
}

async fn seed_settings() -> laravel::Result<()> {
    db::query!(
        "INSERT INTO clinic_settings (id, clinic_name, doctor_name, timezone, currency, consultation_fee)
         VALUES (1, 'Clinic', 'Doctor', 'Africa/Cairo', 'EGP', 150)
         ON CONFLICT (id) DO NOTHING"
    )
    .insert()
    .await?;
    Ok(())
}

#[laravel::test]
async fn health_endpoint_reports_ok(app: Application) {
    app.get("/api/v1/health")
        .await
        .assert_ok()
        .assert_json_path("status", "ok");
}

#[laravel::test]
async fn analytics_groups_expenses_by_clinic_day(app: Application) -> laravel::Result<()> {
    let owner = User::factory().owner().create().await?;
    let today: String = db::query!("SELECT to_char(now() AT TIME ZONE 'Africa/Cairo', 'YYYY-MM-DD')")
        .scalar::<String>().await?.unwrap();
    for amount in ["100.00", "150.00"] {
        app.post("/api/v1/finance/expenses").acting_as(&owner)
            .json(json!({ "category": "Supplies", "description": "Clinic supplies", "amount": amount, "method": "cash" }))
            .await.assert_successful();
    }
    app.get(&format!("/api/v1/analytics/daily?end={today}&days=7")).acting_as(&owner)
        .await.assert_ok()
        .assert_json_path("finance.0.kind", "expense")
        .assert_json_path("finance.0.amount", "250.00")
        .assert_json_path("patients.current", 0);
    app.get(&format!("/api/v1/analytics/daily?end={today}&days=999")).acting_as(&owner)
        .await.assert_client_error();
    Ok(())
}

#[laravel::test]
async fn first_run_setup_creates_exactly_one_owner(app: Application) {
    app.get("/api/v1/setup/status")
        .await
        .assert_ok()
        .assert_json_path("needs_setup", true);

    app.post("/api/v1/setup")
        .json(json!({
            "name": "Dr. Owner",
            "email": "owner@clinic.test",
            "password": "owner-password-123",
            "clinic_name": "Dental Clinic",
            "doctor_name": "Dr. Owner",
            "consultation_fee": "150.00"
        }))
        .await
        .assert_ok()
        .assert_json_path("user.role", "doctor_owner");

    app.get("/api/v1/setup/status")
        .await
        .assert_ok()
        .assert_json_path("needs_setup", false);

    let clinic_name = db::query!("SELECT clinic_name FROM clinic_settings WHERE id = 1")
        .scalar::<String>().await.unwrap().unwrap();
    let fee = db::query!("SELECT consultation_fee::text FROM clinic_settings WHERE id = 1")
        .scalar::<String>().await.unwrap().unwrap();
    assert_eq!(clinic_name, "Dental Clinic");
    assert_eq!(fee, "150.00");

    // A second setup attempt must be refused.
    app.post("/api/v1/setup")
        .json(json!({
            "name": "Second Owner",
            "email": "second@clinic.test",
            "password": "another-password-123",
            "clinic_name": "Other Clinic"
        }))
        .await
        .assert_client_error();

    let owners: i64 = db::query!("SELECT COUNT(*)::bigint AS c FROM users WHERE role = 'doctor_owner'")
        .scalar::<i64>()
        .await
        .unwrap_or(None).unwrap_or(0);
    assert_eq!(owners, 1);

    // The owner can sign in again with the same password.
    app.post("/api/v1/login")
        .json(json!({ "email": "owner@clinic.test", "password": "owner-password-123" }))
        .await
        .assert_ok()
        .assert_json_path("user.role", "doctor_owner");

    // Unauthenticated requests are refused.
    app.get("/api/v1/patients").await.assert_client_error();
}

#[laravel::test]
async fn role_boundaries_block_reception_from_owner_actions(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let owner = User::factory().owner().create().await?;
    let reception = User::factory().receptionist().create().await?;

    app.post("/api/v1/patients")
        .acting_as(&reception)
        .json(json!({ "full_name": "New Patient", "phone": "01000000001" }))
        .await
        .assert_successful();

    let patient_id: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000001'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    assert!(patient_id > 0);

    // Reception can read the patient and the ledger.
    app.get(format!("/api/v1/patients/{patient_id}").as_str())
        .acting_as(&reception)
        .await
        .assert_ok();

    // Reception cannot post charges, close visits, or view owner finance.
    app.post(format!("/api/v1/patients/{patient_id}/charges").as_str())
        .acting_as(&reception)
        .json(json!({ "charge_type": "consultation", "description": "Consultation", "amount": "150.00" }))
        .await
        .assert_forbidden();

    app.get("/api/v1/finance/summary")
        .acting_as(&reception)
        .await
        .assert_forbidden();

    app.get("/api/v1/audit-logs")
        .acting_as(&reception)
        .await
        .assert_forbidden();

    // The owner can post the same charge.
    app.post(format!("/api/v1/patients/{patient_id}/charges").as_str())
        .acting_as(&owner)
        .json(json!({ "charge_type": "consultation", "description": "Consultation", "amount": "150.00" }))
        .await
        .assert_successful();

    let charge_id: i64 = db::query!("SELECT id FROM patient_charges WHERE patient_id = {patient_id}")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    assert!(charge_id > 0);

    // The ledger reflects the charge as a balance owed.
    app.get(format!("/api/v1/patients/{patient_id}/ledger").as_str())
        .acting_as(&reception)
        .await
        .assert_ok();

    Ok(())
}

#[laravel::test]
async fn payments_are_idempotent_and_refunds_never_exceed_the_receipt(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let owner = User::factory().owner().create().await?;
    let reception = User::factory().receptionist().create().await?;

    app.post("/api/v1/patients")
        .acting_as(&reception)
        .json(json!({ "full_name": "Paying Patient", "phone": "01000000002" }))
        .await
        .assert_successful();
    let patient_id: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000002'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    app.post(format!("/api/v1/patients/{patient_id}/charges").as_str())
        .acting_as(&owner)
        .json(json!({ "charge_type": "treatment", "description": "Filling", "amount": "200.00" }))
        .await
        .assert_successful();
    let charge_id: i64 = db::query!("SELECT id FROM patient_charges WHERE patient_id = {patient_id}")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    // Reception records a payment against the charge.
    app.post(format!("/api/v1/patients/{patient_id}/payments").as_str())
        .acting_as(&reception)
        .json(json!({
            "amount": "150.00",
            "method": "cash",
            "charge_id": charge_id,
            "idempotency_key": "pay-key-0001"
        }))
        .await
        .assert_successful()
        .assert_json_path("idempotent_replay", false);

    // The same idempotency key returns the original receipt and adds no row.
    app.post(format!("/api/v1/patients/{patient_id}/payments").as_str())
        .acting_as(&reception)
        .json(json!({
            "amount": "150.00",
            "method": "cash",
            "charge_id": charge_id,
            "idempotency_key": "pay-key-0001"
        }))
        .await
        .assert_successful()
        .assert_json_path("idempotent_replay", true);
    app.assert_database_count("payments", 1).await;

    // Paying more than the charge remainder is refused.
    app.post(format!("/api/v1/patients/{patient_id}/payments").as_str())
        .acting_as(&reception)
        .json(json!({
            "amount": "60.00",
            "method": "cash",
            "charge_id": charge_id,
            "idempotency_key": "pay-key-0002"
        }))
        .await
        .assert_unprocessable();

    let payment_id: i64 = db::query!("SELECT id FROM payments WHERE patient_id = {patient_id}")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    assert!(payment_id > 0);

    // Reception cannot refund. The owner can, up to the receipt amount.
    app.post(format!("/api/v1/payments/{payment_id}/refunds").as_str())
        .acting_as(&reception)
        .json(json!({ "amount": "10.00", "reason": "Not allowed", "idempotency_key": "refund-key-0000" }))
        .await
        .assert_forbidden();

    app.post(format!("/api/v1/payments/{payment_id}/refunds").as_str())
        .acting_as(&owner)
        .json(json!({ "amount": "100.00", "reason": "Treatment not completed", "idempotency_key": "refund-key-0001" }))
        .await
        .assert_successful();

    // 60 exceeds the remaining 50.
    app.post(format!("/api/v1/payments/{payment_id}/refunds").as_str())
        .acting_as(&owner)
        .json(json!({ "amount": "60.00", "reason": "Too much", "idempotency_key": "refund-key-0002" }))
        .await
        .assert_unprocessable();

    app.post(format!("/api/v1/payments/{payment_id}/refunds").as_str())
        .acting_as(&owner)
        .json(json!({ "amount": "50.00", "reason": "Remaining balance", "idempotency_key": "refund-key-0003" }))
        .await
        .assert_successful();

    app.assert_database_count("refunds", 2).await;

    // The owner summary reports collected and refunded money separately.
    app.get("/api/v1/finance/summary")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("collected.total", "150.00")
        .assert_json_path("refunds", "150.00");

    Ok(())
}

#[laravel::test]
async fn visit_close_requires_valid_follow_up_window(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let owner = User::factory().owner().create().await?;

    app.post("/api/v1/patients")
        .acting_as(&owner)
        .json(json!({ "full_name": "Clinical Patient", "phone": "01000000003" }))
        .await
        .assert_successful();
    let patient_id: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000003'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    app.post(format!("/api/v1/patients/{patient_id}/visits").as_str())
        .acting_as(&owner)
        .json(json!({ "chief_complaint": "Pain", "examination": "Caries" }))
        .await
        .assert_successful();
    let visit_id: i64 = db::query!("SELECT id FROM clinical_visits WHERE patient_id = {patient_id}")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    // Continue treatment without a recommendation is refused.
    app.post(format!("/api/v1/visits/{visit_id}/close").as_str())
        .acting_as(&owner)
        .json(json!({ "outcome": "continue_treatment" }))
        .await
        .assert_unprocessable();

    // Continue treatment with a too-early follow-up date is refused.
    app.post(format!("/api/v1/visits/{visit_id}/close").as_str())
        .acting_as(&owner)
        .json(json!({
            "outcome": "continue_treatment",
            "recommendation": "Root canal follow-up",
            "recommended_follow_up_from": "2026-01-01"
        }))
        .await
        .assert_unprocessable();

    // Finishing treatment closes the visit.
    app.post(format!("/api/v1/visits/{visit_id}/close").as_str())
        .acting_as(&owner)
        .json(json!({ "outcome": "finish_treatment", "diagnosis": "Caries treated" }))
        .await
        .assert_successful()
        .assert_json_path("visit.status", "closed");

    app.assert_database_has("outbox_events", json!({ "event_name": "visit.closed" })).await;

    // Addenda are the only way to correct a closed visit.
    app.post(format!("/api/v1/visits/{visit_id}/addenda").as_str())
        .acting_as(&owner)
        .json(json!({ "addendum": "Corrected tooth number.", "reason": "Typing error" }))
        .await
        .assert_successful();
    app.assert_database_count("visit_addenda", 1).await;

    Ok(())
}

#[laravel::test]
async fn walk_ins_receive_daily_numbers_and_one_consultation_charge(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let reception = User::factory().receptionist().create().await?;
    for (name, phone) in [("Queue One", "01000000071"), ("Queue Two", "01000000072")] {
        app.post("/api/v1/patients").acting_as(&reception)
            .json(json!({ "full_name": name, "phone": phone })).await.assert_successful();
    }
    let first: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000071'").scalar::<i64>().await?.unwrap();
    let second: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000072'").scalar::<i64>().await?.unwrap();
    for (patient, number) in [(first, 1), (second, 2), (first, 1)] {
        app.post("/api/v1/appointments/walk-in").acting_as(&reception)
            .json(json!({ "patient_id": patient })).await.assert_successful()
            .assert_json_path("appointment.queue_number", number);
    }
    let charges: i64 = db::query!(
        "SELECT COUNT(*)::bigint FROM patient_charges WHERE patient_id = {first} AND charge_type = 'consultation'"
    ).scalar::<i64>().await?.unwrap_or(0);
    assert_eq!(charges, 1);
    let ledger: i64 = db::query!(
        "SELECT COUNT(*)::bigint FROM patient_ledger_entries WHERE patient_id = {first} AND entry_type = 'charge'"
    ).scalar::<i64>().await?.unwrap_or(0);
    assert_eq!(ledger, 1);
    Ok(())
}

#[laravel::test]
async fn twenty_patient_day_reconciles_cash_and_instapay(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let owner = User::factory().owner().create().await?;
    let reception = User::factory().receptionist().create().await?;
    for index in 1..=20 {
        let phone = format!("01000001{index:03}");
        app.post("/api/v1/patients").acting_as(&reception)
            .json(json!({ "full_name": format!("Practice patient {index}"), "phone": phone }))
            .await.assert_successful();
        let patient: i64 = db::query!("SELECT id FROM patients WHERE phone = {phone}")
            .scalar::<i64>().await?.unwrap();
        app.post("/api/v1/appointments/walk-in").acting_as(&reception)
            .json(json!({ "patient_id": patient })).await.assert_successful()
            .assert_json_path("appointment.queue_number", index);
        let appointment: i64 = db::query!("SELECT id FROM appointments WHERE patient_id = {patient}")
            .scalar::<i64>().await?.unwrap();
        app.patch(format!("/api/v1/appointments/{appointment}").as_str()).acting_as(&owner)
            .json(json!({ "status": "in_consultation" })).await.assert_successful();
        app.post(format!("/api/v1/patients/{patient}/visits").as_str()).acting_as(&owner)
            .json(json!({ "appointment_id": appointment, "diagnosis": "Synthetic visit" })).await.assert_successful();
        let visit: i64 = db::query!("SELECT id FROM clinical_visits WHERE appointment_id = {appointment}")
            .scalar::<i64>().await?.unwrap();
        app.post(format!("/api/v1/patients/{patient}/treatment-plans").as_str()).acting_as(&owner)
            .json(json!({ "visit_id": visit, "minimum_deposit_amount": "200.00",
                "items": [{ "description": "Synthetic filling", "unit_price": "800.00" }] }))
            .await.assert_successful();
        let plan: i64 = db::query!("SELECT id FROM treatment_plans WHERE visit_id = {visit}")
            .scalar::<i64>().await?.unwrap();
        app.patch(format!("/api/v1/treatment-plans/{plan}").as_str()).acting_as(&owner)
            .json(json!({ "status": "approved" })).await.assert_successful();
        app.post(format!("/api/v1/treatment-plans/{plan}/invoice").as_str()).acting_as(&owner)
            .json(json!({})).await.assert_successful();
        let charge: i64 = db::query!("SELECT id FROM patient_charges WHERE appointment_id = {appointment}")
            .scalar::<i64>().await?.unwrap();
        let method = if index % 2 == 0 { "instapay" } else { "cash" };
        app.post(format!("/api/v1/patients/{patient}/payments").as_str()).acting_as(&reception)
            .json(json!({ "amount": "150.00", "method": method, "charge_id": charge,
                "idempotency_key": format!("day-consult-{index:02}") })).await.assert_successful();
        app.post(format!("/api/v1/patients/{patient}/payments").as_str()).acting_as(&reception)
            .json(json!({ "amount": "200.00", "method": method, "treatment_plan_id": plan,
                "idempotency_key": format!("day-deposit-{index:02}") })).await.assert_successful();
    }
    app.post("/api/v1/finance/withdrawals").acting_as(&reception)
        .json(json!({ "amount": "500.00", "method": "cash", "notes": "Doctor withdrawal" }))
        .await.assert_successful();
    app.get("/api/v1/finance/drawer").acting_as(&reception).await.assert_ok()
        .assert_json_path("cash_collected_net", "3500.00")
        .assert_json_path("instapay_total", "3500.00")
        .assert_json_path("owner_cash_withdrawals", "500.00");
    app.post("/api/v1/finance/closings").acting_as(&reception)
        .json(json!({ "opening_cash": "0.00", "counted_cash": "3000.00" })).await.assert_successful();
    let variance: String = db::query!("SELECT variance::text FROM daily_closings ORDER BY id DESC LIMIT 1")
        .scalar::<String>().await?.unwrap();
    assert_eq!(variance, "0.00");
    Ok(())
}

#[laravel::test]
async fn google_drive_oauth_and_backup_endpoints_enforce_owner_and_encrypt_secrets(app: Application) -> laravel::Result<()> {
    let owner = User::factory().owner().create().await?;
    let reception = User::factory().receptionist().create().await?;

    // Reception must be denied on every backup / Google Drive endpoint.
    app.get("/api/v1/backups/status").acting_as(&reception).await.assert_forbidden();
    app.get("/api/v1/backups/google-drive").acting_as(&reception).await.assert_forbidden();
    app.put("/api/v1/backups/google-drive/config").acting_as(&reception)
        .json(json!({ "client_id": "x", "client_secret": "y" })).await.assert_forbidden();
    app.post("/api/v1/backups/google-drive/connect").acting_as(&reception)
        .json(json!({})).await.assert_forbidden();
    app.post("/api/v1/backups/run").acting_as(&reception)
        .json(json!({})).await.assert_forbidden();

    // Owner saves OAuth credentials; raw secret must be encrypted in DB and never returned.
    let secret = "GOCSPX-super-secret-test-value-999";
    let cfg_res = app.put("/api/v1/backups/google-drive/config").acting_as(&owner)
        .json(json!({
            "client_id": "1234567890-clinic.apps.googleusercontent.com",
            "client_secret": secret,
            "folder_name": "Clinic Backups Test",
            "auto_backup_enabled": true
        }))
        .await;
    cfg_res
        .assert_ok()
        .assert_json_path("oauth_configured", true)
        .assert_json_path("client_secret_configured", true)
        .assert_json_path("connected", false)
        .assert_json_path("folder_name", "Clinic Backups Test");
    assert!(!cfg_res.text().contains(secret), "client secret must never be echoed");

    let stored_enc: String = db::query!("SELECT client_secret_enc FROM google_drive_connections WHERE id = 1")
        .scalar::<String>().await?.unwrap();
    assert!(stored_enc.starts_with("dpsec1:"));
    assert!(!stored_enc.contains(secret));

    // Starting OAuth returns PKCE S256 URL with least-privilege drive.file scope.
    let connect_res = app.post("/api/v1/backups/google-drive/connect").acting_as(&owner)
        .json(json!({ "return_origin": "http://127.0.0.1:8080" }))
        .await;
    connect_res.assert_ok();
    let auth_url = connect_res.json()["auth_url"].as_str().unwrap_or("").to_string();
    assert!(auth_url.contains("drive.file"));
    assert!(auth_url.contains("code_challenge_method=S256"));
    assert!(auth_url.contains("access_type=offline"));

    let state_rows: i64 = db::query!("SELECT COUNT(*)::bigint AS c FROM google_oauth_states WHERE consumed_at IS NULL")
        .scalar::<i64>().await?.unwrap_or(0);
    assert_eq!(state_rows, 1);

    // Invalid state in callback is rejected cleanly without connecting.
    let cb = app.get("/api/v1/backups/google-drive/callback?state=forged&code=fake").await;
    assert_eq!(cb.status().as_u16(), 302);
    let location = cb.header("location").unwrap_or_default().to_string();
    assert!(location.contains("drive=error"));
    assert!(location.contains("invalid_or_expired_state"));

    // Status endpoint reports encryption and bundle format clearly.
    app.get("/api/v1/backups/status").acting_as(&owner).await.assert_ok()
        .assert_json_path("bundle_format", "DPAR1 (PostgreSQL + private patient files)")
        .assert_json_path("google_drive.oauth_configured", true);

    Ok(())
}

#[laravel::test]
async fn reception_can_record_doctor_absence_and_see_affected_cases(app: Application) -> laravel::Result<()> {
    seed_settings().await?;
    let reception = User::factory().receptionist().create().await?;

    app.post("/api/v1/patients").acting_as(&reception)
        .json(json!({ "full_name": "Absence Affected Patient", "phone": "01000000881" }))
        .await.assert_successful();
    let patient_id: i64 = db::query!("SELECT id FROM patients WHERE phone = '01000000881'")
        .scalar::<i64>().await?.unwrap();

    app.post("/api/v1/appointments").acting_as(&reception)
        .json(json!({
            "patient_id": patient_id,
            "starts_at": "2099-02-10T08:00:00Z",
            "ends_at": "2099-02-10T08:30:00Z",
            "visit_type": "Consultation"
        }))
        .await.assert_successful();

    let created = app.post("/api/v1/absences").acting_as(&reception)
        .json(json!({
            "starts_at": "2099-02-09T22:00:00Z",
            "ends_at": "2099-02-10T22:00:00Z",
            "reason": "Emergency leave"
        }))
        .await;
    created.assert_successful();
    let absence_id = created.json()["absence_id"].as_i64().unwrap_or(0);
    assert!(absence_id > 0);
    assert_eq!(created.json()["affected"].as_array().map(|a| a.len()), Some(1));

    // Duplicate overlapping absence must be rejected with 409.
    let dup = app.post("/api/v1/absences").acting_as(&reception)
        .json(json!({
            "starts_at": "2099-02-10T00:00:00Z",
            "ends_at": "2099-02-10T12:00:00Z",
            "reason": "Duplicate"
        }))
        .await;
    assert_eq!(dup.status().as_u16(), 409);

    // Reception sees the affected case immediately in the absence cases endpoint.
    app.get(format!("/api/v1/absences/{absence_id}/cases").as_str()).acting_as(&reception)
        .await.assert_ok()
        .assert_json_path("data.0.patient_name", "Absence Affected Patient")
        .assert_json_path("data.0.patient_phone", "01000000881")
        .assert_json_path("data.0.status", "needs_rebooking");

    let appt_status: String = db::query!("SELECT status FROM appointments WHERE patient_id = {patient_id}")
        .scalar::<String>().await?.unwrap();
    assert_eq!(appt_status, "needs_reschedule");

    let actor_role: String = db::query!(
        "SELECT actor_role FROM audit_logs WHERE action = 'doctor.absence.created' AND resource_id = {absence_id}::text"
    ).scalar::<String>().await?.unwrap();
    assert_eq!(actor_role, "reception");

    Ok(())
}
