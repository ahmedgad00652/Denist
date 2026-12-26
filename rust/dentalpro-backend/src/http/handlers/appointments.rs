use laravel::db;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::common::{
    audit, clean_filter, int, next_code, notify, opt_text, require_owner, require_staff, text,
};
use crate::models::User;

/// Worklist candidates are based on recorded outcomes and dates for staff review.
pub async fn stalled_cases_index(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        r#"WITH candidates AS (
            SELECT r.patient_id, 'followup' AS kind, r.earliest_date AS due_date,
                   r.recommendation AS reason, 1 AS priority, r.id AS follow_up_id
            FROM follow_up_requests r
            WHERE r.status = 'pending' AND r.earliest_date <= (now() AT TIME ZONE 'Africa/Cairo')::date
            UNION ALL
            SELECT a.patient_id, 'missed', (a.starts_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::date,
                   a.visit_type, 2, NULL::bigint
            FROM appointments a
            WHERE a.status = 'no_show' AND a.starts_at < (now() AT TIME ZONE 'UTC')
              AND NOT EXISTS (SELECT 1 FROM appointments newer WHERE newer.patient_id = a.patient_id
                AND newer.starts_at > a.starts_at AND newer.status IN ('completed', 'follow_up_needed', 'in_treatment'))
            UNION ALL
            SELECT p.patient_id, 'plan', (p.updated_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::date,
                   COALESCE((SELECT string_agg(i.description, ', ' ORDER BY i.id)
                     FROM treatment_plan_items i WHERE i.plan_id = p.id), p.plan_code), 3, NULL::bigint
            FROM treatment_plans p
            WHERE p.status = 'in_progress' AND p.updated_at < (now() AT TIME ZONE 'UTC') - interval '7 days'
        ), eligible AS (
            SELECT DISTINCT ON (c.patient_id) c.* FROM candidates c
            WHERE NOT EXISTS (SELECT 1 FROM appointments a WHERE a.patient_id = c.patient_id
              AND a.starts_at >= (now() AT TIME ZONE 'UTC')
              AND a.status IN ('pending', 'confirmed', 'checked_in', 'waiting', 'in_consultation', 'plan_sent', 'payment_pending', 'in_treatment', 'awaiting_return'))
            ORDER BY c.patient_id, c.priority, c.due_date DESC
        )
        SELECT p.patient_code, p.full_name, p.phone, e.kind, e.due_date::text AS due_date, e.reason,
               COALESCE(e.follow_up_id, 0)::bigint AS follow_up_id,
               COALESCE(l.attempts, 0)::bigint AS attempts,
               COALESCE(l.last_attempt, '') AS last_attempt, COALESCE(l.outcome, '') AS contact_outcome
        FROM eligible e JOIN patients p ON p.id = e.patient_id AND p.is_archived = false
        LEFT JOIN LATERAL (
            SELECT count(*) OVER () AS attempts,
                   to_char(c.attempt_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS last_attempt,
                   c.outcome
            FROM contact_logs c WHERE c.patient_id = p.id AND c.notes = 'task:stalled:' || p.patient_code
            ORDER BY c.attempt_at DESC, c.id DESC LIMIT 1
        ) l ON true
        ORDER BY e.priority, e.due_date, p.full_name"#
    ).select().await?;
    Ok(Json(json!({ "data": rows.iter().map(|r| json!({
        "patient_code": text(r, "patient_code"), "patient_name": text(r, "full_name"),
        "phone": text(r, "phone"), "kind": text(r, "kind"), "due_date": text(r, "due_date"),
        "reason": text(r, "reason"), "follow_up_id": int(r, "follow_up_id"), "attempts": int(r, "attempts"),
        "last_attempt": text(r, "last_attempt"), "contact_outcome": text(r, "contact_outcome")
    })).collect::<Vec<_>>() })))
}

#[laravel::query]
pub struct AvailabilityQuery {
    pub from: Option<String>,
    pub days: Option<String>,
}

/// Available 30-minute clinic sessions, expressed in Cairo local time.
pub async fn availability(
    Authenticated(user): Authenticated<User>,
    Query(query): Query<AvailabilityQuery>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let from = chrono::NaiveDate::parse_from_str(query.from.as_deref().unwrap_or(""), "%Y-%m-%d")
        .map_err(|_| laravel::abort(422))?;
    let days: i32 = query.days.as_deref().unwrap_or("21").parse().map_err(|_| laravel::abort(422))?;
    if !(1..=31).contains(&days) { return Err(laravel::abort(422)); }
    let from = from.to_string();
    let rows = db::query!(
        r#"WITH slots AS (
            SELECT ({from}::date + d + time '09:00' + n * interval '30 minutes') AS local_start
            FROM generate_series(0, {days}::integer - 1) d CROSS JOIN generate_series(0, 29) n
        ), instants AS (
            SELECT local_start, (local_start AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS utc_start FROM slots
        ) SELECT to_char(local_start, 'YYYY-MM-DD') AS day, to_char(local_start, 'HH24:MI') AS time
          FROM instants s WHERE (s.utc_start AT TIME ZONE 'UTC') > now()
          AND NOT EXISTS (SELECT 1 FROM appointments a
            WHERE a.status NOT IN ('cancelled', 'needs_reschedule', 'rescheduled', 'no_show')
            AND tsrange(a.starts_at, a.ends_at, '[)') && tsrange(s.utc_start, s.utc_start + interval '30 minutes', '[)'))
          AND NOT EXISTS (SELECT 1 FROM doctor_absences a
            WHERE a.status = 'active' AND tsrange(a.starts_at, a.ends_at, '[)') && tsrange(s.utc_start, s.utc_start + interval '30 minutes', '[)'))
          ORDER BY local_start"#
    ).select().await?;
    Ok(Json(json!({ "slots": rows.iter().map(|r| json!({ "date": text(r, "day"), "time": text(r, "time") })).collect::<Vec<_>>() })))
}

pub const BLOCKING_STATUSES: &str =
    "('pending', 'confirmed', 'checked_in', 'waiting', 'in_consultation', 'plan_sent', 'payment_pending', 'in_treatment', 'awaiting_return', 'follow_up_needed', 'completed')";

#[laravel::query]
pub struct AppointmentFilters {
    pub from: Option<String>,
    pub to: Option<String>,
    pub date: Option<String>,
    pub status: Option<String>,
    pub patient_id: Option<i64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewAppointment {
    #[validate(required)]
    pub patient_id: i64,
    #[validate(required)]
    pub starts_at: String,
    #[validate(required)]
    pub ends_at: String,
    #[validate(required, max_length(120))]
    pub visit_type: String,
    pub notes: Option<String>,
    pub idempotency_key: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAppointment {
    pub starts_at: Option<String>,
    pub ends_at: Option<String>,
    pub visit_type: Option<String>,
    pub notes: Option<String>,
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct ResolveConflictInput {
    pub source_id: i64,
    pub target_id: i64,
    pub source_version: i64,
    pub target_version: i64,
    pub alternate_start: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AnesthesiaInput {
    pub administered_at: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct IdempotentEmpty {
    pub idempotency_key: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct WalkIn {
    pub patient_id: i64,
    pub visit_type: Option<String>,
}

async fn add_consultation_charge(patient_id: i64, appointment_id: i64, created_by: i64) -> laravel::Result<()> {
    let existing: Option<i64> = db::query!(
        "SELECT id FROM patient_charges WHERE appointment_id = {appointment_id} AND charge_type = 'consultation' LIMIT 1"
    ).scalar::<i64>().await?;
    if existing.is_some() { return Ok(()); }
    let fee: Option<String> = db::query!(
        "SELECT consultation_fee::text FROM clinic_settings WHERE id = 1 AND consultation_fee > 0"
    ).scalar::<String>().await?;
    let Some(fee) = fee else { return Ok(()); };
    let code = next_code("charge_code_seq", "CH").await?;
    let charge_id: i64 = db::query!(
        "INSERT INTO patient_charges (charge_code, patient_id, appointment_id, charge_type, description, amount, created_by)
         VALUES ({code}, {patient_id}, {appointment_id}, 'consultation', 'Consultation fee', {fee}::numeric, {created_by}) RETURNING id"
    ).insert_returning_id().await?.or_abort(500)?;
    db::query!(
        "INSERT INTO patient_ledger_entries (patient_id, entry_type, source_table, source_id, debit, credit, description, created_by)
         VALUES ({patient_id}, 'charge', 'patient_charges', {charge_id}, {fee}::numeric, 0, 'Consultation fee', {created_by})"
    ).insert().await?;
    Ok(())
}

pub async fn walk_in(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<WalkIn>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let patient_id = input.patient_id;
    let visit_type = clean_filter(input.visit_type).unwrap_or_else(|| "Consultation".to_string());
    let created_by = user.id as i64;
    let id = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;
        let exists: i64 = db::query!("SELECT COUNT(*)::bigint FROM patients WHERE id = {patient_id} AND NOT is_archived")
            .scalar::<i64>().await?.unwrap_or(0);
        if exists == 0 { laravel::abort!(404, "Patient not found."); }
        let active: Option<i64> = db::query!(
            "SELECT id FROM appointments WHERE patient_id = {patient_id}
             AND (starts_at AT TIME ZONE 'Africa/Cairo')::date = (now() AT TIME ZONE 'Africa/Cairo')::date
             AND status IN ('checked_in', 'waiting', 'in_consultation', 'plan_sent', 'payment_pending', 'in_treatment', 'awaiting_return') LIMIT 1"
        ).scalar::<i64>().await?;
        if let Some(id) = active { return Ok(id); }
        let scheduled: Option<i64> = db::query!(
            "SELECT id FROM appointments WHERE patient_id = {patient_id}
             AND status IN ('pending', 'confirmed') AND NOT is_walk_in
             AND (starts_at AT TIME ZONE 'Africa/Cairo')::date = (now() AT TIME ZONE 'Africa/Cairo')::date
             ORDER BY starts_at LIMIT 1 FOR UPDATE"
        ).scalar::<i64>().await?;
        if let Some(id) = scheduled {
            db::query!(
                "UPDATE appointments SET status = 'checked_in', updated_by = {created_by},
                 updated_at = now(), version = version + 1 WHERE id = {id}"
            ).update().await?;
            add_consultation_charge(patient_id, id, created_by).await?;
            let channel = format!("clinic.patient.{patient_id}");
            notify("appointment.updated", "appointment", &id.to_string(), 1,
                &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
                json!({ "appointment_id": id, "patient_id": patient_id, "status": "checked_in" })).await?;
            return Ok(id);
        }
        let code = next_code("appointment_code_seq", "APT").await?;
        let id: i64 = db::query!(
            "INSERT INTO appointments (appointment_code, patient_id, starts_at, ends_at, visit_type, status, is_walk_in, created_by, updated_by)
             VALUES ({code}, {patient_id}, now() AT TIME ZONE 'UTC', (now() AT TIME ZONE 'UTC') + interval '30 minutes',
                     {visit_type}, 'checked_in', true, {created_by}, {created_by}) RETURNING id"
        ).insert_returning_id().await?.or_abort(500)?;
        add_consultation_charge(patient_id, id, created_by).await?;
        audit(&user, "appointment.checked_in", "appointment", &id.to_string(), json!({ "patient_id": patient_id })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify("appointment.updated", "appointment", &id.to_string(), 1,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
            json!({ "appointment_id": id, "patient_id": patient_id, "status": "checked_in" })).await?;
        Ok(id)
    }).await?;
    let appointment = load_appointment(id).await?.or_abort(404)?;
    Ok(Json(json!({ "appointment": appointment })))
}

const VALID_STATUSES: [&str; 15] = [
    "pending",
    "confirmed",
    "checked_in",
    "waiting",
    "in_consultation",
    "plan_sent",
    "payment_pending",
    "in_treatment",
    "awaiting_return",
    "follow_up_needed",
    "needs_reschedule",
    "rescheduled",
    "completed",
    "cancelled",
    "no_show",
];

fn appointment_json(row: &db::Row) -> Value {
    json!({
        "id": int(row, "id"),
        "appointment_code": text(row, "appointment_code"),
        "patient_id": int(row, "patient_id"),
        "patient_name": text(row, "patient_name"),
        "patient_phone": text(row, "patient_phone"),
        "starts_at": text(row, "starts_at"),
        "ends_at": text(row, "ends_at"),
        "visit_type": text(row, "visit_type"),
        "status": text(row, "status"),
        "queue_number": row.try_get::<Option<i32>>("queue_number").unwrap_or(None),
        "queue_date": opt_text(row, "queue_date"),
        "notes": opt_text(row, "notes"),
        "anesthesia_at": opt_text(row, "anesthesia_at"),
        "rescheduled_from_id": row.try_get::<Option<i64>>("rescheduled_from_id").unwrap_or(None),
        "previous_visit_id": row.try_get::<Option<i64>>("previous_visit_id").unwrap_or(None),
        "version": int(row, "version"),
        "created_at": text(row, "created_at"),
        "updated_at": text(row, "updated_at"),
    })
}

const APPOINTMENT_SELECT: &str = "SELECT a.id, a.appointment_code, a.patient_id, p.full_name AS patient_name,
    p.phone AS patient_phone,
    to_char(a.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS starts_at,
    to_char(a.ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS ends_at,
    a.visit_type, a.status, a.notes, a.rescheduled_from_id, a.previous_visit_id, a.version,
    to_char(a.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at,
    to_char(a.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS updated_at
    FROM appointments a JOIN patients p ON p.id = a.patient_id";

async fn load_appointment(id: i64) -> laravel::Result<Option<Value>> {
    let row = db::query!(
        r#"SELECT a.id, a.appointment_code, a.patient_id, p.full_name AS patient_name,
            p.phone AS patient_phone,
            to_char(a.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS starts_at,
            to_char(a.ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS ends_at,
            a.visit_type, a.status, a.notes, a.rescheduled_from_id, a.previous_visit_id, a.version,
            (SELECT q.queue_number FROM clinic_queue_numbers q WHERE q.appointment_id = a.id) AS queue_number,
            (SELECT q.queue_date::text FROM clinic_queue_numbers q WHERE q.appointment_id = a.id) AS queue_date,
            (SELECT to_char(e.administered_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
             FROM appointment_anesthesia_events e WHERE e.appointment_id = a.id ORDER BY e.administered_at DESC LIMIT 1) AS anesthesia_at,
            to_char(a.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(a.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM appointments a JOIN patients p ON p.id = a.patient_id
         WHERE a.id = {id}"#
    )
    .select_one()
    .await?;
    Ok(row.map(|item| appointment_json(&item)))
}

/// Shared slot validation: valid range, no doctor absence, no overlapping active appointment.
async fn assert_slot_available(
    starts_at: &str,
    ends_at: &str,
    exclude_id: Option<i64>,
) -> laravel::Result<()> {
    let range_ok: bool = db::query!(
        "SELECT ({ends_at}::timestamptz > {starts_at}::timestamptz) AS ok"
    )
    .scalar::<bool>()
    .await?
    .unwrap_or(false);
    if !range_ok {
        laravel::abort!(422, "The appointment end time must be after the start time.");
    }

    let absent: Option<i64> = db::query!(
        "SELECT id FROM doctor_absences
         WHERE status = 'active'
           AND tstzrange(starts_at, ends_at, '[)') && tstzrange({starts_at}::timestamptz, {ends_at}::timestamptz, '[)')
         LIMIT 1"
    )
    .scalar::<i64>()
    .await?;
    if absent.is_some() {
        laravel::abort!(409, "The doctor is absent during this slot.");
    }

    let overlap: Option<i64> = db::query!(
        "SELECT id FROM appointments
         WHERE status NOT IN ('cancelled', 'needs_reschedule', 'rescheduled', 'no_show')
           AND tstzrange(starts_at, ends_at, '[)') && tstzrange({starts_at}::timestamptz, {ends_at}::timestamptz, '[)')
           AND ({exclude_id}::bigint IS NULL OR id <> {exclude_id})
         LIMIT 1"
    )
    .scalar::<i64>()
    .await?;
    if overlap.is_some() {
        laravel::abort!(409, "This time slot is already booked.");
    }

    Ok(())
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<AppointmentFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let from = clean_filter(filters.from);
    let to = clean_filter(filters.to);
    let date = clean_filter(filters.date);
    let status = clean_filter(filters.status);
    let patient_id = filters.patient_id;

    let rows = db::query!(
        r#"SELECT a.id, a.appointment_code, a.patient_id, p.full_name AS patient_name,
            p.phone AS patient_phone,
            to_char(a.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS starts_at,
            to_char(a.ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS ends_at,
            a.visit_type, a.status, a.notes, a.rescheduled_from_id, a.previous_visit_id, a.version,
            (SELECT q.queue_number FROM clinic_queue_numbers q WHERE q.appointment_id = a.id) AS queue_number,
            (SELECT q.queue_date::text FROM clinic_queue_numbers q WHERE q.appointment_id = a.id) AS queue_date,
            (SELECT to_char(e.administered_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
             FROM appointment_anesthesia_events e WHERE e.appointment_id = a.id ORDER BY e.administered_at DESC LIMIT 1) AS anesthesia_at,
            to_char(a.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(a.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM appointments a JOIN patients p ON p.id = a.patient_id
         WHERE ({from}::text IS NULL OR a.starts_at >= {from}::timestamptz)
           AND ({to}::text IS NULL OR a.starts_at < {to}::timestamptz)
           AND ({date}::text IS NULL OR (a.starts_at AT TIME ZONE 'Africa/Cairo')::date = {date}::date)
           AND ({status}::text IS NULL OR a.status = {status})
           AND ({patient_id}::bigint IS NULL OR a.patient_id = {patient_id})
         ORDER BY a.starts_at LIMIT CASE WHEN {patient_id}::bigint IS NULL THEN 1000 ELSE NULL END"# 
    )
    .select()
    .await?;
    let data: Vec<Value> = rows.iter().map(appointment_json).collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewAppointment>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let patient_id = input.patient_id;
    let starts_at = input.starts_at.trim().to_string();
    let ends_at = input.ends_at.trim().to_string();
    let visit_type = input.visit_type.trim().to_string();
    let notes = clean_filter(input.notes.clone());
    let idempotency_key = clean_filter(input.idempotency_key.clone());
    let created_by = user.id as i64;

    let appointment_id = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;

        if let Some(key) = idempotency_key.clone() {
            let existing: Option<i64> = db::query!(
                "SELECT id FROM appointments WHERE idempotency_key = {key}"
            )
            .scalar::<i64>()
            .await?;
            if let Some(existing) = existing {
                return Ok(existing);
            }
        }

        let exists: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if exists == 0 {
            laravel::abort!(404, "Patient not found.");
        }

        assert_slot_available(&starts_at, &ends_at, None).await?;

        let code = next_code("appointment_code_seq", "APT").await?;
        let appointment_id: i64 = db::query!(
            "INSERT INTO appointments
                (appointment_code, patient_id, starts_at, ends_at, visit_type, status, notes,
                 created_by, updated_by, idempotency_key)
             VALUES ({code}, {patient_id}, {starts_at}::timestamptz, {ends_at}::timestamptz, {visit_type},
                     'confirmed', {notes}::text, {created_by}, {created_by}, {idempotency_key}::text)
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(
            &user,
            "appointment.created",
            "appointment",
            &appointment_id.to_string(),
            json!({ "patient_id": patient_id, "starts_at": starts_at, "ends_at": ends_at }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "appointment.created",
            "appointment",
            &appointment_id.to_string(),
            1,
            &[
                "clinic.dashboard",
                "clinic.reception",
                "clinic.appointments",
                channel.as_str(),
            ],
            json!({ "appointment_id": appointment_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(appointment_id)
    })
    .await?;

    let appointment = load_appointment(appointment_id).await?.or_abort(404)?;
    Ok(Json(json!({ "appointment": appointment })))
}

/// Record the actual administration time for this appointment.
pub async fn record_anesthesia(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<AnesthesiaInput>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let now = chrono::Utc::now();
    let administered = match input.administered_at.as_deref() {
        Some(value) => chrono::DateTime::parse_from_rfc3339(value)
            .map_err(|_| laravel::abort(422))?.with_timezone(&chrono::Utc),
        None => now,
    };
    if administered > now + chrono::Duration::minutes(1) {
        laravel::abort!(422, "The administration time cannot be in the future.");
    }
    let timestamp = administered.to_rfc3339();
    let recorded_by = user.id as i64;
    db::transaction(async |_tx| {
        let row = db::query!("SELECT status, version, patient_id FROM appointments WHERE id = {id} FOR UPDATE")
            .select_one().await?.or_abort(404)?;
        let status = text(&row, "status");
        if !["checked_in", "waiting", "in_consultation", "plan_sent", "payment_pending", "in_treatment", "awaiting_return"].contains(&status.as_str()) {
            laravel::abort!(409, "Record anesthesia only for an active visit.");
        }
        let version = int(&row, "version") + 1;
        let patient_id = int(&row, "patient_id");
        let event_id: i64 = db::query!(
            "INSERT INTO appointment_anesthesia_events (appointment_id, administered_at, recorded_by)
             VALUES ({id}, {timestamp}::timestamptz, {recorded_by}) RETURNING id"
        ).insert_returning_id().await?.or_abort(500)?;
        db::query!("UPDATE appointments SET version = {version}, updated_by = {recorded_by}, updated_at = now() WHERE id = {id}")
            .update().await?;
        audit(&user, "appointment.anesthesia_recorded", "appointment", &id.to_string(),
            json!({ "event_id": event_id, "administered_at": timestamp })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify("appointment.updated", "appointment", &id.to_string(), version,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
            json!({ "appointment_id": id, "patient_id": patient_id })).await?;
        Ok(())
    }).await?;
    Ok(Json(json!({ "ok": true })))
}

/// Move the occupant first and the requesting patient second in one transaction.
pub async fn resolve_conflict(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<ResolveConflictInput>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let source_id = input.source_id;
    let target_id = input.target_id;
    let alternate = input.alternate_start.trim().to_string();
    let updated_by = user.id as i64;
    if source_id == target_id || alternate.is_empty() {
        laravel::abort!(422, "Choose two different appointments and an alternative time.");
    }
    db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;
        let rows = db::query!(
            "SELECT id, patient_id, status, version,
             to_char(starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS starts_at,
             to_char(ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS ends_at
             FROM appointments WHERE id IN ({source_id}, {target_id}) FOR UPDATE"
        ).select().await?;
        let source = rows.iter().find(|row| int(row, "id") == source_id).or_abort(404)?;
        let target = rows.iter().find(|row| int(row, "id") == target_id).or_abort(404)?;
        let source_status = text(source, "status");
        let target_status = text(target, "status");
        if int(source, "version") != input.source_version || int(target, "version") != input.target_version {
            laravel::abort!(409, "An appointment changed. Refresh and try again.");
        }
        if !["pending", "confirmed", "follow_up_needed"].contains(&source_status.as_str())
            || !["pending", "confirmed", "follow_up_needed"].contains(&target_status.as_str()) {
            laravel::abort!(409, "Only upcoming appointments can be moved this way.");
        }
        let source_start = text(source, "starts_at");
        let source_end = text(source, "ends_at");
        let target_start = text(target, "starts_at");
        let target_end = text(target, "ends_at");
        let future: bool = db::query!(
            "SELECT ({alternate}::timestamptz > now() AND {target_start}::timestamptz > now()
             AND {alternate}::timestamptz <> {target_start}::timestamptz) AS ok"
        ).scalar::<bool>().await?.unwrap_or(false);
        if !future { laravel::abort!(422, "Choose a different future time."); }
        let durations = db::query!(
            "SELECT
             to_char(({alternate}::timestamptz + ({target_end}::timestamptz - {target_start}::timestamptz)) AT TIME ZONE 'UTC',
               'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS alternate_end,
             to_char(({target_start}::timestamptz + ({source_end}::timestamptz - {source_start}::timestamptz)) AT TIME ZONE 'UTC',
               'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS source_new_end"
        ).select_one().await?.or_abort(500)?;
        let alternate_end = text(&durations, "alternate_end");
        let source_new_end = text(&durations, "source_new_end");
        // Release the source slot inside the transaction so a direct swap also works.
        db::query!("UPDATE appointments SET status = 'needs_reschedule' WHERE id = {source_id}").update().await?;
        assert_slot_available(&alternate, &alternate_end, Some(target_id)).await?;
        db::query!(
            "UPDATE appointments SET starts_at = {alternate}::timestamptz, ends_at = {alternate_end}::timestamptz,
             updated_by = {updated_by}, version = version + 1, updated_at = now() WHERE id = {target_id}"
        ).update().await?;
        assert_slot_available(&target_start, &source_new_end, Some(source_id)).await?;
        db::query!(
            "UPDATE appointments SET starts_at = {target_start}::timestamptz, ends_at = {source_new_end}::timestamptz,
             status = {source_status}, updated_by = {updated_by}, version = version + 1, updated_at = now()
             WHERE id = {source_id}"
        ).update().await?;
        for (id, patient_id, version, starts, ends) in [
            (source_id, int(source, "patient_id"), input.source_version + 1, target_start.as_str(), source_new_end.as_str()),
            (target_id, int(target, "patient_id"), input.target_version + 1, alternate.as_str(), alternate_end.as_str()),
        ] {
            audit(&user, "appointment.updated", "appointment", &id.to_string(),
                json!({ "starts_at": starts, "ends_at": ends, "related_appointment_id": if id == source_id { target_id } else { source_id } })).await?;
            let channel = format!("clinic.patient.{patient_id}");
            notify("appointment.updated", "appointment", &id.to_string(), version,
                &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
                json!({ "appointment_id": id, "patient_id": patient_id })).await?;
        }
        Ok(())
    }).await?;
    Ok(Json(json!({ "ok": true })))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateAppointment>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let new_starts = clean_filter(input.starts_at.clone());
    let new_ends = clean_filter(input.ends_at.clone());
    let new_visit_type = clean_filter(input.visit_type.clone());
    let new_notes = clean_filter(input.notes.clone());
    let new_status = clean_filter(input.status.clone());
    let updated_by = user.id as i64;

    if let Some(status) = new_status.as_deref() {
        if !VALID_STATUSES.contains(&status) {
            laravel::abort!(422, "Unknown appointment status.");
        }
    }

    let version: i64 = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;

        let current = db::query!(
            "SELECT id, patient_id,
                    to_char(starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS starts_at,
                    to_char(ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS ends_at,
                    status, version
             FROM appointments WHERE id = {id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;

        let patient_id = int(&current, "patient_id");
        let current_status = text(&current, "status");
        let current_version = int(&current, "version");
        let current_starts = text(&current, "starts_at");
        let current_ends = text(&current, "ends_at");

        let next_status = new_status.clone().unwrap_or_else(|| current_status.clone());
        if next_status == "checked_in" || next_status == "waiting" {
            add_consultation_charge(patient_id, id, updated_by).await?;
        }
        let next_starts = new_starts.clone().unwrap_or_else(|| current_starts.clone());
        let next_ends = new_ends.clone().unwrap_or_else(|| current_ends.clone());
        let times_changed = next_starts != current_starts || next_ends != current_ends;

        let blocking = !["cancelled", "needs_reschedule", "rescheduled", "no_show"].contains(&next_status.as_str());
        if blocking && (times_changed || ["cancelled", "needs_reschedule"].contains(&current_status.as_str())) {
            assert_slot_available(&next_starts, &next_ends, Some(id)).await?;
        }

        let next_version = current_version + 1;
        db::query!(
            "UPDATE appointments SET
                starts_at = {next_starts}::timestamptz,
                ends_at = {next_ends}::timestamptz,
                visit_type = COALESCE({new_visit_type}::text, visit_type),
                notes = COALESCE({new_notes}::text, notes),
                status = {next_status},
                updated_by = {updated_by},
                version = {next_version},
                updated_at = now()
             WHERE id = {id}"
        )
        .update()
        .await?;

        audit(
            &user,
            "appointment.updated",
            "appointment",
            &id.to_string(),
            json!({ "status": next_status, "starts_at": next_starts, "ends_at": next_ends, "version": next_version }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "appointment.updated",
            "appointment",
            &id.to_string(),
            next_version,
            &[
                "clinic.dashboard",
                "clinic.reception",
                "clinic.appointments",
                channel.as_str(),
            ],
            json!({ "appointment_id": id, "patient_id": patient_id, "status": next_status }),
        )
        .await?;

        Ok(next_version)
    })
    .await?;

    let appointment = load_appointment(id).await?.or_abort(404)?;
    Ok(Json(json!({ "appointment": appointment, "version": version })))
}

pub async fn cancel(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let version: i64 = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;
        let current = db::query!("SELECT patient_id, status, version FROM appointments WHERE id = {id} FOR UPDATE")
            .select_one()
            .await?
            .or_abort(404)?;
        let patient_id = int(&current, "patient_id");
        let current_version = int(&current, "version");
        let current_status = text(&current, "status");
        if current_status == "cancelled" {
            return Ok(current_version);
        }
        let next_version = current_version + 1;
        let updated_by = user.id as i64;
        db::query!(
            "UPDATE appointments SET status = 'cancelled', version = {next_version}, updated_by = {updated_by}, updated_at = now() WHERE id = {id}"
        )
        .update()
        .await?;
        audit(&user, "appointment.cancelled", "appointment", &id.to_string(), json!({ "version": next_version })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "appointment.cancelled",
            "appointment",
            &id.to_string(),
            next_version,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
            json!({ "appointment_id": id, "patient_id": patient_id, "status": "cancelled" }),
        )
        .await?;
        Ok(next_version)
    })
    .await?;

    let appointment = load_appointment(id).await?.or_abort(404)?;
    Ok(Json(json!({ "appointment": appointment, "version": version })))
}

// ---------- Waiting list ----------

#[laravel::input]
#[validate(authenticated)]
pub struct NewWaitlistEntry {
    #[validate(required)]
    pub patient_id: i64,
    #[validate(required, max_length(500))]
    pub reason: String,
    #[validate(required)]
    pub priority: String,
    pub preferred_date: Option<String>,
    pub preferred_time: Option<String>,
    pub notes: Option<String>,
}

pub async fn waitlist_index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        "SELECT w.id, w.patient_id, p.full_name AS patient_name, p.phone AS patient_phone, w.reason,
                w.priority, to_char(w.preferred_date, 'YYYY-MM-DD') AS preferred_date, w.preferred_time,
                w.status, w.notes,
                to_char(w.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at
         FROM waitlist_entries w JOIN patients p ON p.id = w.patient_id
         WHERE w.status IN ('waiting', 'contacted', 'booked', 'removed')
         ORDER BY CASE w.priority WHEN 'urgent' THEN 0 WHEN 'soon' THEN 1 ELSE 2 END, w.created_at"
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "patient_phone": text(row, "patient_phone"),
                "reason": text(row, "reason"),
                "priority": text(row, "priority"),
                "preferred_date": opt_text(row, "preferred_date"),
                "preferred_time": opt_text(row, "preferred_time"),
                "status": text(row, "status"),
                "notes": opt_text(row, "notes"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn waitlist_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewWaitlistEntry>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    if !["urgent", "soon", "flexible"].contains(&input.priority.as_str()) {
        laravel::abort!(422, "priority must be urgent, soon, or flexible.");
    }
    let patient_id = input.patient_id;
    let reason = input.reason.trim().to_string();
    let priority = input.priority.clone();
    let preferred_date = clean_filter(input.preferred_date.clone());
    let preferred_time = clean_filter(input.preferred_time.clone());
    let notes = clean_filter(input.notes.clone());
    let created_by = user.id as i64;

    let id: i64 = db::query!(
        "INSERT INTO waitlist_entries (patient_id, reason, priority, preferred_date, preferred_time, phone, notes, created_by)
         SELECT p.id, {reason}, {priority}, {preferred_date}::date, {preferred_time}::text, p.phone, {notes}::text, {created_by}
         FROM patients p WHERE p.id = {patient_id} AND p.is_archived = false
         RETURNING id"
    )
    .insert_returning_id()
    .await?
    .or_abort(404)?;

    notify(
        "waitlist.updated",
        "waitlist_entry",
        &id.to_string(),
        1,
        &["clinic.dashboard", "clinic.reception", "clinic.waiting-list"],
        json!({ "waitlist_entry_id": id, "patient_id": patient_id, "priority": priority }),
    )
    .await?;

    Ok(Json(json!({ "id": id })))
}

pub async fn waitlist_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateWaitlistStatus>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    if !["waiting", "contacted", "booked", "removed"].contains(&input.status.as_str()) {
        laravel::abort!(422, "Unknown waiting-list status.");
    }
    let status = input.status.clone();
    let note = clean_filter(input.notes.clone());
    let changed = db::query!(
        "UPDATE waitlist_entries SET status = {status}, notes = COALESCE({note}::text, notes), updated_at = now() WHERE id = {id}"
    )
    .update()
    .await?;
    if changed == 0 {
        laravel::abort!(404, "Waiting-list entry not found.");
    }
    audit(&user, "waitlist.updated", "waitlist_entry", &id.to_string(), json!({ "status": status })).await?;
    notify(
        "waitlist.updated",
        "waitlist_entry",
        &id.to_string(),
        1,
        &["clinic.dashboard", "clinic.reception", "clinic.waiting-list"],
        json!({ "waitlist_entry_id": id, "status": status }),
    )
    .await?;

    Ok(Json(json!({ "id": id, "status": status })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateWaitlistStatus {
    #[validate(required)]
    pub status: String,
    pub notes: Option<String>,
}

/// Suggests waiting patients for an open slot. It never auto-books; a
/// receptionist must choose a patient and confirm the appointment.
#[laravel::query]
pub struct SuggestionFilters {
    pub from: Option<String>,
    pub to: Option<String>,
}

pub async fn waitlist_suggestions(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<SuggestionFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let from = clean_filter(filters.from);
    let to = clean_filter(filters.to);
    let rows = db::query!(
        "SELECT w.id, w.patient_id, p.full_name AS patient_name, p.phone, w.reason, w.priority,
                to_char(w.preferred_date, 'YYYY-MM-DD') AS preferred_date, w.preferred_time
         FROM waitlist_entries w JOIN patients p ON p.id = w.patient_id
         WHERE w.status = 'waiting'
           AND ({from}::text IS NULL OR w.preferred_date IS NULL OR w.preferred_date <= {from}::date)
           AND ({to}::text IS NULL OR w.preferred_date IS NULL OR w.preferred_date >= {to}::date)
         ORDER BY CASE w.priority WHEN 'urgent' THEN 0 WHEN 'soon' THEN 1 ELSE 2 END, w.created_at
         LIMIT 20"
    )
    .select()
    .await?;
    let suggestions: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "phone": text(row, "phone"),
                "reason": text(row, "reason"),
                "priority": text(row, "priority"),
                "preferred_date": opt_text(row, "preferred_date"),
                "preferred_time": opt_text(row, "preferred_time"),
            })
        })
        .collect();

    Ok(Json(json!({ "suggestions": suggestions, "auto_booked": false })))
}

// ---------- Doctor absence ----------

#[laravel::input]
#[validate(authenticated)]
pub struct NewAbsence {
    #[validate(required)]
    pub starts_at: String,
    #[validate(required)]
    pub ends_at: String,
    #[validate(required, max_length(500))]
    pub reason: String,
}

pub async fn absences_index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        "SELECT a.id, to_char(a.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS starts_at,
                to_char(a.ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS ends_at,
                a.reason, a.status,
                (SELECT COUNT(*) FROM absence_cases c WHERE c.absence_id = a.id) AS cases_total,
                (SELECT COUNT(*) FROM absence_cases c WHERE c.absence_id = a.id AND c.status <> 'resolved') AS cases_open
         FROM doctor_absences a ORDER BY a.starts_at DESC"
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "starts_at": text(row, "starts_at"),
                "ends_at": text(row, "ends_at"),
                "reason": text(row, "reason"),
                "status": text(row, "status"),
                "cases_total": int(row, "cases_total"),
                "cases_open": int(row, "cases_open"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

/// Staff (doctor-owner or receptionist) records a doctor absence. Overlapping
/// active appointments are flagged `needs_reschedule` and each patient gets a
/// follow-up case visible immediately to reception and the doctor.
pub async fn absences_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewAbsence>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let starts_at = input.starts_at.trim().to_string();
    let ends_at = input.ends_at.trim().to_string();
    let reason = input.reason.trim().to_string();
    let created_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;

        let range_ok: bool = db::query!(
            "SELECT ({ends_at}::timestamptz > {starts_at}::timestamptz) AS ok"
        )
        .scalar::<bool>()
        .await?
        .unwrap_or(false);
        if !range_ok {
            laravel::abort!(422, "Absence end must be after its start.");
        }

        let overlapping: Option<i64> = db::query!(
            "SELECT id FROM doctor_absences
             WHERE status = 'active'
               AND tstzrange(starts_at, ends_at, '[)') && tstzrange({starts_at}::timestamptz, {ends_at}::timestamptz, '[)')
             LIMIT 1"
        )
        .scalar::<i64>()
        .await?;
        if overlapping.is_some() {
            laravel::abort!(409, "An active doctor absence already covers this period.");
        }

        let absence_id: i64 = db::query!(
            "INSERT INTO doctor_absences (starts_at, ends_at, reason, created_by)
             VALUES ({starts_at}::timestamptz, {ends_at}::timestamptz, {reason}, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        let affected = db::query!(
            "UPDATE appointments SET status = 'needs_reschedule', doctor_absence_id = {absence_id},
                    version = version + 1, updated_at = now()
             WHERE status IN ('pending', 'confirmed', 'checked_in', 'waiting', 'in_consultation', 'plan_sent', 'payment_pending', 'in_treatment', 'awaiting_return', 'follow_up_needed')
               AND tstzrange(starts_at, ends_at, '[)') && tstzrange({starts_at}::timestamptz, {ends_at}::timestamptz, '[)')
             RETURNING id, patient_id"
        )
        .select()
        .await?;

        let mut cases = Vec::new();
        for row in &affected {
            let appointment_id = int(row, "id");
            let patient_id = int(row, "patient_id");
            let case_id: i64 = db::query!(
                "INSERT INTO absence_cases (absence_id, appointment_id, patient_id)
                 VALUES ({absence_id}, {appointment_id}, {patient_id})
                 RETURNING id"
            )
            .insert_returning_id()
            .await?
            .or_abort(500)?;
            cases.push(json!({ "case_id": case_id, "appointment_id": appointment_id, "patient_id": patient_id }));
        }

        audit(&user, "doctor.absence.created", "doctor_absence", &absence_id.to_string(), json!({ "affected": cases.len() })).await?;
        notify(
            "doctor.absence.created",
            "doctor_absence",
            &absence_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments"],
            json!({ "absence_id": absence_id, "affected_count": cases.len() }),
        )
        .await?;

        Ok(json!({ "absence_id": absence_id, "affected": cases }))
    })
    .await?;

    Ok(Json(result))
}

pub async fn absence_cases_index(
    Authenticated(user): Authenticated<User>,
    Params(absence_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        "SELECT c.id, c.absence_id, c.appointment_id, c.patient_id, a.appointment_code AS old_code, n.appointment_code AS new_code, p.full_name AS patient_name, p.phone AS patient_phone,
                c.status, c.new_appointment_id, c.attempts,
                to_char(c.notified_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS notified_at,
                to_char(a.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS old_starts_at,
                to_char(n.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS new_starts_at
         FROM absence_cases c
         JOIN patients p ON p.id = c.patient_id
         JOIN appointments a ON a.id = c.appointment_id
         LEFT JOIN appointments n ON n.id = c.new_appointment_id
         WHERE c.absence_id = {absence_id}
         ORDER BY a.starts_at"
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "absence_id": int(row, "absence_id"),
                "appointment_id": int(row, "appointment_id"),
                "appointment_code": text(row, "old_code"),
                "new_appointment_code": opt_text(row, "new_code"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "patient_phone": text(row, "patient_phone"),
                "old_starts_at": text(row, "old_starts_at"),
                "status": text(row, "status"),
                "new_appointment_id": row.try_get::<Option<i64>>("new_appointment_id").unwrap_or(None),
                "new_starts_at": opt_text(row, "new_starts_at"),
                "notified_at": opt_text(row, "notified_at"),
                "attempts": int(row, "attempts"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct AbsenceContact {
    #[validate(required)]
    pub channel: String,
    #[validate(required)]
    pub outcome: String,
    pub notes: Option<String>,
    pub new_appointment_id: Option<i64>,
}

/// Records a patient call for an absence case. A case is resolved only when a
/// new appointment exists AND the patient was notified.
pub async fn absence_case_contact(
    Authenticated(user): Authenticated<User>,
    Params(case_id): Params<i64>,
    Valid(input): Valid<AbsenceContact>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    if !["notified", "no_answer", "declined", "reschedule_requested"].contains(&input.outcome.as_str()) {
        laravel::abort!(422, "Unknown contact outcome.");
    }
    if !["phone", "whatsapp", "sms", "other"].contains(&input.channel.as_str()) {
        laravel::abort!(422, "Unknown contact channel.");
    }
    let channel = input.channel.clone();
    let outcome = input.outcome.clone();
    let notes = clean_filter(input.notes.clone());
    let new_appointment_id = input.new_appointment_id;
    let recorded_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        let case = db::query!(
            "SELECT id, appointment_id, patient_id, new_appointment_id, status FROM absence_cases WHERE id = {case_id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        let patient_id = int(&case, "patient_id");
        let appointment_id = int(&case, "appointment_id");
        let existing_new: Option<i64> = case.try_get("new_appointment_id").unwrap_or(None);
        let target_new = new_appointment_id.or(existing_new);

        if let Some(appointment) = target_new {
            let matches: i64 = db::query!(
                "SELECT COUNT(*)::bigint AS c FROM appointments WHERE id = {appointment} AND patient_id = {patient_id}"
            )
            .scalar::<i64>()
            .await?
            .unwrap_or(0);
            if matches == 0 {
                laravel::abort!(422, "The replacement appointment must belong to the same patient.");
            }
        }

        db::query!(
            "UPDATE absence_cases SET
                attempts = attempts + 1,
                last_attempt_at = now(),
                new_appointment_id = COALESCE({target_new}::bigint, new_appointment_id),
                notified_at = CASE WHEN {outcome} = 'notified' THEN COALESCE(notified_at, now()) ELSE notified_at END,
                status = CASE
                    WHEN ({outcome} = 'notified' OR notified_at IS NOT NULL) AND COALESCE({target_new}::bigint, new_appointment_id) IS NOT NULL THEN 'resolved'
                    WHEN COALESCE({target_new}::bigint, new_appointment_id) IS NOT NULL THEN 'rebooked'
                    ELSE 'needs_rebooking'
                END,
                updated_at = now()
             WHERE id = {case_id}"
        )
        .update()
        .await?;

        db::query!(
            "INSERT INTO contact_logs (patient_id, appointment_id, absence_case_id, channel, outcome, notes, recorded_by)
             VALUES ({patient_id}, {appointment_id}, {case_id}, {channel}, {outcome}, {notes}::text, {recorded_by})"
        )
        .insert()
        .await?;

        let refreshed = db::query!(
            "SELECT id, status, attempts, new_appointment_id,
                    to_char(notified_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS notified_at
             FROM absence_cases WHERE id = {case_id}"
        )
        .select_one()
        .await?
        .or_abort(404)?;

        audit(&user, "absence.case.contacted", "absence_case", &case_id.to_string(), json!({ "outcome": outcome })).await?;
        notify(
            "absence.case.updated",
            "absence_case",
            &case_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments"],
            json!({ "case_id": case_id, "status": text(&refreshed, "status"), "outcome": outcome }),
        )
        .await?;

        Ok(json!({
            "case": {
                "id": int(&refreshed, "id"),
                "status": text(&refreshed, "status"),
                "attempts": int(&refreshed, "attempts"),
                "notified_at": opt_text(&refreshed, "notified_at"),
                "new_appointment_id": refreshed.try_get::<Option<i64>>("new_appointment_id").unwrap_or(None),
            }
        }))
    })
    .await?;

    Ok(Json(result))
}

#[laravel::input]
#[validate(authenticated)]
pub struct AbsenceReplacement {
    #[validate(required)]
    pub appointment_id: i64,
}

/// Links a newly created replacement appointment to an absence case without
/// recording a patient call. The case moves to `rebooked` until notified.
pub async fn absence_case_replacement(
    Authenticated(user): Authenticated<User>,
    Params(case_id): Params<i64>,
    Valid(input): Valid<AbsenceReplacement>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let appointment_id = input.appointment_id;
    let result = db::transaction(async |_tx| {
        let case = db::query!(
            "SELECT id, appointment_id, patient_id FROM absence_cases WHERE id = {case_id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        let patient_id = int(&case, "patient_id");
        let matches: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM appointments WHERE id = {appointment_id} AND patient_id = {patient_id}"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if matches == 0 {
            laravel::abort!(422, "The replacement appointment must belong to the same patient.");
        }

        db::query!(
            "UPDATE absence_cases SET new_appointment_id = {appointment_id},
                status = CASE WHEN notified_at IS NOT NULL THEN 'resolved' ELSE 'rebooked' END,
                updated_at = now()
             WHERE id = {case_id}"
        )
        .update()
        .await?;

        audit(
            &user,
            "absence.case.rebooked",
            "absence_case",
            &case_id.to_string(),
            json!({ "appointment_id": appointment_id }),
        )
        .await?;
        notify(
            "absence.case.updated",
            "absence_case",
            &case_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments"],
            json!({ "case_id": case_id, "appointment_id": appointment_id }),
        )
        .await?;

        Ok(json!({ "case": { "id": case_id, "new_appointment_id": appointment_id } }))
    })
    .await?;

    Ok(Json(result))
}

// ---------- Follow-up handoff from doctor to reception ----------

#[laravel::query]
pub struct FollowUpFilters {
    pub status: Option<String>,
}

pub async fn follow_ups_index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<FollowUpFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let status = clean_filter(filters.status);
    let rows = db::query!(
        "SELECT r.id, r.visit_id, v.visit_code, r.patient_id, p.full_name AS patient_name, p.phone AS patient_phone,
                r.recommendation, to_char(r.earliest_date, 'YYYY-MM-DD') AS earliest_date, r.status,
                r.booked_appointment_id,
                to_char(r.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at
         FROM follow_up_requests r
         JOIN patients p ON p.id = r.patient_id
         JOIN clinical_visits v ON v.id = r.visit_id
         WHERE ({status}::text IS NULL OR r.status = {status})
         ORDER BY r.created_at DESC"
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "visit_id": int(row, "visit_id"),
                "visit_code": text(row, "visit_code"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "patient_phone": text(row, "patient_phone"),
                "recommendation": text(row, "recommendation"),
                "earliest_date": text(row, "earliest_date"),
                "status": text(row, "status"),
                "booked_appointment_id": row.try_get::<Option<i64>>("booked_appointment_id").unwrap_or(None),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct BookFollowUp {
    #[validate(required)]
    pub starts_at: String,
    #[validate(required)]
    pub ends_at: String,
    pub visit_type: Option<String>,
    pub idempotency_key: Option<String>,
}

/// Create and link a replacement in one transaction so a failed link cannot
/// leave an untracked appointment on the calendar.
pub async fn absence_case_book(
    Authenticated(user): Authenticated<User>,
    Params(case_id): Params<i64>,
    Valid(input): Valid<BookFollowUp>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let starts_at = input.starts_at.trim().to_string();
    let ends_at = input.ends_at.trim().to_string();
    let created_by = user.id as i64;
    let appointment_id = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;
        let case = db::query!(
            "SELECT c.patient_id, c.appointment_id, c.new_appointment_id, a.visit_type
             FROM absence_cases c JOIN appointments a ON a.id = c.appointment_id
             WHERE c.id = {case_id} FOR UPDATE OF c"
        ).select_one().await?.or_abort(404)?;
        if let Some(existing) = case.try_get::<Option<i64>>("new_appointment_id").unwrap_or(None) {
            return Ok(existing);
        }
        assert_slot_available(&starts_at, &ends_at, None).await?;
        let patient_id = int(&case, "patient_id");
        let original_id = int(&case, "appointment_id");
        let visit_type = text(&case, "visit_type");
        let code = next_code("appointment_code_seq", "APT").await?;
        let id: i64 = db::query!(
            "INSERT INTO appointments
              (appointment_code, patient_id, starts_at, ends_at, visit_type, status, notes,
               rescheduled_from_id, created_by, updated_by)
             VALUES ({code}, {patient_id}, {starts_at}::timestamptz, {ends_at}::timestamptz,
                     {visit_type}, 'confirmed', 'Replacement for doctor absence', {original_id}, {created_by}, {created_by})
             RETURNING id"
        ).insert_returning_id().await?.or_abort(500)?;
        db::query!(
            "UPDATE absence_cases SET new_appointment_id = {id},
                status = CASE WHEN notified_at IS NOT NULL THEN 'resolved' ELSE 'rebooked' END,
                updated_at = now() WHERE id = {case_id}"
        ).update().await?;
        db::query!(
            "UPDATE appointments SET status = 'rescheduled', version = version + 1,
                updated_by = {created_by}, updated_at = now() WHERE id = {original_id}"
        ).update().await?;
        audit(&user, "absence.case.rebooked", "absence_case", &case_id.to_string(),
            json!({ "appointment_id": id, "original_appointment_id": original_id })).await?;
        notify("absence.case.updated", "absence_case", &case_id.to_string(), 1,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments"],
            json!({ "case_id": case_id, "appointment_id": id })).await?;
        Ok(id)
    }).await?;
    let appointment = load_appointment(appointment_id).await?.or_abort(404)?;
    Ok(Json(json!({ "appointment": appointment })))
}

/// Reception (or the doctor) chooses the real date and time for a doctor's
/// follow-up request. The new appointment is linked to the previous visit.
pub async fn follow_up_book(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<BookFollowUp>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let starts_at = input.starts_at.trim().to_string();
    let ends_at = input.ends_at.trim().to_string();
    let visit_type = clean_filter(input.visit_type.clone()).unwrap_or_else(|| "Follow-up".to_string());
    let idempotency_key = clean_filter(input.idempotency_key.clone());
    let created_by = user.id as i64;

    let appointment_id = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;

        let request = db::query!(
            "SELECT id, visit_id, patient_id, status, earliest_date, booked_appointment_id, recommendation FROM follow_up_requests WHERE id = {id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;

        let status = text(&request, "status");
        if status != "pending" {
            if let Some(existing) = request.try_get::<Option<i64>>("booked_appointment_id").unwrap_or(None) {
                return Ok(existing);
            }
            laravel::abort!(409, "This follow-up request is no longer pending.");
        }

        let visit_id = int(&request, "visit_id");
        let patient_id = int(&request, "patient_id");
        let recommendation = text(&request, "recommendation");
        let booking_notes = if recommendation.trim().is_empty() {
            "Booked from doctor follow-up request".to_string()
        } else {
            format!("Booked from doctor follow-up request\n{recommendation}")
        };

        let too_early: bool = db::query!(
            "SELECT ({starts_at}::timestamptz AT TIME ZONE 'Africa/Cairo')::date < earliest_date AS early FROM follow_up_requests WHERE id = {id}"
        )
        .scalar::<bool>()
        .await?
        .unwrap_or(false);
        if too_early {
            laravel::abort!(422, "The chosen date is earlier than the doctor's recommendation.");
        }

        assert_slot_available(&starts_at, &ends_at, None).await?;

        let code = next_code("appointment_code_seq", "APT").await?;
        let appointment_id: i64 = db::query!(
            "INSERT INTO appointments
                (appointment_code, patient_id, starts_at, ends_at, visit_type, status, notes,
                 previous_visit_id, created_by, updated_by, idempotency_key)
             VALUES ({code}, {patient_id}, {starts_at}::timestamptz, {ends_at}::timestamptz, {visit_type},
                     'confirmed', {booking_notes}, {visit_id}, {created_by}, {created_by}, {idempotency_key}::text)
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        db::query!(
            "UPDATE follow_up_requests SET status = 'booked', booked_appointment_id = {appointment_id}, updated_at = now() WHERE id = {id}"
        )
        .update()
        .await?;

        audit(
            &user,
            "follow_up.booked",
            "follow_up_request",
            &id.to_string(),
            json!({ "appointment_id": appointment_id, "visit_id": visit_id }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "follow-up.booked",
            "follow_up_request",
            &id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
            json!({ "follow_up_request_id": id, "appointment_id": appointment_id, "visit_id": visit_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(appointment_id)
    })
    .await?;

    let appointment = load_appointment(appointment_id).await?.or_abort(404)?;
    Ok(Json(json!({ "appointment": appointment })))
}
