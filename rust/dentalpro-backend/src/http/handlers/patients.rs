use laravel::db;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::common::{
    audit, clean_filter, flag, int, money, next_code, notify, opt_text, require_owner, require_staff, text,
};
use crate::models::User;

#[laravel::query]
pub struct PatientFilters {
    #[default]
    pub q: String,
    #[default = 1]
    pub page: i64,
    pub per_page: Option<i64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewPatient {
    #[validate(required, max_length(200))]
    pub full_name: String,
    #[validate(required, max_length(40))]
    pub phone: String,
    #[validate(email, max_length(255))]
    pub email: Option<String>,
    pub birth_date: Option<String>,
    pub sex: Option<String>,
    pub address: Option<String>,
    pub emergency_contact_name: Option<String>,
    pub emergency_contact_phone: Option<String>,
    pub notes: Option<String>,
    // Medical fields: owner doctor only.
    pub allergies: Option<Vec<String>>,
    pub medications: Option<Vec<String>>,
    pub medical_history: Option<Value>,
    pub alerts: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePatient {
    pub full_name: Option<String>,
    pub phone: Option<String>,
    #[validate(email, max_length(255))]
    pub email: Option<String>,
    pub birth_date: Option<String>,
    pub sex: Option<String>,
    pub address: Option<String>,
    pub emergency_contact_name: Option<String>,
    pub emergency_contact_phone: Option<String>,
    pub notes: Option<String>,
    // Medical fields: owner doctor only.
    pub allergies: Option<Vec<String>>,
    pub medications: Option<Vec<String>>,
    pub medical_history: Option<Value>,
    pub alerts: Option<String>,
}

fn normalize_phone(phone: &str) -> String {
    phone.chars().filter(|c| c.is_ascii_digit()).collect()
}

fn patient_json(row: &db::Row) -> Value {
    let parse_json = |raw: Option<String>| -> Value {
        raw.and_then(|text| serde_json::from_str::<Value>(&text).ok())
            .unwrap_or(Value::Null)
    };
    json!({
        "id": int(row, "id"),
        "patient_code": text(row, "patient_code"),
        "full_name": text(row, "full_name"),
        "phone": text(row, "phone"),
        "normalized_phone": text(row, "normalized_phone"),
        "email": opt_text(row, "email"),
        "birth_date": opt_text(row, "birth_date"),
        "sex": opt_text(row, "sex"),
        "address": opt_text(row, "address"),
        "emergency_contact_name": opt_text(row, "emergency_contact_name"),
        "emergency_contact_phone": opt_text(row, "emergency_contact_phone"),
        "notes": opt_text(row, "notes"),
        "alerts": opt_text(row, "alerts"),
        "allergies": parse_json(opt_text(row, "allergies")),
        "medications": parse_json(opt_text(row, "medications")),
        "medical_history": parse_json(opt_text(row, "medical_history")),
        "balance": text(row, "balance"),
        "created_at": opt_text(row, "created_at"),
        "updated_at": opt_text(row, "updated_at"),
    })
}

const PATIENT_SELECT: &str = "SELECT p.id, p.patient_code, p.full_name, p.phone, p.normalized_phone,
    p.email, to_char(p.birth_date, 'YYYY-MM-DD') AS birth_date, p.sex, p.address,
    p.emergency_contact_name, p.emergency_contact_phone, p.notes, p.alerts,
    p.allergies::text AS allergies, p.medications::text AS medications,
    p.medical_history::text AS medical_history,
    COALESCE(b.balance_egp, 0)::text AS balance,
    to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at,
    to_char(p.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS updated_at
    FROM patients p LEFT JOIN patient_balances b ON b.patient_id = p.id";

async fn load_patient(id: i64) -> laravel::Result<Option<Value>> {
    let row = db::query!(
        r#"SELECT p.id, p.patient_code, p.full_name, p.phone, p.normalized_phone,
            p.email, to_char(p.birth_date, 'YYYY-MM-DD') AS birth_date, p.sex, p.address,
            p.emergency_contact_name, p.emergency_contact_phone, p.notes, p.alerts,
            p.allergies::text AS allergies, p.medications::text AS medications,
            p.medical_history::text AS medical_history,
            COALESCE(b.balance_egp, 0)::text AS balance,
            to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(p.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM patients p LEFT JOIN patient_balances b ON b.patient_id = p.id
         WHERE p.id = {id} AND p.is_archived = false"#
    )
    .select_one()
    .await?;
    Ok(row.map(|item| patient_json(&item)))
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<PatientFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let page = filters.page.max(1);
    let limit = filters.per_page.unwrap_or(25).clamp(1, 100);
    let offset = (page - 1) * limit;
    let q = filters.q.trim().to_string();
    let pattern = format!("%{q}%");

    let total: i64 = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM patients p
         WHERE p.is_archived = false
           AND ({q} = '' OR p.full_name ILIKE {pattern} OR p.patient_code ILIKE {pattern} OR p.normalized_phone LIKE {pattern})"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let rows = db::query!(
        r#"SELECT p.id, p.patient_code, p.full_name, p.phone, p.normalized_phone,
            p.email, to_char(p.birth_date, 'YYYY-MM-DD') AS birth_date, p.sex, p.address,
            p.emergency_contact_name, p.emergency_contact_phone, p.notes, p.alerts,
            p.allergies::text AS allergies, p.medications::text AS medications,
            p.medical_history::text AS medical_history,
            COALESCE(b.balance_egp, 0)::text AS balance,
            to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            to_char(p.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM patients p LEFT JOIN patient_balances b ON b.patient_id = p.id
         WHERE p.is_archived = false
           AND ({q} = '' OR p.full_name ILIKE {pattern} OR p.patient_code ILIKE {pattern} OR p.normalized_phone LIKE {pattern})
         ORDER BY p.id DESC LIMIT {limit} OFFSET {offset}"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows.iter().map(patient_json).collect();

    Ok(Json(json!({
        "data": data,
        "meta": { "total": total, "page": page, "per_page": limit },
    })))
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let patient = load_patient(id).await?.or_abort(404)?;
    Ok(Json(json!({ "patient": patient })))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewPatient>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let has_medical = input.allergies.is_some()
        || input.medications.is_some()
        || input.medical_history.is_some()
        || input.alerts.is_some();
    if has_medical && !user.is_owner() {
        laravel::abort!(403, "Only the owner doctor can edit medical history and allergies.");
    }

    let full_name = input.full_name.trim().to_string();
    let phone = input.phone.trim().to_string();
    let normalized_phone = normalize_phone(&phone);
    let email = input.email.clone().map(|value| value.trim().to_lowercase());
    let birth_date = clean_filter(input.birth_date.clone());
    let sex = clean_filter(input.sex.clone());
    let address = clean_filter(input.address.clone());
    let emergency_contact_name = clean_filter(input.emergency_contact_name.clone());
    let emergency_contact_phone = clean_filter(input.emergency_contact_phone.clone());
    let notes = clean_filter(input.notes.clone());
    let alerts = clean_filter(input.alerts.clone());
    let allergies = input
        .allergies
        .clone()
        .map(|items| serde_json::to_string(&items).unwrap_or_else(|_| "[]".to_string()))
        .unwrap_or_else(|| "[]".to_string());
    let medications = input
        .medications
        .clone()
        .map(|items| serde_json::to_string(&items).unwrap_or_else(|_| "[]".to_string()))
        .unwrap_or_else(|| "[]".to_string());
    let medical_history = input
        .medical_history
        .clone()
        .map(|value| value.to_string())
        .unwrap_or_else(|| "{}".to_string());
    let created_by = user.id as i64;

    let patient_id = db::transaction(async |_tx| {
        let code = next_code("patient_code_seq", "PT").await?;
        let patient_id: i64 = db::query!(
            "INSERT INTO patients
                (patient_code, full_name, phone, normalized_phone, email, birth_date, sex, address,
                 emergency_contact_name, emergency_contact_phone, notes, alerts,
                 allergies, medications, medical_history, created_by, updated_by)
             VALUES ({code}, {full_name}, {phone}, {normalized_phone}, {email}::text, {birth_date}::date, {sex}::text,
                     {address}::text, {emergency_contact_name}::text, {emergency_contact_phone}::text, {notes}::text,
                     {alerts}::text, {allergies}::jsonb, {medications}::jsonb, {medical_history}::jsonb,
                     {created_by}, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(
            &user,
            "patient.created",
            "patient",
            &patient_id.to_string(),
            json!({ "patient_code": code }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "patient.created",
            "patient",
            &patient_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "patient_id": patient_id }),
        )
        .await?;

        Ok(patient_id)
    })
    .await?;

    let patient = load_patient(patient_id).await?.or_abort(404)?;
    Ok(Json(json!({ "patient": patient })))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdatePatient>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let has_medical = input.allergies.is_some()
        || input.medications.is_some()
        || input.medical_history.is_some()
        || input.alerts.is_some();
    if has_medical && !user.is_owner() {
        laravel::abort!(403, "Only the owner doctor can edit medical history and allergies.");
    }

    let full_name = clean_filter(input.full_name.clone());
    let phone = clean_filter(input.phone.clone());
    let normalized_phone = phone.as_ref().map(|value| normalize_phone(value));
    let email = input.email.clone().map(|value| value.trim().to_lowercase());
    let birth_date = clean_filter(input.birth_date.clone());
    let sex = clean_filter(input.sex.clone());
    let address = clean_filter(input.address.clone());
    let emergency_contact_name = clean_filter(input.emergency_contact_name.clone());
    let emergency_contact_phone = clean_filter(input.emergency_contact_phone.clone());
    let notes = clean_filter(input.notes.clone());
    let alerts = clean_filter(input.alerts.clone());
    let allergies = input
        .allergies
        .clone()
        .map(|items| serde_json::to_string(&items).unwrap_or_else(|_| "[]".to_string()));
    let medications = input
        .medications
        .clone()
        .map(|items| serde_json::to_string(&items).unwrap_or_else(|_| "[]".to_string()));
    let medical_history = input.medical_history.clone().map(|value| value.to_string());
    let updated_by = user.id as i64;

    let changed = db::query!(
        "UPDATE patients SET
            full_name = COALESCE({full_name}::text, full_name),
            phone = COALESCE({phone}::text, phone),
            normalized_phone = COALESCE({normalized_phone}::text, normalized_phone),
            email = COALESCE({email}::text, email),
            birth_date = COALESCE({birth_date}::date, birth_date),
            sex = COALESCE({sex}::text, sex),
            address = COALESCE({address}::text, address),
            emergency_contact_name = COALESCE({emergency_contact_name}::text, emergency_contact_name),
            emergency_contact_phone = COALESCE({emergency_contact_phone}::text, emergency_contact_phone),
            notes = COALESCE({notes}::text, notes),
            alerts = COALESCE({alerts}::text, alerts),
            allergies = COALESCE({allergies}::jsonb, allergies),
            medications = COALESCE({medications}::jsonb, medications),
            medical_history = COALESCE({medical_history}::jsonb, medical_history),
            updated_by = {updated_by}, updated_at = now()
         WHERE id = {id} AND is_archived = false"
    )
    .update()
    .await?;
    if changed == 0 {
        laravel::abort!(404, "Patient not found.");
    }

    let patient = load_patient(id).await?.or_abort(404)?;
    audit(&user, "patient.updated", "patient", &id.to_string(), json!({ "fields": patient })).await?;
    let channel = format!("clinic.patient.{id}");
    notify(
        "patient.updated",
        "patient",
        &id.to_string(),
        1,
        &["clinic.dashboard", "clinic.reception", channel.as_str()],
        json!({ "patient_id": id }),
    )
    .await?;

    Ok(Json(json!({ "patient": patient })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewCharge {
    #[validate(required)]
    pub charge_type: String,
    #[validate(required, max_length(500))]
    pub description: String,
    #[validate(required)]
    pub amount: String,
    pub visit_id: Option<i64>,
    pub appointment_id: Option<i64>,
    pub treatment_plan_id: Option<i64>,
    pub plan_item_id: Option<i64>,
}

/// Consultation and treatment charges are recorded by the owner doctor.
/// Receptionists never post charges.
pub async fn store_charge(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<NewCharge>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    if !["consultation", "treatment", "other"].contains(&input.charge_type.as_str()) {
        laravel::abort!(422, "charge_type must be consultation, treatment, or other.");
    }
    let amount = money(&input.amount, "amount")?;
    let zero: laravel::numeric::Decimal = "0".parse().map_err(|_| laravel::abort(500))?;
    if amount <= zero {
        laravel::abort!(422, "amount must be greater than zero.");
    }
    let description = input.description.trim().to_string();
    let charge_type = input.charge_type.clone();
    let visit_id = input.visit_id;
    let appointment_id = input.appointment_id;
    let treatment_plan_id = input.treatment_plan_id;
    let plan_item_id = input.plan_item_id;
    let created_by = user.id as i64;

    let charge_id = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310002)").statement().await?;
        let exists: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if exists == 0 {
            laravel::abort!(404, "Patient not found.");
        }

        let code = next_code("charge_code_seq", "CH").await?;
        let charge_id: i64 = db::query!(
            "INSERT INTO patient_charges
                (charge_code, patient_id, visit_id, appointment_id, treatment_plan_id, plan_item_id,
                 charge_type, description, amount, created_by)
             VALUES ({code}, {patient_id}, {visit_id}, {appointment_id}, {treatment_plan_id}, {plan_item_id},
                     {charge_type}, {description}, {amount}, {created_by})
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

        audit(
            &user,
            "charge.created",
            "patient_charge",
            &charge_id.to_string(),
            json!({ "patient_id": patient_id, "amount": amount.to_string(), "charge_type": charge_type }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "charge.recorded",
            "patient_charge",
            &charge_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", "clinic.financial.owner", channel.as_str()],
            json!({ "patient_id": patient_id, "charge_id": charge_id, "charge_type": charge_type }),
        )
        .await?;

        Ok(charge_id)
    })
    .await?;

    Ok(Json(json!({
        "charge": {
            "id": charge_id,
            "patient_id": patient_id,
            "charge_type": charge_type,
            "description": description,
            "amount": amount.to_string(),
        }
    })))
}

pub async fn ledger(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let balance: Option<String> = db::query!(
        "SELECT balance_egp::text AS balance FROM patient_balances WHERE patient_id = {patient_id}"
    )
    .scalar::<String>()
    .await?;
    let balance = balance.ok_or_else(|| laravel::abort(404))?;

    let totals = db::query!(
        "SELECT
            COALESCE(SUM(debit) FILTER (WHERE entry_type IN ('charge', 'adjustment')), 0)::text AS charged,
            COALESCE(SUM(credit) FILTER (WHERE entry_type = 'payment'), 0)::text AS paid,
            COALESCE(SUM(debit) FILTER (WHERE entry_type = 'refund'), 0)::text AS refunded
         FROM patient_ledger_entries WHERE patient_id = {patient_id}"
    )
    .select_one()
    .await?
    .or_abort(404)?;

    let rows = db::query!(
        "SELECT id, entry_type, source_table, source_id, debit::text AS debit, credit::text AS credit,
                description,
                to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created_at
         FROM patient_ledger_entries
         WHERE patient_id = {patient_id}
         ORDER BY id DESC LIMIT 500"
    )
    .select()
    .await?;

    let entries: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "entry_type": text(row, "entry_type"),
                "source_table": text(row, "source_table"),
                "source_id": int(row, "source_id"),
                "debit": text(row, "debit"),
                "credit": text(row, "credit"),
                "description": text(row, "description"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({
        "patient_id": patient_id,
        "summary": {
            "charged": text(&totals, "charged"),
            "paid": text(&totals, "paid"),
            "refunded": text(&totals, "refunded"),
            "balance": balance,
        },
        "entries": entries,
    })))
}

// Silence unused import warnings when feature checks run in CI.
#[allow(dead_code)]
fn _unused(row: &db::Row) -> bool {
    flag(row, "is_active")
}
