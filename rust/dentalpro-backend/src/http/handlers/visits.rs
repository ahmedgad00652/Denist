use laravel::db;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::common::{
    audit, clean_filter, int, money, next_code, notify, opt_text, require_owner, require_staff, text,
};
use crate::models::User;

fn parse_json(raw: Option<String>, fallback: Value) -> Value {
    raw.and_then(|value| serde_json::from_str::<Value>(&value).ok())
        .unwrap_or(fallback)
}

fn optional_visit_date(value: Option<String>) -> laravel::Result<Option<String>> {
    value.map(|date| {
        chrono::NaiveDate::parse_from_str(&date, "%Y-%m-%d")
            .map(|parsed| parsed.to_string())
            .map_err(|_| laravel::abort(422))
    }).transpose()
}

fn visit_json(row: &db::Row) -> Value {
    json!({
        "id": int(row, "id"),
        "visit_code": text(row, "visit_code"),
        "patient_id": int(row, "patient_id"),
        "appointment_id": row.try_get::<Option<i64>>("appointment_id").unwrap_or(None),
        "chief_complaint": opt_text(row, "chief_complaint"),
        "examination": opt_text(row, "examination"),
        "diagnosis": opt_text(row, "diagnosis"),
        "treatment_performed": opt_text(row, "treatment_performed"),
        "teeth": opt_text(row, "teeth"),
        "surfaces": opt_text(row, "surfaces"),
        "notes": opt_text(row, "notes"),
        "recommendation": opt_text(row, "recommendation"),
        "outcome": text(row, "outcome"),
        "recommended_follow_up_from": opt_text(row, "recommended_follow_up_from"),
        "status": text(row, "status"),
        "closed_at": opt_text(row, "closed_at"),
        "author_name": text(row, "author_name"),
        "created_at": text(row, "created_at"),
        "updated_at": text(row, "updated_at"),
    })
}

