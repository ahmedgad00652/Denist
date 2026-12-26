use laravel::db;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::http::UploadedFile;
use laravel::storage::{self, FileResponse};
use sha2::{Digest, Sha256};
use serde_json::{Value, json};

use crate::events::ClinicNotification;
use crate::http::handlers::common::{
    audit, clean_filter, int, money, next_code, notify, opt_text, require_owner, require_staff, text,
};
use crate::models::User;

fn parse_dec(raw: &str) -> laravel::Result<Decimal> {
    raw.trim()
        .parse()
        .map_err(|_| laravel::abort_with(422, "Expected a decimal number.".to_string()))
}

fn zero() -> laravel::Result<Decimal> {
    "0".parse().map_err(|_| laravel::abort(500))
}

/// Strict YYYY-MM-DD check before PostgreSQL ever sees the value.
fn clean_date(value: Option<String>, field: &str) -> laravel::Result<Option<String>> {
    let Some(raw) = clean_filter(value) else { return Ok(None); };
    let bytes = raw.as_bytes();
    let shape_ok = bytes.len() == 10
        && bytes.iter().enumerate().all(|(i, b)| {
            if i == 4 || i == 7 { *b == b'-' } else { b.is_ascii_digit() }
        });
    if !shape_ok {
        return Err(laravel::abort_with(422, format!("{field} must use YYYY-MM-DD.")));
    }
    Ok(Some(raw))
}

/// Accepts ISO-like timestamps (`2026-12-20T10:30`, with optional seconds and zone).
fn clean_timestamp(value: Option<String>, field: &str) -> laravel::Result<Option<String>> {
    let Some(raw) = clean_filter(value) else { return Ok(None); };
    let allowed = raw.len() >= 16
        && raw.chars().all(|c| c.is_ascii_digit() || matches!(c, '-' | ':' | 'T' | ' ' | '+' | 'Z' | '.'));
    if !allowed {
        return Err(laravel::abort_with(422, format!("{field} must be an ISO date-time.")));
    }
    Ok(Some(raw))
}

// ===================== Prescriptions =====================