async fn load_visit(id: i64) -> laravel::Result<Option<Value>> {
    let row = db::query!(
        r#"SELECT v.id, v.visit_code, v.patient_id, v.appointment_id, v.chief_complaint, v.examination,
            v.diagnosis, v.treatment_performed, v.teeth, v.surfaces, v.notes, v.recommendation, v.outcome,
            to_char(v.recommended_follow_up_from, 'YYYY-MM-DD') AS recommended_follow_up_from,
            v.status,
            to_char(v.closed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS closed_at,
            COALESCE(u.name, 'Unknown') AS author_name,
            to_char(v.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(v.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM clinical_visits v LEFT JOIN users u ON u.id = v.created_by
         WHERE v.id = {id}"#
    )
    .select_one()
    .await?;

    Ok(row.map(|item| visit_json(&item)))
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        r#"SELECT v.id, v.visit_code, v.patient_id, v.appointment_id, v.chief_complaint, v.examination,
            v.diagnosis, v.treatment_performed, v.teeth, v.surfaces, v.notes, v.recommendation, v.outcome,
            to_char(v.recommended_follow_up_from, 'YYYY-MM-DD') AS recommended_follow_up_from,
            v.status,
            to_char(v.closed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS closed_at,
            COALESCE(u.name, 'Unknown') AS author_name,
            to_char(v.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(v.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM clinical_visits v LEFT JOIN users u ON u.id = v.created_by
         WHERE v.patient_id = {patient_id}
         ORDER BY v.created_at DESC, v.id DESC"# 
    )
    .select()
    .await?;

    let mut visits = Vec::with_capacity(rows.len());
    for row in &rows {
        let visit_id = int(row, "id");
        let mut visit = visit_json(row);
        let addenda = db::query!(
            "SELECT a.id, a.addendum, a.reason, COALESCE(u.name, 'Unknown') AS author_name,
                    to_char(a.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at
             FROM visit_addenda a LEFT JOIN users u ON u.id = a.created_by
             WHERE a.visit_id = {visit_id} ORDER BY a.id"
        )
        .select()
        .await?;
        let addenda_json: Vec<Value> = addenda
            .iter()
            .map(|item| {
                json!({
                    "id": int(item, "id"),
                    "addendum": text(item, "addendum"),
                    "reason": text(item, "reason"),
                    "author_name": text(item, "author_name"),
                    "created_at": text(item, "created_at"),
                })
            })
            .collect();
        if let Value::Object(map) = &mut visit {
            map.insert("addenda".to_string(), Value::Array(addenda_json));
        }
        visits.push(visit);
    }

    Ok(Json(json!({ "data": visits })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewVisit {
    pub appointment_id: Option<i64>,
    pub chief_complaint: Option<String>,
    pub examination: Option<String>,
    pub diagnosis: Option<String>,
    pub treatment_performed: Option<String>,
    pub teeth: Option<String>,
    pub surfaces: Option<String>,
    pub notes: Option<String>,
    pub recommendation: Option<String>,
    pub recommended_follow_up_from: Option<String>,
}

/// The owner doctor starts a new visit record. Existing visits are never overwritten.
pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<NewVisit>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let appointment_id = input.appointment_id;
    let chief_complaint = clean_filter(input.chief_complaint.clone());
    let examination = clean_filter(input.examination.clone());
    let diagnosis = clean_filter(input.diagnosis.clone());
    let treatment_performed = clean_filter(input.treatment_performed.clone());
    let teeth = clean_filter(input.teeth.clone());
    let surfaces = clean_filter(input.surfaces.clone());
    let notes = clean_filter(input.notes.clone());
    let recommendation = clean_filter(input.recommendation.clone());
    let follow_up_from = optional_visit_date(input.recommended_follow_up_from.clone())?;
    let created_by = user.id as i64;

    let visit_id = db::transaction(async |_tx| {
        let exists: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if exists == 0 {
            laravel::abort!(404, "Patient not found.");
        }
        if let Some(appointment) = appointment_id {
            let matches: i64 = db::query!(
                "SELECT COUNT(*)::bigint AS c FROM appointments WHERE id = {appointment} AND patient_id = {patient_id}"
            )
            .scalar::<i64>()
            .await?
            .unwrap_or(0);
            if matches == 0 {
                laravel::abort!(422, "The appointment must belong to this patient.");
            }
        }

        let code = next_code("visit_code_seq", "VS").await?;
        let visit_id: i64 = db::query!(
            "INSERT INTO clinical_visits
                (visit_code, patient_id, appointment_id, chief_complaint, examination, diagnosis,
                 treatment_performed, teeth, surfaces, notes, recommendation, recommended_follow_up_from, created_by)
             VALUES ({code}, {patient_id}, {appointment_id}, {chief_complaint}::text, {examination}::text,
                     {diagnosis}::text, {treatment_performed}::text, {teeth}::text, {surfaces}::text,
                     {notes}::text, {recommendation}::text, {follow_up_from}::date, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        if let Some(appointment) = appointment_id {
            db::query!(
                "UPDATE appointments SET status = 'in_consultation', version = version + 1, updated_by = {created_by}, updated_at = now()
                 WHERE id = {appointment} AND status NOT IN ('cancelled', 'completed')"
            )
            .update()
            .await?;
        }

        audit(&user, "visit.created", "clinical_visit", &visit_id.to_string(), json!({ "patient_id": patient_id })).await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "visit.created",
            "clinical_visit",
            &visit_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "visit_id": visit_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(visit_id)
    })
    .await?;

    let visit = load_visit(visit_id).await?.or_abort(404)?;
    Ok(Json(json!({ "visit": visit })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct CloseVisit {
    #[validate(required)]
    pub outcome: String,
    pub diagnosis: Option<String>,
    pub treatment_performed: Option<String>,
    pub recommendation: Option<String>,
    pub recommended_follow_up_from: Option<String>,
    pub notes: Option<String>,
}

/// Closes a visit with one of two explicit decisions. `continue_treatment`
/// creates a follow-up request for reception; the doctor never books it.
pub async fn close(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<CloseVisit>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let outcome = input.outcome.trim().to_string();
    if !["finish_treatment", "continue_treatment"].contains(&outcome.as_str()) {
        laravel::abort!(422, "outcome must be finish_treatment or continue_treatment.");
    }
    let diagnosis = clean_filter(input.diagnosis.clone());
    let treatment_performed = clean_filter(input.treatment_performed.clone());
    let recommendation = clean_filter(input.recommendation.clone());
    let follow_up_from = clean_filter(input.recommended_follow_up_from.clone());
    let notes = clean_filter(input.notes.clone());

    if outcome == "continue_treatment" {
        if follow_up_from.is_none() {
            laravel::abort!(422, "Add the earliest recommended follow-up date.");
        }
    }

    let visit_id_out = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310001)").statement().await?;

        let visit = db::query!(
            "SELECT id, patient_id, appointment_id, status FROM clinical_visits WHERE id = {id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;

        let status = text(&visit, "status");
        if status == "closed" {
            laravel::abort!(409, "This visit is already closed. Add a clinical addendum instead.");
        }
        let patient_id = int(&visit, "patient_id");
        let appointment_id: Option<i64> = visit.try_get("appointment_id").unwrap_or(None);

        if outcome == "continue_treatment" {
            let earliest_ok: bool = db::query!(
                "SELECT ({follow_up_from}::date >= (now() AT TIME ZONE 'Africa/Cairo')::date) AS ok"
            )
            .scalar::<bool>()
            .await?
            .unwrap_or(false);
            if !earliest_ok {
                laravel::abort!(422, "Recommended follow-up cannot be before today.");
            }
        }

        let next_outcome = outcome.clone();
        db::query!(
            "UPDATE clinical_visits SET
                diagnosis = COALESCE({diagnosis}::text, diagnosis),
                treatment_performed = COALESCE({treatment_performed}::text, treatment_performed),
                recommendation = COALESCE({recommendation}::text, recommendation),
                notes = COALESCE({notes}::text, notes),
                outcome = {next_outcome},
                recommended_follow_up_from = CASE WHEN {next_outcome} = 'continue_treatment' THEN {follow_up_from}::date ELSE NULL END,
                status = 'closed', closed_at = now(), updated_at = now()
             WHERE id = {id}"
        )
        .update()
        .await?;

        if let Some(appointment) = appointment_id {
            let appointment_status = if outcome == "continue_treatment" {
                "follow_up_needed"
            } else {
                "completed"
            };
            let updated_by = user.id as i64;
            db::query!(
                "UPDATE appointments SET status = {appointment_status}, version = version + 1, updated_by = {updated_by}, updated_at = now()
                 WHERE id = {appointment}"
            )
            .update()
            .await?;
        }

        let channel = format!("clinic.patient.{patient_id}");
        if outcome == "continue_treatment" {
            let rec = recommendation.clone().unwrap_or_default();
            let earliest = follow_up_from.clone().unwrap_or_default();
            let created_by = user.id as i64;
            let request_id: i64 = db::query!(
                "INSERT INTO follow_up_requests
                    (visit_id, patient_id, previous_appointment_id, recommendation, earliest_date, created_by)
                 VALUES ({id}, {patient_id}, {appointment_id}, {rec}, {earliest}::date, {created_by})
                 RETURNING id"
            )
            .insert_returning_id()
            .await?
            .or_abort(500)?;

            notify(
                "follow-up.requested",
                "follow_up_request",
                &request_id.to_string(),
                1,
                &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
                json!({ "follow_up_request_id": request_id, "visit_id": id, "patient_id": patient_id }),
            )
            .await?;
        } else {
            notify(
                "visit.closed",
                "clinical_visit",
                &id.to_string(),
                1,
                &["clinic.dashboard", "clinic.reception", "clinic.appointments", channel.as_str()],
                json!({ "visit_id": id, "patient_id": patient_id, "outcome": outcome }),
            )
            .await?;
        }

        audit(
            &user,
            "visit.closed",
            "clinical_visit",
            &id.to_string(),
            json!({ "outcome": outcome, "patient_id": patient_id }),
        )
        .await?;

        Ok(id)
    })
    .await?;

    let visit = load_visit(visit_id_out).await?.or_abort(404)?;
    Ok(Json(json!({ "visit": visit })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewAddendum {
    #[validate(required, max_length(4000))]
    pub addendum: String,
    #[validate(required, max_length(500))]
    pub reason: String,
}

/// Corrections to closed visits are explicit, reasoned, and audited addenda.
pub async fn addendum(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<NewAddendum>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let addendum = input.addendum.trim().to_string();
    let reason = input.reason.trim().to_string();
    let created_by = user.id as i64;

    let addendum_id = db::transaction(async |_tx| {
        let visit = db::query!(
            "SELECT id, patient_id, status FROM clinical_visits WHERE id = {id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        if text(&visit, "status") != "closed" {
            laravel::abort!(409, "Close the visit before adding a correction.");
        }
        let patient_id = int(&visit, "patient_id");
        let addendum_id: i64 = db::query!(
            "INSERT INTO visit_addenda (visit_id, addendum, reason, created_by)
             VALUES ({id}, {addendum}, {reason}, {created_by}) RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(
            &user,
            "visit.addendum.created",
            "visit_addendum",
            &addendum_id.to_string(),
            json!({ "visit_id": id, "reason": reason }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "visit.addendum",
            "clinical_visit",
            &id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "visit_id": id, "addendum_id": addendum_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(addendum_id)
    })
    .await?;

    let visit = load_visit(id).await?.or_abort(404)?;
    Ok(Json(json!({ "addendum_id": addendum_id, "visit": visit })))
}

pub async fn chart_show(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let row = db::query!(
        "SELECT chart_version, chart_data::text AS chart_data, visit_id,
                to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at
         FROM dental_chart_records WHERE patient_id = {patient_id}
         ORDER BY chart_version DESC LIMIT 1"
    )
    .select_one()
    .await?;

    match row {
        Some(row) => Ok(Json(json!({
            "patient_id": patient_id,
            "chart_version": int(&row, "chart_version"),
            "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
            "chart_data": parse_json(opt_text(&row, "chart_data"), json!({})),
            "created_at": text(&row, "created_at"),
        }))),
        None => Ok(Json(json!({
            "patient_id": patient_id,
            "chart_version": 0,
            "visit_id": null,
            "chart_data": {},
            "created_at": null,
        }))),
    }
}

pub async fn chart_history(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        "SELECT chart_version, visit_id, chart_data::text AS chart_data,
                to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at
         FROM dental_chart_records WHERE patient_id = {patient_id} ORDER BY chart_version DESC"
    ).select().await?;
    Ok(Json(json!({ "data": rows.iter().map(|row| json!({
        "chart_version": int(row, "chart_version"),
        "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
        "chart_data": parse_json(opt_text(row, "chart_data"), json!({})),
        "created_at": text(row, "created_at")
    })).collect::<Vec<_>>() })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct SaveChart {
    pub visit_id: Option<i64>,
    pub chart_data: Value,
}

/// FDI odontogram snapshots are versioned; older versions stay intact.
pub async fn chart_store(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<SaveChart>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let visit_id = input.visit_id;
    let chart_text = input.chart_data.to_string();
    let created_by = user.id as i64;

    let version: i32 = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310003)").statement().await?;
        let current: i64 = db::query!(
            "SELECT COALESCE(MAX(chart_version), 0)::bigint AS v FROM dental_chart_records WHERE patient_id = {patient_id}"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        let version = (current + 1) as i32;
        db::query!(
            "INSERT INTO dental_chart_records (patient_id, visit_id, chart_version, chart_data, created_by)
             VALUES ({patient_id}, {visit_id}, {version}, {chart_text}::jsonb, {created_by})"
        )
        .insert()
        .await?;

        audit(&user, "dental_chart.saved", "dental_chart", &patient_id.to_string(), json!({ "chart_version": version })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "dental-chart.updated",
            "dental_chart",
            &patient_id.to_string(),
            version as i64,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "patient_id": patient_id, "chart_version": version }),
        )
        .await?;

        Ok(version)
    })
    .await?;

    Ok(Json(json!({ "patient_id": patient_id, "chart_version": version })))
}

// ---------- Treatment plans ----------

#[laravel::input]
pub struct PlanItemInput {
    #[validate(required, max_length(300))]
    pub description: String,
    pub tooth_code: Option<String>,
    pub surface_code: Option<String>,
    pub quantity: Option<String>,
    pub unit_price: Option<String>,
    pub discount: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewPlan {
    pub visit_id: Option<i64>,
    pub discount: Option<String>,
    pub minimum_deposit_percent: Option<String>,
    pub minimum_deposit_amount: Option<String>,
    pub notes: Option<String>,
    pub items: Vec<PlanItemInput>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePlan {
    pub status: Option<String>,
    pub discount: Option<String>,
    pub minimum_deposit_percent: Option<String>,
    pub notes: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateVisit {
    pub chief_complaint: Option<String>,
    pub examination: Option<String>,
    pub diagnosis: Option<String>,
    pub treatment_performed: Option<String>,
    pub recommendation: Option<String>,
    pub notes: Option<String>,
    pub recommended_follow_up_from: Option<String>,
}

/// Lists every visit with its patient name so the web screens can hydrate the
/// clinical timeline in one request instead of one request per patient.
pub async fn all_index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        r#"SELECT v.id, v.visit_code, v.patient_id, p.full_name AS patient_name, v.appointment_id,
            v.chief_complaint, v.examination, v.diagnosis, v.treatment_performed, v.teeth, v.surfaces,
            v.notes, v.recommendation, v.outcome,
            to_char(v.recommended_follow_up_from, 'YYYY-MM-DD') AS recommended_follow_up_from,
            v.status,
            to_char(v.closed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS closed_at,
            COALESCE(u.name, 'Unknown') AS author_name,
            to_char(v.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(v.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM clinical_visits v JOIN patients p ON p.id = v.patient_id
         LEFT JOIN users u ON u.id = v.created_by
         ORDER BY v.created_at DESC, v.id DESC LIMIT 1000"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            let mut item = visit_json(row);
            if let Value::Object(map) = &mut item {
                map.insert("patient_name".to_string(), json!(text(row, "patient_name")));
            }
            item
        })
        .collect();
    Ok(Json(json!({ "data": data })))
}

/// Saves the doctor's draft notes on an open visit. Closed visits are
/// immutable and accept addenda only.
pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateVisit>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let row = db::query!(
        "SELECT status, patient_id FROM clinical_visits WHERE id = {id}"
    )
    .select_one()
    .await?
    .or_abort(404)?;
    if text(&row, "status") != "open" {
        laravel::abort!(409, "This visit is closed. Add a clinical addendum instead.");
    }
    let patient_id = int(&row, "patient_id");
    let chief_complaint = input.chief_complaint.as_ref().map(|v| v.trim().to_string());
    let examination = input.examination.as_ref().map(|v| v.trim().to_string());
    let diagnosis = input.diagnosis.as_ref().map(|v| v.trim().to_string());
    let treatment_performed = input.treatment_performed.as_ref().map(|v| v.trim().to_string());
    let recommendation = input.recommendation.as_ref().map(|v| v.trim().to_string());
    let notes = input.notes.as_ref().map(|v| v.trim().to_string());
    let follow_up_from = optional_visit_date(input.recommended_follow_up_from.clone())?;

    db::query!(
        "UPDATE clinical_visits SET
            chief_complaint = COALESCE({chief_complaint}::text, chief_complaint),
            examination = COALESCE({examination}::text, examination),
            diagnosis = COALESCE({diagnosis}::text, diagnosis),
            treatment_performed = COALESCE({treatment_performed}::text, treatment_performed),
            recommendation = COALESCE({recommendation}::text, recommendation),
            notes = COALESCE({notes}::text, notes),
            recommended_follow_up_from = COALESCE({follow_up_from}::date, recommended_follow_up_from),
            updated_at = now()
         WHERE id = {id}"
    )
    .update()
    .await?;

    audit(&user, "visit.updated", "clinical_visit", &id.to_string(), json!({ "patient_id": patient_id })).await?;
    let visit = load_visit(id).await?.or_abort(404)?;
    Ok(Json(json!({ "visit": visit })))
}

/// Lists every treatment plan (with patient name) for the web plan screen.
pub async fn plans_all(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let ids = db::query!(
        "SELECT id FROM treatment_plans ORDER BY updated_at DESC, id DESC LIMIT 500"
    )
    .select_as::<i64>()
    .await?;
    let mut plans = Vec::new();
    for plan_id in ids {
        if let Some(plan) = load_plan(plan_id).await? {
            plans.push(plan);
        }
    }
    Ok(Json(json!({ "data": plans })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePlanItem {
    pub status: Option<String>,
    pub completed_quantity: Option<String>,
}

async fn load_plan(plan_id: i64) -> laravel::Result<Option<Value>> {
    let row = db::query!(
        "SELECT p.id, p.plan_code, p.patient_id, p.visit_id, p.status,
                p.subtotal::text AS subtotal, p.discount::text AS discount,
                (p.subtotal - p.discount)::text AS total,
                p.minimum_deposit_percent::text AS minimum_deposit_percent,
                COALESCE(p.minimum_deposit_amount, round((p.subtotal - p.discount) * p.minimum_deposit_percent / 100, 2))::text AS minimum_deposit_amount, p.notes,
                COALESCE((SELECT full_name FROM patients WHERE patients.id = p.patient_id), '') AS patient_name,
                COALESCE((SELECT SUM(pay.amount) FROM payments pay WHERE pay.treatment_plan_id = p.id), 0)::text AS paid,
                to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at,
                to_char(p.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS updated_at
         FROM treatment_plans p WHERE p.id = {plan_id}"
    )
    .select_one()
    .await?;
    let Some(row) = row else { return Ok(None); };

    let items = db::query!(
        "SELECT id, description, tooth_code, surface_code, quantity::text AS quantity,
                unit_price::text AS unit_price, discount::text AS discount,
                (quantity * unit_price - discount)::text AS quoted_amount,
                completed_quantity::text AS completed_quantity, status,
                (SELECT c.id FROM patient_charges c WHERE c.plan_item_id = treatment_plan_items.id LIMIT 1) AS charge_id,
                COALESCE((SELECT SUM(p.amount) FROM payments p JOIN patient_charges c ON c.id = p.charge_id WHERE c.plan_item_id = treatment_plan_items.id), 0)::text AS item_paid,
                EXISTS (SELECT 1 FROM patient_charges c WHERE c.plan_item_id = treatment_plan_items.id) AS invoiced
         FROM treatment_plan_items WHERE plan_id = {plan_id} ORDER BY id"
    )
    .select()
    .await?;
    let items_json: Vec<Value> = items
        .iter()
        .map(|item| {
            json!({
                "id": int(item, "id"),
                "description": text(item, "description"),
                "tooth_code": opt_text(item, "tooth_code"),
                "surface_code": opt_text(item, "surface_code"),
                "quantity": text(item, "quantity"),
                "unit_price": text(item, "unit_price"),
                "discount": text(item, "discount"),
                "quoted_amount": text(item, "quoted_amount"),
                "completed_quantity": text(item, "completed_quantity"),
                "status": text(item, "status"),
                "invoiced": item.try_get::<bool>("invoiced").unwrap_or(false),
                "charge_id": item.try_get::<Option<i64>>("charge_id").unwrap_or(None),
                "paid": text(item, "item_paid"),
            })
        })
        .collect();

    Ok(Some(json!({
        "id": int(&row, "id"),
        "plan_code": text(&row, "plan_code"),
        "patient_id": int(&row, "patient_id"),
        "patient_name": text(&row, "patient_name"),
        "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
        "status": text(&row, "status"),
        "subtotal": text(&row, "subtotal"),
        "discount": text(&row, "discount"),
        "total": text(&row, "total"),
        "minimum_deposit_percent": text(&row, "minimum_deposit_percent"),
        "minimum_deposit_amount": text(&row, "minimum_deposit_amount"),
        "paid": text(&row, "paid"),
        "notes": opt_text(&row, "notes"),
        "items": items_json,
        "created_at": text(&row, "created_at"),
        "updated_at": text(&row, "updated_at"),
    })))
}

pub async fn plans_index(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let plan_ids = db::query!(
        "SELECT id FROM treatment_plans WHERE patient_id = {patient_id} ORDER BY created_at DESC LIMIT 100"
    )
    .select_as::<i64>()
    .await?;

    let mut plans = Vec::new();
    for plan_id in plan_ids {
        if let Some(plan) = load_plan(plan_id).await? {
            plans.push(plan);
        }
    }

    Ok(Json(json!({ "data": plans })))
}

pub async fn plans_store(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<NewPlan>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if input.items.is_empty() {
        laravel::abort!(422, "A treatment plan needs at least one item.");
    }

    let visit_id = input.visit_id;
    let notes = clean_filter(input.notes.clone());
    let discount = money(input.discount.as_deref().unwrap_or("0"), "discount")?;
    let deposit = money(
        input.minimum_deposit_percent.as_deref().unwrap_or("0"),
        "minimum_deposit_percent",
    )?;
    let hundred: Decimal = "100".parse().map_err(|_| laravel::abort(500))?;
    if deposit > hundred {
        laravel::abort!(422, "minimum_deposit_percent cannot exceed 100.");
    }

    // Parse every item before opening the transaction.
    let mut parsed_items = Vec::new();
    let zero: Decimal = "0".parse().map_err(|_| laravel::abort(500))?;
    let one: Decimal = "1".parse().map_err(|_| laravel::abort(500))?;
    let mut subtotal = zero.clone();
    for item in &input.items {
        let quantity = money(item.quantity.as_deref().unwrap_or("1"), "quantity")?;
        if quantity <= zero {
            laravel::abort!(422, "Item quantity must be greater than zero.");
        }
        let unit_price = money(item.unit_price.as_deref().unwrap_or("0"), "unit_price")?;
        let item_discount = money(item.discount.as_deref().unwrap_or("0"), "item discount")?;
        let gross = &quantity * &unit_price;
        if item_discount > gross {
            laravel::abort!(422, "Item discount cannot exceed the item amount.");
        }
        subtotal = subtotal + &gross;
        parsed_items.push((
            item.description.trim().to_string(),
            clean_filter(item.tooth_code.clone()),
            clean_filter(item.surface_code.clone()),
            quantity,
            unit_price,
            item_discount,
        ));
    }
    if discount > subtotal {
        laravel::abort!(422, "Plan discount cannot exceed the subtotal.");
    }
    let deposit_amount = match input.minimum_deposit_amount.as_deref() {
        Some(value) => Some(money(value, "minimum_deposit_amount")?),
        None => None,
    };
    if let Some(amount) = &deposit_amount {
        if amount > &(&subtotal - &discount) {
            laravel::abort!(422, "Minimum payment cannot exceed the plan total.");
        }
    }
    let created_by = user.id as i64;

    let plan_id = db::transaction(async |_tx| {
        let exists: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if exists == 0 {
            laravel::abort!(404, "Patient not found.");
        }
        let code = next_code("plan_code_seq", "TP").await?;
        let plan_id: i64 = db::query!(
            "INSERT INTO treatment_plans
                (plan_code, patient_id, visit_id, status, subtotal, discount, minimum_deposit_percent, minimum_deposit_amount, notes, created_by)
             VALUES ({code}, {patient_id}, {visit_id}, 'draft', {subtotal}, {discount}, {deposit}, {deposit_amount}, {notes}::text, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        for (description, tooth_code, surface_code, quantity, unit_price, item_discount) in &parsed_items {
            db::query!(
                "INSERT INTO treatment_plan_items
                    (plan_id, description, tooth_code, surface_code, quantity, unit_price, discount)
                 VALUES ({plan_id}, {description}, {tooth_code}::text, {surface_code}::text, {quantity}, {unit_price}, {item_discount})"
            )
            .insert()
            .await?;
        }

        audit(&user, "treatment_plan.created", "treatment_plan", &plan_id.to_string(), json!({ "patient_id": patient_id, "items": parsed_items.len() })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "treatment-plan.created",
            "treatment_plan",
            &plan_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "treatment_plan_id": plan_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(plan_id)
    })
    .await?;

    let plan = load_plan(plan_id).await?.or_abort(404)?;
    Ok(Json(json!({ "plan": plan })))
}

pub async fn plans_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdatePlan>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let status = clean_filter(input.status.clone());
    if let Some(value) = status.as_deref() {
        if !["draft", "approved", "in_progress", "completed", "cancelled"].contains(&value) {
            laravel::abort!(422, "Unknown treatment-plan status.");
        }
    }
    let deposit = match clean_filter(input.minimum_deposit_percent.clone()) {
        Some(value) => Some(money(&value, "minimum_deposit_percent")?),
        None => None,
    };
    let discount = match clean_filter(input.discount.clone()) {
        Some(value) => Some(money(&value, "discount")?),
        None => None,
    };
    let notes = clean_filter(input.notes.clone());

    let changed = db::query!(
        "UPDATE treatment_plans SET
            status = COALESCE({status}::text, status),
            discount = COALESCE({discount}::numeric, discount),
            minimum_deposit_percent = COALESCE({deposit}::numeric, minimum_deposit_percent),
            notes = COALESCE({notes}::text, notes),
            updated_at = now()
         WHERE id = {id}"
    )
    .update()
    .await?;
    if changed == 0 {
        laravel::abort!(404, "Treatment plan not found.");
    }
    let plan = load_plan(id).await?.or_abort(404)?;
    let patient_id = plan.get("patient_id").and_then(Value::as_i64).unwrap_or(0);
    audit(&user, "treatment_plan.updated", "treatment_plan", &id.to_string(), json!({ "status": status })).await?;
    let channel = format!("clinic.patient.{patient_id}");
    notify(
        "treatment-plan.updated",
        "treatment_plan",
        &id.to_string(),
        1,
        &["clinic.dashboard", "clinic.reception", channel.as_str()],
        json!({ "treatment_plan_id": id, "patient_id": patient_id }),
    )
    .await?;

    Ok(Json(json!({ "plan": plan })))
}

pub async fn plan_items_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdatePlanItem>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let status = clean_filter(input.status.clone());
    if let Some(value) = status.as_deref() {
        if !["planned", "in_progress", "completed", "postponed", "cancelled"].contains(&value) {
            laravel::abort!(422, "Unknown treatment-plan item status.");
        }
    }
    let completed = match clean_filter(input.completed_quantity.clone()) {
        Some(value) => Some(money(&value, "completed_quantity")?),
        None => None,
    };
    let row = db::query!(
        "UPDATE treatment_plan_items SET
            status = COALESCE({status}::text, status),
            completed_quantity = COALESCE({completed}::numeric, completed_quantity),
            updated_at = now()
         WHERE id = {id}
         RETURNING plan_id"
    )
    .select_one()
    .await?
    .or_abort(404)?;
    let plan_id = int(&row, "plan_id");
    let plan = load_plan(plan_id).await?.or_abort(404)?;
    let patient_id = plan.get("patient_id").and_then(Value::as_i64).unwrap_or(0);
    audit(&user, "treatment_plan_item.updated", "treatment_plan_item", &id.to_string(), json!({ "status": status })).await?;
    let channel = format!("clinic.patient.{patient_id}");
    notify(
        "treatment-plan.updated",
        "treatment_plan",
        &plan_id.to_string(),
        1,
        &["clinic.dashboard", "clinic.reception", channel.as_str()],
        json!({ "treatment_plan_id": plan_id, "patient_id": patient_id }),
    )
    .await?;

    Ok(Json(json!({ "plan": plan })))
}

/// Turns each not-yet-invoiced plan item into a patient charge and ledger debit.
/// The plan value alone is never counted as collected revenue.
pub async fn plans_invoice(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let created_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310002)").statement().await?;
        let plan = db::query!(
            "SELECT id, plan_code, patient_id, status FROM treatment_plans WHERE id = {id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        if text(&plan, "status") == "cancelled" {
            laravel::abort!(409, "A cancelled treatment plan cannot be invoiced.");
        }
        let plan_code = text(&plan, "plan_code");
        let patient_id = int(&plan, "patient_id");

        let items = db::query!(
            "SELECT i.id, i.description, (i.quantity * i.unit_price - i.discount)::text AS net
             FROM treatment_plan_items i
             WHERE i.plan_id = {id} AND i.status <> 'cancelled'
               AND NOT EXISTS (SELECT 1 FROM patient_charges c WHERE c.plan_item_id = i.id)
             ORDER BY i.id"
        )
        .select()
        .await?;

        let mut invoiced = Vec::new();
        for item in &items {
            let item_id = int(item, "id");
            let net_text = text(item, "net");
            let amount: Decimal = net_text.parse().map_err(|_| laravel::abort(500))?;
            let zero: Decimal = "0".parse().map_err(|_| laravel::abort(500))?;
            if amount <= zero {
                continue;
            }
            let description = format!("{} — {}", plan_code, text(item, "description"));
            let code = next_code("charge_code_seq", "CH").await?;
            let charge_id: i64 = db::query!(
                "INSERT INTO patient_charges
                    (charge_code, patient_id, treatment_plan_id, plan_item_id, charge_type, description, amount, created_by)
                 VALUES ({code}, {patient_id}, {id}, {item_id}, 'treatment', {description}, {amount}, {created_by})
                 RETURNING id"
            )
            .insert_returning_id()
            .await?
            .or_abort(500)?;
            db::query!(
                "INSERT INTO patient_ledger_entries
                    (patient_id, entry_type, source_table, source_id, debit, credit, description, created_by)
                 VALUES ({patient_id}, 'charge', 'patient_charges', {charge_id}, {amount}, 0, {description}, {created_by})"
            )
            .insert()
            .await?;
            invoiced.push(json!({ "charge_id": charge_id, "plan_item_id": item_id, "amount": amount.to_string() }));
        }

        db::query!(
            "UPDATE treatment_plans SET status = CASE WHEN status IN ('draft', 'approved') THEN 'in_progress' ELSE status END, updated_at = now() WHERE id = {id}"
        )
        .update()
        .await?;

        audit(&user, "treatment_plan.invoiced", "treatment_plan", &id.to_string(), json!({ "charges": invoiced.len() })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "treatment-plan.invoiced",
            "treatment_plan",
            &id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", "clinic.financial.owner", channel.as_str()],
            json!({ "treatment_plan_id": id, "patient_id": patient_id, "charges": invoiced.len() }),
        )
        .await?;

        Ok(invoiced)
    })
    .await?;

    let plan = load_plan(id).await?.or_abort(404)?;
    Ok(Json(json!({ "plan": plan, "invoiced": result })))
}