#[laravel::input]
pub struct PrescriptionItemInput {
    #[validate(required, max_length(200))]
    pub medication: String,
    #[validate(required, max_length(120))]
    pub dose: String,
    #[validate(required, max_length(120))]
    pub frequency: String,
    #[validate(required, max_length(120))]
    pub duration: String,
    pub instructions: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewPrescription {
    #[validate(required)]
    pub diagnosis: String,
    pub general_instructions: Option<String>,
    pub issue_date: Option<String>,
    pub visit_id: Option<i64>,
    pub items: Vec<PrescriptionItemInput>,
}

async fn load_prescription(id: i64) -> laravel::Result<Option<Value>> {
    let row = db::query!(
        r#"SELECT pr.id, pr.prescription_code, pr.patient_id,
            COALESCE((SELECT full_name FROM patients WHERE patients.id = pr.patient_id), '') AS patient_name,
            pr.visit_id,
            to_char(pr.issue_date, 'YYYY-MM-DD') AS issue_date, pr.diagnosis, pr.general_instructions, pr.status,
            pr.approved_by, pr.approved_at,
            to_char(pr.approved_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS approved_at_text,
            COALESCE(u.name, 'Unknown') AS created_by_name,
            to_char(pr.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM prescriptions pr LEFT JOIN users u ON u.id = pr.created_by
         WHERE pr.id = {id}"#
    )
    .select_one()
    .await?;
    let Some(row) = row else { return Ok(None); };

    let items = db::query!(
        "SELECT id, medication, dose, frequency, duration, instructions
         FROM prescription_items WHERE prescription_id = {id} ORDER BY id"
    )
    .select()
    .await?;
    let items_json: Vec<Value> = items
        .iter()
        .map(|item| {
            json!({
                "id": int(item, "id"),
                "medication": text(item, "medication"),
                "dose": text(item, "dose"),
                "frequency": text(item, "frequency"),
                "duration": text(item, "duration"),
                "instructions": opt_text(item, "instructions"),
            })
        })
        .collect();

    Ok(Some(json!({
        "id": int(&row, "id"),
        "prescription_code": text(&row, "prescription_code"),
        "patient_id": int(&row, "patient_id"),
        "patient_name": text(&row, "patient_name"),
        "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
        "issue_date": text(&row, "issue_date"),
        "diagnosis": text(&row, "diagnosis"),
        "general_instructions": opt_text(&row, "general_instructions"),
        "status": text(&row, "status"),
        "approved_by": row.try_get::<Option<i64>>("approved_by").unwrap_or(None),
        "approved_at": opt_text(&row, "approved_at_text"),
        "created_by_name": text(&row, "created_by_name"),
        "created_at": text(&row, "created_at"),
        "items": items_json,
    })))
}

pub async fn prescriptions_index(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let ids = db::query!(
        "SELECT id FROM prescriptions WHERE patient_id = {patient_id} ORDER BY created_at DESC LIMIT 100"
    )
    .select_as::<i64>()
    .await?;
    let mut data = Vec::new();
    for id in ids {
        if let Some(item) = load_prescription(id).await? {
            data.push(item);
        }
    }
    Ok(Json(json!({ "data": data })))
}

/// The owner drafts a prescription with explicit items. Nothing is approved
/// until `prescriptions_approve` runs.
pub async fn prescriptions_store(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<NewPrescription>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if input.items.is_empty() {
        laravel::abort!(422, "A prescription needs at least one medication item.");
    }
    let diagnosis = input.diagnosis.trim().to_string();
    let general_instructions = clean_filter(input.general_instructions.clone());
    let issue_date = clean_date(input.issue_date.clone(), "issue_date")?;
    let visit_id = input.visit_id;
    let created_by = user.id as i64;
    let items: Vec<(String, String, String, String, Option<String>)> = input
        .items
        .iter()
        .map(|item| {
            (
                item.medication.trim().to_string(),
                item.dose.trim().to_string(),
                item.frequency.trim().to_string(),
                item.duration.trim().to_string(),
                clean_filter(item.instructions.clone()),
            )
        })
        .collect();

    let prescription_id = db::transaction(async |_tx| {
        let patient_ok: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if patient_ok == 0 {
            laravel::abort!(404, "Patient not found.");
        }
        let code = next_code("prescription_code_seq", "RX").await?;
        let prescription_id: i64 = db::query!(
            "INSERT INTO prescriptions
                (prescription_code, patient_id, visit_id, issue_date, diagnosis, general_instructions, status, created_by)
             VALUES ({code}, {patient_id}, {visit_id}, COALESCE({issue_date}::date, (now() AT TIME ZONE 'Africa/Cairo')::date),
                     {diagnosis}, {general_instructions}::text, 'draft', {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        for (medication, dose, frequency, duration, instructions) in &items {
            db::query!(
                "INSERT INTO prescription_items (prescription_id, medication, dose, frequency, duration, instructions)
                 VALUES ({prescription_id}, {medication}, {dose}, {frequency}, {duration}, {instructions}::text)"
            )
            .insert()
            .await?;
        }

        audit(&user, "prescription.created", "prescription", &prescription_id.to_string(), json!({ "patient_id": patient_id })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "prescription.created",
            "prescription",
            &prescription_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "prescription_id": prescription_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(prescription_id)
    })
    .await?;

    let prescription = load_prescription(prescription_id).await?.or_abort(404)?;
    Ok(Json(json!({ "prescription": prescription })))
}

/// Only the owner doctor approves a prescription. Draft rows for that doctor.
pub async fn prescriptions_approve(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let approved_by = user.id as i64;

    let patient_id: i64 = db::transaction(async |_tx| {
        let row = db::query!(
            "SELECT patient_id, status FROM prescriptions WHERE id = {id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        if text(&row, "status") != "draft" {
            laravel::abort!(409, "Only a draft prescription can be approved.");
        }
        let patient_id = int(&row, "patient_id");
        db::query!(
            "UPDATE prescriptions SET status = 'approved', approved_by = {approved_by}, approved_at = now(), updated_at = now()
             WHERE id = {id}"
        )
        .update()
        .await?;

        audit(&user, "prescription.approved", "prescription", &id.to_string(), json!({ "patient_id": patient_id })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "prescription.approved",
            "prescription",
            &id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "prescription_id": id, "patient_id": patient_id }),
        )
        .await?;

        Ok(patient_id)
    })
    .await?;

    let _ = patient_id;
    let prescription = load_prescription(id).await?.or_abort(404)?;
    Ok(Json(json!({ "prescription": prescription })))
}

/// Lists every prescription (with patient name) for the web prescriptions screen.
pub async fn prescriptions_all(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let ids = db::query!(
        "SELECT id FROM prescriptions ORDER BY created_at DESC, id DESC LIMIT 500"
    )
    .select_as::<i64>()
    .await?;
    let mut data = Vec::new();
    for id in ids {
        if let Some(item) = load_prescription(id).await? {
            data.push(item);
        }
    }
    Ok(Json(json!({ "data": data })))
}

// ===================== Documents (private metadata) =====================

/// Lists every registered document (with patient name) for the web files screens.
pub async fn documents_all(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        r#"SELECT d.id, d.patient_id, p.full_name AS patient_name, d.visit_id, d.document_type, d.title, d.notes,
            d.original_name, d.private_storage_key, d.mime_type, d.size_bytes, d.sha256,
            COALESCE(u.name, 'Unknown') AS uploaded_by_name,
            to_char(d.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM patient_documents d JOIN patients p ON p.id = d.patient_id
         LEFT JOIN users u ON u.id = d.uploaded_by
         ORDER BY d.created_at DESC LIMIT 1000"#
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
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "document_type": text(row, "document_type"),
                "title": text(row, "title"),
                "notes": opt_text(row, "notes"),
                "original_name": text(row, "original_name"),
                "mime_type": text(row, "mime_type"),
                "size_bytes": int(row, "size_bytes"),
                "sha256": text(row, "sha256"),
                "uploaded_by_name": text(row, "uploaded_by_name"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();
    Ok(Json(json!({ "data": data })))
}

/// Removes a document registration. The binary file stays in private storage
/// for the backup rotation; the metadata row is removed with an audit record.
pub async fn documents_destroy(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let row = db::query!(
        "SELECT patient_id FROM patient_documents WHERE id = {id}"
    )
    .select_one()
    .await?
    .or_abort(404)?;
    let patient_id = int(&row, "patient_id");
    db::query!("DELETE FROM patient_documents WHERE id = {id}")
        .delete()
        .await?;
    audit(
        &user,
        "document.removed",
        "patient_document",
        &id.to_string(),
        json!({ "patient_id": patient_id }),
    )
    .await?;
    Ok(Json(json!({ "ok": true })))
}

#[laravel::query]
pub struct DocumentFilters {
    pub visit_id: Option<i64>,
}

pub async fn documents_index(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Query(filters): Query<DocumentFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let visit_id = filters.visit_id;
    let rows = db::query!(
        r#"SELECT d.id, d.patient_id, d.visit_id, d.document_type, d.title, d.notes, d.original_name,
            d.private_storage_key, d.mime_type, d.size_bytes, d.sha256, COALESCE(u.name, 'Unknown') AS uploaded_by_name,
            to_char(d.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM patient_documents d LEFT JOIN users u ON u.id = d.uploaded_by
         WHERE d.patient_id = {patient_id}
           AND ({visit_id}::bigint IS NULL OR d.visit_id = {visit_id})
         ORDER BY d.created_at DESC LIMIT 300"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "patient_id": int(row, "patient_id"),
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "document_type": text(row, "document_type"),
                "title": text(row, "title"),
                "notes": opt_text(row, "notes"),
                "original_name": text(row, "original_name"),
                "private_storage_key": text(row, "private_storage_key"),
                "mime_type": text(row, "mime_type"),
                "size_bytes": int(row, "size_bytes"),
                "sha256": text(row, "sha256"),
                "uploaded_by_name": text(row, "uploaded_by_name"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn documents_download(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<FileResponse> {
    require_staff(&user)?;
    let row = db::query!(
        "SELECT private_storage_key, original_name FROM patient_documents WHERE id = {id}"
    )
    .select_one()
    .await?
    .or_abort(404)?;
    Ok(storage::download(&text(&row, "private_storage_key"))?.name(text(&row, "original_name")))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewDocument {
    #[validate(required, max_length(80))]
    pub document_type: String,
    #[validate(required, max_length(200))]
    pub title: String,
    #[validate(required, file, max_kilobytes(15360))]
    pub file: UploadedFile,
    pub notes: Option<String>,
    pub visit_id: Option<i64>,
}

/// Stores the binary on the clinic server's private local disk and registers its metadata.
pub async fn documents_store(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<NewDocument>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let document_type = input.document_type.trim().to_string();
    let title = input.title.trim().to_string();
    let original_name = input.file.client_name().to_string();
    let mime_type = input.file.content_type().unwrap_or("application/octet-stream").to_string();
    let size_bytes = i64::try_from(input.file.size()).map_err(|_| laravel::abort(422))?;
    let bytes = input.file.bytes().await?;
    let sha256 = format!("{:x}", Sha256::digest(&bytes));
    let notes = clean_filter(input.notes.clone());
    let visit_id = input.visit_id;
    let uploaded_by = user.id as i64;
    let storage_key = input.file.store(format!("patients/{patient_id}")).await?;

    let document_id = db::transaction(async |_tx| {
        let patient_ok: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if patient_ok == 0 {
            laravel::abort!(404, "Patient not found.");
        }
        let document_id: i64 = db::query!(
            "INSERT INTO patient_documents
                (patient_id, visit_id, document_type, title, notes, original_name, private_storage_key, mime_type, size_bytes, sha256, uploaded_by)
             VALUES ({patient_id}, {visit_id}, {document_type}, {title}, {notes}::text, {original_name}, {storage_key}, {mime_type}, {size_bytes}, {sha256}, {uploaded_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(&user, "document.registered", "patient_document", &document_id.to_string(), json!({ "patient_id": patient_id, "document_type": document_type, "sha256": sha256 })).await?;
        Ok(document_id)
    })
    .await?;

    Ok(Json(json!({
        "id": document_id,
        "patient_id": patient_id,
        "private_storage_key": storage_key,
    })))
}

// ===================== Recall tasks =====================

#[laravel::query]
pub struct RecallFilters {
    pub status: Option<String>,
}

pub async fn recall_index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<RecallFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let status = clean_filter(filters.status);
    let rows = db::query!(
        r#"SELECT r.id, r.patient_id, p.full_name AS patient_name, p.phone AS patient_phone, r.visit_id,
            to_char(r.due_date, 'YYYY-MM-DD') AS due_date, r.reason, r.priority, r.status, r.notes,
            to_char(r.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM recall_tasks r JOIN patients p ON p.id = r.patient_id
         WHERE ({status}::text IS NULL OR r.status = {status})
         ORDER BY r.due_date, r.id LIMIT 500"#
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
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "due_date": text(row, "due_date"),
                "reason": text(row, "reason"),
                "priority": text(row, "priority"),
                "status": text(row, "status"),
                "notes": opt_text(row, "notes"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewRecall {
    #[validate(required)]
    pub patient_id: i64,
    pub visit_id: Option<i64>,
    #[validate(required)]
    pub due_date: String,
    #[validate(required, max_length(300))]
    pub reason: String,
    pub priority: Option<String>,
    pub notes: Option<String>,
}

pub async fn recall_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewRecall>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let patient_id = input.patient_id;
    let visit_id = input.visit_id;
    let due_date = clean_date(Some(input.due_date.clone()), "due_date")?.unwrap_or_default();
    let reason = input.reason.trim().to_string();
    let priority = input.priority.clone().unwrap_or_else(|| "Routine".to_string());
    if !["Routine", "Urgent", "High"].contains(&priority.as_str()) {
        laravel::abort!(422, "priority must be Routine, Urgent, or High.");
    }
    let notes = clean_filter(input.notes.clone());
    let created_by = user.id as i64;

    let recall_id = db::transaction(async |_tx| {
        let patient_ok: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if patient_ok == 0 {
            laravel::abort!(404, "Patient not found.");
        }
        let recall_id: i64 = db::query!(
            "INSERT INTO recall_tasks (patient_id, visit_id, due_date, reason, priority, status, notes, created_by)
             VALUES ({patient_id}, {visit_id}, {due_date}::date, {reason}, {priority}, 'Due', {notes}::text, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(&user, "recall.created", "recall_task", &recall_id.to_string(), json!({ "patient_id": patient_id, "due_date": due_date })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "recall.created",
            "recall_task",
            &recall_id.to_string(),
            1,
            &["clinic.reception", "clinic.dashboard", "clinic.waiting-list", channel.as_str()],
            json!({ "recall_id": recall_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(recall_id)
    })
    .await?;

    Ok(Json(json!({ "id": recall_id, "status": "Due" })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateRecall {
    #[validate(required)]
    pub status: String,
    pub notes: Option<String>,
}

pub async fn recall_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateRecall>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    if !["Due", "Contacted", "Scheduled", "Completed", "Cancelled"].contains(&input.status.as_str()) {
        laravel::abort!(422, "Unknown recall status.");
    }
    let status = input.status.clone();
    let notes = clean_filter(input.notes.clone());
    let row = db::query!(
        "UPDATE recall_tasks SET status = {status}, notes = COALESCE({notes}::text, notes), updated_at = now()
         WHERE id = {id} RETURNING patient_id"
    )
    .select_one()
    .await?
    .or_abort(404)?;
    let patient_id = int(&row, "patient_id");

    audit(&user, "recall.updated", "recall_task", &id.to_string(), json!({ "status": status, "patient_id": patient_id })).await?;
    notify(
        "recall.updated",
        "recall_task",
        &id.to_string(),
        1,
        &["clinic.reception", "clinic.dashboard", "clinic.waiting-list"],
        json!({ "recall_id": id, "patient_id": patient_id, "status": status }),
    )
    .await?;

    Ok(Json(json!({ "id": id, "status": status })))
}

// ===================== Contact logs =====================

#[laravel::query]
pub struct ContactFilters {
    pub patient_id: Option<i64>,
}

pub async fn contact_logs_index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ContactFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let patient_id = filters.patient_id;
    let rows = db::query!(
        r#"SELECT c.id, c.patient_id, c.appointment_id, c.absence_case_id, c.follow_up_request_id, c.channel,
            c.outcome, c.notes, COALESCE(u.name, 'Unknown') AS recorded_by_name,
            to_char(c.attempt_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS attempt_at
         FROM contact_logs c LEFT JOIN users u ON u.id = c.recorded_by
         WHERE ({patient_id}::bigint IS NULL OR c.patient_id = {patient_id})
         ORDER BY c.attempt_at DESC LIMIT 300"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "patient_id": int(row, "patient_id"),
                "appointment_id": row.try_get::<Option<i64>>("appointment_id").unwrap_or(None),
                "absence_case_id": row.try_get::<Option<i64>>("absence_case_id").unwrap_or(None),
                "follow_up_request_id": row.try_get::<Option<i64>>("follow_up_request_id").unwrap_or(None),
                "channel": text(row, "channel"),
                "outcome": text(row, "outcome"),
                "notes": opt_text(row, "notes"),
                "recorded_by_name": text(row, "recorded_by_name"),
                "attempt_at": text(row, "attempt_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewContactLog {
    #[validate(required)]
    pub patient_id: i64,
    #[validate(required)]
    pub channel: String,
    #[validate(required)]
    pub outcome: String,
    pub notes: Option<String>,
    pub appointment_id: Option<i64>,
    pub absence_case_id: Option<i64>,
    pub follow_up_request_id: Option<i64>,
}

/// Every patient contact attempt is recorded. Failure outcomes never mark an
/// appointment as rebooked; only reception books a real appointment.
pub async fn contact_logs_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewContactLog>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    if !["phone", "whatsapp", "sms", "in_person", "other"].contains(&input.channel.as_str()) {
        laravel::abort!(422, "Unknown contact channel.");
    }
    if !["reached", "no_answer", "busy", "wrong_number", "message_left", "scheduled", "declined"]
        .contains(&input.outcome.as_str())
    {
        laravel::abort!(422, "Unknown contact outcome.");
    }
    let patient_id = input.patient_id;
    let channel = input.channel.clone();
    let outcome = input.outcome.clone();
    let notes = clean_filter(input.notes.clone());
    let appointment_id = input.appointment_id;
    let absence_case_id = input.absence_case_id;
    let follow_up_request_id = input.follow_up_request_id;
    let recorded_by = user.id as i64;

    let log_id = db::transaction(async |_tx| {
        let patient_ok: Option<i64> = db::query!(
            "SELECT id FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?;
        if patient_ok.is_none() {
            laravel::abort!(404, "Patient not found.");
        }

        let log_id: i64 = db::query!(
            "INSERT INTO contact_logs
                (patient_id, appointment_id, absence_case_id, follow_up_request_id, channel, outcome, notes, recorded_by)
             VALUES ({patient_id}, {appointment_id}, {absence_case_id}, {follow_up_request_id}, {channel}, {outcome}, {notes}::text, {recorded_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        if let Some(case_id) = absence_case_id {
            db::query!(
                "UPDATE absence_cases SET attempts = attempts + 1, last_attempt_at = now(), notified_at = COALESCE(notified_at, now()), updated_at = now()
                 WHERE id = {case_id}"
            )
            .update()
            .await?;
        }

        audit(&user, "contact.recorded", "contact_log", &log_id.to_string(), json!({ "patient_id": patient_id, "channel": channel, "outcome": outcome })).await?;
        let patient_channel = format!("clinic.patient.{patient_id}");
        notify(
            "contact.recorded",
            "contact_log",
            &log_id.to_string(),
            1,
            &["clinic.reception", "clinic.dashboard", patient_channel.as_str()],
            json!({ "contact_log_id": log_id, "patient_id": patient_id, "outcome": outcome }),
        )
        .await?;

        Ok(log_id)
    })
    .await?;

    Ok(Json(json!({ "id": log_id })))
}

// ===================== Lab cases =====================

#[laravel::query]
pub struct LabFilters {
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewLabCase {
    #[validate(required)]
    pub patient_id: i64,
    pub visit_id: Option<i64>,
    #[validate(required, max_length(200))]
    pub restoration: String,
    #[validate(required, max_length(60))]
    pub tooth: String,
    pub material: Option<String>,
    pub shade: Option<String>,
    #[validate(required, max_length(200))]
    pub lab_name: String,
    pub sent_date: Option<String>,
    pub due_date: Option<String>,
    pub cost: Option<String>,
    pub notes: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateLabCase {
    #[validate(required)]
    pub status: String,
    pub received_date: Option<String>,
    pub due_date: Option<String>,
    pub cost: Option<String>,
    pub notes: Option<String>,
}

pub async fn lab_index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<LabFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let status = clean_filter(filters.status);
    let rows = db::query!(
        r#"SELECT l.id, l.case_code, l.patient_id, p.full_name AS patient_name, l.visit_id, l.restoration, l.tooth,
            l.material, l.shade, l.lab_name, to_char(l.sent_date, 'YYYY-MM-DD') AS sent_date,
            to_char(l.due_date, 'YYYY-MM-DD') AS due_date, to_char(l.received_date, 'YYYY-MM-DD') AS received_date,
            l.status, l.cost::text AS cost, l.notes,
            to_char(l.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM lab_cases l JOIN patients p ON p.id = l.patient_id
         WHERE ({status}::text IS NULL OR l.status = {status})
         ORDER BY l.due_date NULLS LAST, l.id DESC LIMIT 500"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "case_code": text(row, "case_code"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "restoration": text(row, "restoration"),
                "tooth": text(row, "tooth"),
                "material": opt_text(row, "material"),
                "shade": opt_text(row, "shade"),
                "lab_name": text(row, "lab_name"),
                "sent_date": opt_text(row, "sent_date"),
                "due_date": opt_text(row, "due_date"),
                "received_date": opt_text(row, "received_date"),
                "status": text(row, "status"),
                "cost": text(row, "cost"),
                "notes": opt_text(row, "notes"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn lab_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewLabCase>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let patient_id = input.patient_id;
    let visit_id = input.visit_id;
    let restoration = input.restoration.trim().to_string();
    let tooth = input.tooth.trim().to_string();
    let material = clean_filter(input.material.clone());
    let shade = clean_filter(input.shade.clone());
    let lab_name = input.lab_name.trim().to_string();
    let sent_date = clean_date(input.sent_date.clone(), "sent_date")?;
    let due_date = clean_date(input.due_date.clone(), "due_date")?;
    let cost = money(input.cost.as_deref().unwrap_or("0"), "cost")?;
    let notes = clean_filter(input.notes.clone());
    let created_by = user.id as i64;

    let (case_id, case_code) = db::transaction(async |_tx| {
        let patient_ok: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM patients WHERE id = {patient_id} AND is_archived = false"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if patient_ok == 0 {
            laravel::abort!(404, "Patient not found.");
        }
        let case_code = next_code("lab_case_code_seq", "LAB").await?;
        let case_id: i64 = db::query!(
            "INSERT INTO lab_cases
                (case_code, patient_id, visit_id, restoration, tooth, material, shade, lab_name,
                 sent_date, due_date, status, cost, notes, created_by)
             VALUES ({case_code}, {patient_id}, {visit_id}, {restoration}, {tooth}, {material}::text, {shade}::text, {lab_name},
                     {sent_date}::date, {due_date}::date, 'planned', {cost}, {notes}::text, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(&user, "lab_case.created", "lab_case", &case_id.to_string(), json!({ "patient_id": patient_id, "lab_name": lab_name })).await?;
        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "lab-case.created",
            "lab_case",
            &case_id.to_string(),
            1,
            &["clinic.dashboard", "clinic.reception", channel.as_str()],
            json!({ "lab_case_id": case_id, "patient_id": patient_id }),
        )
        .await?;

        Ok((case_id, case_code))
    })
    .await?;

    Ok(Json(json!({ "id": case_id, "case_code": case_code })))
}

pub async fn lab_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateLabCase>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if !["planned", "sent", "in_lab", "received", "fitted", "remake", "cancelled"].contains(&input.status.as_str()) {
        laravel::abort!(422, "Unknown lab-case status.");
    }
    let status = input.status.clone();
    let received_date = clean_date(input.received_date.clone(), "received_date")?;
    let due_date = clean_date(input.due_date.clone(), "due_date")?;
    let cost = match clean_filter(input.cost.clone()) {
        Some(value) => Some(money(&value, "cost")?),
        None => None,
    };
    let notes = clean_filter(input.notes.clone());

    let row = db::query!(
        "UPDATE lab_cases SET
            status = {status},
            received_date = COALESCE({received_date}::date, received_date),
            due_date = COALESCE({due_date}::date, due_date),
            cost = COALESCE({cost}::numeric, cost),
            notes = COALESCE({notes}::text, notes),
            updated_at = now()
         WHERE id = {id} RETURNING patient_id"
    )
    .select_one()
    .await?
    .or_abort(404)?;
    let patient_id = int(&row, "patient_id");

    audit(&user, "lab_case.updated", "lab_case", &id.to_string(), json!({ "status": status, "patient_id": patient_id })).await?;
    let channel = format!("clinic.patient.{patient_id}");
    notify(
        "lab-case.updated",
        "lab_case",
        &id.to_string(),
        1,
        &["clinic.dashboard", "clinic.reception", channel.as_str()],
        json!({ "lab_case_id": id, "patient_id": patient_id, "status": status }),
    )
    .await?;

    Ok(Json(json!({ "id": id, "status": status })))
}

// ===================== Inventory =====================

#[laravel::input]
#[validate(authenticated)]
pub struct NewInventoryItem {
    #[validate(required, max_length(80))]
    pub sku: String,
    #[validate(required, max_length(200))]
    pub name: String,
    #[validate(required, max_length(80))]
    pub category: String,
    pub unit: Option<String>,
    pub reorder_level: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewInventoryLot {
    #[validate(required)]
    pub item_id: i64,
    pub lot_number: Option<String>,
    pub supplier: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity_on_hand: Option<String>,
    pub unit_cost: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewMovement {
    #[validate(required)]
    pub movement_type: String,
    #[validate(required)]
    pub quantity: String,
    pub reason: Option<String>,
    pub patient_id: Option<i64>,
    pub visit_id: Option<i64>,
}

pub async fn inventory_index(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        "SELECT i.id, i.sku, i.name, i.category, i.unit, i.reorder_level::text AS reorder_level, i.is_active,
                COALESCE((SELECT SUM(l.quantity_on_hand) FROM inventory_lots l WHERE l.item_id = i.id), 0)::text AS on_hand
         FROM inventory_items i ORDER BY i.name LIMIT 500"
    )
    .select()
    .await?;
    let mut data = Vec::with_capacity(rows.len());
    for row in &rows {
        let item_id = int(row, "id");
        let on_hand = text(row, "on_hand");
        let reorder = text(row, "reorder_level");
        let low: bool = on_hand
            .parse::<Decimal>()
            .ok()
            .zip(reorder.parse::<Decimal>().ok())
            .map(|(a, b)| a <= b)
            .unwrap_or(false);
        let lots = db::query!(
            "SELECT id, lot_number, supplier, to_char(expiry_date, 'YYYY-MM-DD') AS expiry_date,
                    quantity_on_hand::text AS quantity_on_hand, unit_cost::text AS unit_cost
             FROM inventory_lots WHERE item_id = {item_id} ORDER BY expiry_date NULLS LAST, id"
        )
        .select()
        .await?;
        let lots_json: Vec<Value> = lots
            .iter()
            .map(|lot| {
                json!({
                    "id": int(lot, "id"),
                    "lot_number": opt_text(lot, "lot_number"),
                    "supplier": opt_text(lot, "supplier"),
                    "expiry_date": opt_text(lot, "expiry_date"),
                    "quantity_on_hand": text(lot, "quantity_on_hand"),
                    "unit_cost": text(lot, "unit_cost"),
                })
            })
            .collect();
        data.push(json!({
            "id": item_id,
            "sku": text(row, "sku"),
            "name": text(row, "name"),
            "category": text(row, "category"),
            "unit": text(row, "unit"),
            "reorder_level": reorder,
            "is_active": row.try_get::<bool>("is_active").unwrap_or(true),
            "on_hand": on_hand,
            "low_stock": low,
            "lots": lots_json,
        }));
    }

    Ok(Json(json!({ "data": data })))
}

pub async fn inventory_store_item(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewInventoryItem>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let sku = input.sku.trim().to_string();
    let name = input.name.trim().to_string();
    let category = input.category.trim().to_string();
    let unit = clean_filter(input.unit.clone()).unwrap_or_else(|| "pcs".to_string());
    let reorder_level = money(input.reorder_level.as_deref().unwrap_or("0"), "reorder_level")?;

    let item_id = db::transaction(async |_tx| {
        let item_id: i64 = db::query!(
            "INSERT INTO inventory_items (sku, name, category, unit, reorder_level)
             VALUES ({sku}, {name}, {category}, {unit}, {reorder_level})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;
        audit(&user, "inventory_item.created", "inventory_item", &item_id.to_string(), json!({ "sku": sku })).await?;
        Ok(item_id)
    })
    .await?;

    Ok(Json(json!({ "id": item_id, "sku": sku })))
}

pub async fn inventory_store_lot(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewInventoryLot>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let item_id = input.item_id;
    let lot_number = clean_filter(input.lot_number.clone());
    let supplier = clean_filter(input.supplier.clone());
    let expiry_date = clean_date(input.expiry_date.clone(), "expiry_date")?;
    let quantity_on_hand = money(input.quantity_on_hand.as_deref().unwrap_or("0"), "quantity_on_hand")?;
    let unit_cost = money(input.unit_cost.as_deref().unwrap_or("0"), "unit_cost")?;
    let created_by = user.id as i64;

    let lot_id = db::transaction(async |_tx| {
        let item_ok: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM inventory_items WHERE id = {item_id}"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if item_ok == 0 {
            laravel::abort!(404, "Inventory item not found.");
        }
        let lot_id: i64 = db::query!(
            "INSERT INTO inventory_lots (item_id, lot_number, supplier, expiry_date, quantity_on_hand, unit_cost)
             VALUES ({item_id}, {lot_number}::text, {supplier}::text, {expiry_date}::date, {quantity_on_hand}, {unit_cost})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        let reason = "opening stock".to_string();
        db::query!(
            "INSERT INTO inventory_movements (lot_id, movement_type, quantity, reason, created_by)
             VALUES ({lot_id}, 'opening', {quantity_on_hand}, {reason}, {created_by})"
        )
        .insert()
        .await?;

        audit(&user, "inventory_lot.created", "inventory_lot", &lot_id.to_string(), json!({ "item_id": item_id, "quantity_on_hand": quantity_on_hand.to_string() })).await?;
        Ok(lot_id)
    })
    .await?;

    Ok(Json(json!({ "id": lot_id, "item_id": item_id, "quantity_on_hand": quantity_on_hand.to_string() })))
}

/// Stock movements adjust a lot atomically and never allow negative stock.
/// Outgoing types store a negative signed quantity in the movement history.
pub async fn inventory_movement(
    Authenticated(user): Authenticated<User>,
    Params(lot_id): Params<i64>,
    Valid(input): Valid<NewMovement>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let movement_type = input.movement_type.clone();
    let signed: Decimal = match movement_type.as_str() {
        "usage" | "expired" | "waste" | "return_to_supplier" => {
            let value = money(&input.quantity, "quantity")?;
            -value
        }
        "restock" | "return" => money(&input.quantity, "quantity")?,
        "adjustment" => parse_dec(&input.quantity)?,
        _ => laravel::abort!(422, "movement_type must be usage, restock, adjustment, expired, waste, return, or return_to_supplier."),
    };
    if signed == zero()? {
        laravel::abort!(422, "quantity cannot be zero.");
    }
    let reason = clean_filter(input.reason.clone());
    let patient_id = input.patient_id;
    let visit_id = input.visit_id;
    let created_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310007)").statement().await?;
        let lot = db::query!(
            "SELECT id, item_id, quantity_on_hand::text AS quantity_on_hand FROM inventory_lots WHERE id = {lot_id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        let item_id = int(&lot, "item_id");
        let current: Decimal = text(&lot, "quantity_on_hand").parse().map_err(|_| laravel::abort(500))?;
        let next = &current + &signed;
        if next < zero()? {
            laravel::abort!(422, "Stock cannot go below zero.");
        }

        db::query!(
            "UPDATE inventory_lots SET quantity_on_hand = {next}, updated_at = now() WHERE id = {lot_id}"
        )
        .update()
        .await?;
        db::query!(
            "INSERT INTO inventory_movements (lot_id, movement_type, quantity, reason, patient_id, visit_id, created_by)
             VALUES ({lot_id}, {movement_type}, {signed}, {reason}::text, {patient_id}, {visit_id}, {created_by})"
        )
        .insert()
        .await?;

        audit(&user, "inventory.movement", "inventory_lot", &lot_id.to_string(), json!({ "movement_type": movement_type, "quantity": signed.to_string(), "reason": reason })).await?;

        let item = db::query!(
            "SELECT name, reorder_level::text AS reorder_level FROM inventory_items WHERE id = {item_id}"
        )
        .select_one()
        .await?;
        let mut low = false;
        if let Some(item) = &item {
            let reorder: Decimal = text(item, "reorder_level").parse().unwrap_or_else(|_| "0".parse().unwrap());
            low = next <= reorder;
        }
        let event_name = if low { "inventory.low-stock" } else { "inventory.movement" };
        notify(
            event_name,
            "inventory_lot",
            &lot_id.to_string(),
            1,
            &["clinic.inventory", "clinic.dashboard"],
            json!({ "lot_id": lot_id, "item_id": item_id, "low_stock": low }),
        )
        .await?;

        Ok(json!({ "lot_id": lot_id, "item_id": item_id, "quantity_on_hand": next.to_string(), "low_stock": low }))
    })
    .await?;

    Ok(Json(result))
}

/// Recent stock movements for the inventory register.
pub async fn inventory_movements_index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        r#"SELECT m.id, m.lot_id, l.item_id, i.name AS item_name, m.movement_type, m.quantity::text AS quantity,
            m.reason, to_char(m.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM inventory_movements m
         JOIN inventory_lots l ON l.id = m.lot_id
         JOIN inventory_items i ON i.id = l.item_id
         ORDER BY m.id DESC LIMIT 500"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "lot_id": int(row, "lot_id"),
                "item_id": int(row, "item_id"),
                "item_name": text(row, "item_name"),
                "movement_type": text(row, "movement_type"),
                "quantity": text(row, "quantity"),
                "reason": opt_text(row, "reason"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();
    Ok(Json(json!({ "data": data })))
}

// ===================== Sterilization =====================

#[laravel::input]
#[validate(authenticated)]
pub struct NewCycle {
    #[validate(required, max_length(120))]
    pub machine: String,
    #[validate(required, max_length(120))]
    pub operator_name: String,
    #[validate(required, max_length(500))]
    pub load_description: String,
    pub cycle_started_at: Option<String>,
    pub cycle_ended_at: Option<String>,
    pub temperature_c: Option<String>,
    pub pressure_kpa: Option<String>,
    pub notes: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateCycle {
    pub cycle_ended_at: Option<String>,
    pub temperature_c: Option<String>,
    pub pressure_kpa: Option<String>,
    pub chemical_indicator: Option<String>,
    pub biological_indicator: Option<String>,
    pub result: Option<String>,
    pub notes: Option<String>,
}

fn optional_dec(value: Option<String>, field: &str) -> laravel::Result<Option<Decimal>> {
    match clean_filter(value) {
        Some(raw) => {
            let parsed: Decimal = raw
                .parse()
                .map_err(|_| laravel::abort_with(422, format!("{field} must be a decimal number.")))?;
            Ok(Some(parsed))
        }
        None => Ok(None),
    }
}

pub async fn sterilization_index(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let rows = db::query!(
        r#"SELECT s.id, s.cycle_code, s.machine,
            to_char(s.cycle_started_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS cycle_started_at,
            to_char(s.cycle_ended_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS cycle_ended_at,
            s.temperature_c::text AS temperature_c, s.pressure_kpa::text AS pressure_kpa, s.operator_name,
            s.load_description, s.chemical_indicator, s.biological_indicator, s.result, s.notes,
            s.reviewed_by, s.reviewed_at
         FROM sterilization_cycles s ORDER BY s.cycle_started_at DESC LIMIT 300"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "cycle_code": text(row, "cycle_code"),
                "machine": text(row, "machine"),
                "cycle_started_at": text(row, "cycle_started_at"),
                "cycle_ended_at": opt_text(row, "cycle_ended_at"),
                "temperature_c": opt_text(row, "temperature_c"),
                "pressure_kpa": opt_text(row, "pressure_kpa"),
                "operator_name": text(row, "operator_name"),
                "load_description": text(row, "load_description"),
                "chemical_indicator": text(row, "chemical_indicator"),
                "biological_indicator": text(row, "biological_indicator"),
                "result": text(row, "result"),
                "notes": opt_text(row, "notes"),
                "reviewed_by": row.try_get::<Option<i64>>("reviewed_by").unwrap_or(None),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn sterilization_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewCycle>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let machine = input.machine.trim().to_string();
    let operator_name = input.operator_name.trim().to_string();
    let load_description = input.load_description.trim().to_string();
    let started_at = clean_timestamp(input.cycle_started_at.clone(), "cycle_started_at")?;
    let ended_at = clean_timestamp(input.cycle_ended_at.clone(), "cycle_ended_at")?;
    let temperature_c = optional_dec(input.temperature_c.clone(), "temperature_c")?;
    let pressure_kpa = optional_dec(input.pressure_kpa.clone(), "pressure_kpa")?;
    let notes = clean_filter(input.notes.clone());
    let created_by = user.id as i64;

    let (cycle_id, cycle_code) = db::transaction(async |_tx| {
        let cycle_code = next_code("sterilization_code_seq", "ST").await?;
        let cycle_id: i64 = db::query!(
            "INSERT INTO sterilization_cycles
                (cycle_code, machine, cycle_started_at, cycle_ended_at, temperature_c, pressure_kpa,
                 operator_name, load_description, notes, created_by)
             VALUES ({cycle_code}, {machine}, COALESCE({started_at}::timestamptz, now()), {ended_at}::timestamptz,
                     {temperature_c}::numeric, {pressure_kpa}::numeric, {operator_name}, {load_description}, {notes}::text, {created_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(&user, "sterilization_cycle.created", "sterilization_cycle", &cycle_id.to_string(), json!({ "machine": machine })).await?;
        notify(
            "sterilization-cycle.created",
            "sterilization_cycle",
            &cycle_id.to_string(),
            1,
            &["clinic.inventory", "clinic.dashboard", "clinic.reception"],
            json!({ "cycle_id": cycle_id }),
        )
        .await?;

        Ok((cycle_id, cycle_code))
    })
    .await?;

    Ok(Json(json!({ "id": cycle_id, "cycle_code": cycle_code })))
}

pub async fn sterilization_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateCycle>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let ended_at = clean_timestamp(input.cycle_ended_at.clone(), "cycle_ended_at")?;
    let temperature_c = optional_dec(input.temperature_c.clone(), "temperature_c")?;
    let pressure_kpa = optional_dec(input.pressure_kpa.clone(), "pressure_kpa")?;
    let chemical = clean_filter(input.chemical_indicator.clone());
    if let Some(value) = chemical.as_deref() {
        if !["pending", "pass", "fail"].contains(&value) {
            laravel::abort!(422, "chemical_indicator must be pending, pass, or fail.");
        }
    }
    let biological = clean_filter(input.biological_indicator.clone());
    if let Some(value) = biological.as_deref() {
        if !["not_required", "pending", "pass", "fail"].contains(&value) {
            laravel::abort!(422, "biological_indicator must be not_required, pending, pass, or fail.");
        }
    }
    let result = clean_filter(input.result.clone());
    if let Some(value) = result.as_deref() {
        if !["pending", "pass", "fail"].contains(&value) {
            laravel::abort!(422, "result must be pending, pass, or fail.");
        }
    }
    let notes = clean_filter(input.notes.clone());
    let reviewed_by = user.id as i64;

    let updated = db::query!(
        "UPDATE sterilization_cycles SET
            cycle_ended_at = COALESCE({ended_at}::timestamptz, cycle_ended_at),
            temperature_c = COALESCE({temperature_c}::numeric, temperature_c),
            pressure_kpa = COALESCE({pressure_kpa}::numeric, pressure_kpa),
            chemical_indicator = COALESCE({chemical}::text, chemical_indicator),
            biological_indicator = COALESCE({biological}::text, biological_indicator),
            result = COALESCE({result}::text, result),
            notes = COALESCE({notes}::text, notes),
            reviewed_by = {reviewed_by}, reviewed_at = now(), updated_at = now()
         WHERE id = {id}"
    )
    .update()
    .await?;
    if updated == 0 {
        laravel::abort!(404, "Sterilization cycle not found.");
    }

    audit(&user, "sterilization_cycle.reviewed", "sterilization_cycle", &id.to_string(), json!({ "result": result, "chemical_indicator": chemical, "biological_indicator": biological })).await?;
    notify(
        "sterilization-cycle.updated",
        "sterilization_cycle",
        &id.to_string(),
        1,
        &["clinic.inventory", "clinic.dashboard", "clinic.reception"],
        json!({ "cycle_id": id }),
    )
    .await?;

    Ok(Json(json!({ "id": id, "result": result })))
}

// ===================== Outbox replay =====================

/// Re-broadcasts outbox rows that were never confirmed as published, for
/// example after a Sockudo restart. Clients still reconcile via the API.
pub async fn outbox_replay(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let rows = db::query!(
        r#"SELECT id, event_name, entity_type, entity_id, entity_version, channels::text AS channels, payload::text AS payload
         FROM outbox_events
         WHERE published_at IS NULL AND available_at <= now()
         ORDER BY id LIMIT 100"#
    )
    .select()
    .await?;

    let mut replayed = 0usize;
    for row in &rows {
        let id = int(row, "id");
        let event_name = text(row, "event_name");
        let channels: Vec<String> = serde_json::from_str(&text(row, "channels")).unwrap_or_default();
        let payload: Value = serde_json::from_str(&text(row, "payload")).unwrap_or_else(|_| json!({}));
        if channels.is_empty() {
            continue;
        }
        ClinicNotification {
            event_name,
            channels,
            payload,
            outbox_id: Some(id),
        }
        .dispatch()
        .await?;
        replayed += 1;
    }

    Ok(Json(json!({ "replayed": replayed })))
}
