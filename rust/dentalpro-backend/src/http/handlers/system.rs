use laravel::db;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::common::{
    audit, clean_filter, int, money, next_code, notify, opt_text, require_owner, require_staff, text,
};
use crate::models::User;

/// Public liveness and database readiness probe. Used by Caddy and scripts.
pub async fn health() -> laravel::Result<Json<Value>> {
    let db_ok = db::query!("SELECT 1::bigint AS ok").scalar::<i64>().await.is_ok();
    if !db_ok {
        laravel::abort!(503, "Database unavailable.");
    }
    let now: Option<String> = db::query!(
        "SELECT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS now"
    )
    .scalar::<String>()
    .await?;

    Ok(Json(json!({
        "status": "ok",
        "service": "dentalpro-api",
        "database": "ok",
        "time_utc": now,
    })))
}

#[laravel::query]
pub struct AuditFilters {
    pub action: Option<String>,
    pub resource_type: Option<String>,
    pub from: Option<String>,
    pub to: Option<String>,
}

pub async fn audit_logs(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<AuditFilters>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let action = clean_filter(filters.action);
    let resource_type = clean_filter(filters.resource_type);
    let from = clean_filter(filters.from);
    let to = clean_filter(filters.to);

    let rows = db::query!(
        r#"SELECT a.id, a.actor_id, COALESCE(u.name, 'System') AS actor_name, a.actor_role, a.action,
            a.resource_type, a.resource_id, a.after_data::text AS after_data,
            to_char(a.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id
         WHERE ({action}::text IS NULL OR a.action = {action})
           AND ({resource_type}::text IS NULL OR a.resource_type = {resource_type})
           AND ({from}::text IS NULL OR a.created_at >= {from}::timestamptz)
           AND ({to}::text IS NULL OR a.created_at <= {to}::timestamptz)
         ORDER BY a.id DESC LIMIT 500"#
    )
    .select()
    .await?;

    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            let after = opt_text(row, "after_data")
                .and_then(|raw| serde_json::from_str::<Value>(&raw).ok())
                .unwrap_or(Value::Null);
            json!({
                "id": int(row, "id"),
                "actor_id": row.try_get::<Option<i64>>("actor_id").unwrap_or(None),
                "actor_name": text(row, "actor_name"),
                "actor_role": opt_text(row, "actor_role"),
                "action": text(row, "action"),
                "resource_type": text(row, "resource_type"),
                "resource_id": text(row, "resource_id"),
                "after_data": after,
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewBackup {
    pub kind: Option<String>,
    pub notes: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateBackup {
    #[validate(required)]
    pub status: String,
    pub file_name: Option<String>,
    pub sha256: Option<String>,
    pub size_bytes: Option<i64>,
    pub destination: Option<String>,
    pub error_message: Option<String>,
}

pub async fn load_backup(id: i64) -> laravel::Result<Option<Value>> {
    let row = db::query!(
        r#"SELECT id, backup_code, kind, file_name, sha256, destination, status, size_bytes, error_message,
            includes_files, file_count, files_size_bytes, db_size_bytes,
            drive_file_id, drive_file_name, drive_status, drive_error,
            to_char(restored_verified_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS restored_verified_at,
            to_char(uploaded_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS uploaded_at,
            to_char(verified_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS verified_at,
            to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM backup_runs WHERE id = {id}"#
    )
    .select_one()
    .await?;

    Ok(row.map(|row| {
        json!({
            "id": int(&row, "id"),
            "backup_code": text(&row, "backup_code"),
            "kind": text(&row, "kind"),
            "file_name": opt_text(&row, "file_name"),
            "sha256": opt_text(&row, "sha256"),
            "destination": text(&row, "destination"),
            "status": text(&row, "status"),
            "size_bytes": int(&row, "size_bytes"),
            "error_message": opt_text(&row, "error_message"),
            "includes_files": row.try_get::<bool>("includes_files").unwrap_or(false),
            "file_count": int(&row, "file_count"),
            "files_size_bytes": int(&row, "files_size_bytes"),
            "db_size_bytes": int(&row, "db_size_bytes"),
            "drive_file_id": opt_text(&row, "drive_file_id"),
            "drive_file_name": opt_text(&row, "drive_file_name"),
            "drive_status": text(&row, "drive_status"),
            "drive_error": opt_text(&row, "drive_error"),
            "restored_verified_at": opt_text(&row, "restored_verified_at"),
            "uploaded_at": opt_text(&row, "uploaded_at"),
            "verified_at": opt_text(&row, "verified_at"),
            "created_at": text(&row, "created_at"),
        })
    }))
}

pub async fn backups_index(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let ids = db::query!("SELECT id FROM backup_runs ORDER BY id DESC LIMIT 100")
        .select_as::<i64>()
        .await?;
    let mut data = Vec::new();
    for id in ids {
        if let Some(item) = load_backup(id).await? {
            data.push(item);
        }
    }
    Ok(Json(json!({ "data": data })))
}

/// Queues a backup run. The host backup script performs the dump, encrypts it,
/// writes the local copy, and updates this record; the API never fakes success.
pub async fn backups_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewBackup>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let kind = input.kind.clone().unwrap_or_else(|| "manual".to_string());
    if !["local", "manual", "scheduled", "offsite"].contains(&kind.as_str()) {
        laravel::abort!(422, "Unknown backup kind.");
    }
    let _notes = clean_filter(input.notes.clone());
    let requested_by = user.id as i64;

    let backup_id = db::transaction(async |_tx| {
        let code = next_code("backup_code_seq", "BK").await?;
        let backup_id: i64 = db::query!(
            "INSERT INTO backup_runs (backup_code, kind, status, destination, requested_by)
             VALUES ({code}, {kind}, 'queued', 'local_outbox', {requested_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(&user, "backup.requested", "backup_run", &backup_id.to_string(), json!({ "kind": kind })).await?;
        notify(
            "backup.requested",
            "backup_run",
            &backup_id.to_string(),
            1,
            &["clinic.backups", "clinic.system-health"],
            json!({ "backup_id": backup_id, "kind": kind }),
        )
        .await?;

        Ok(backup_id)
    })
    .await?;

    let backup = load_backup(backup_id).await?.or_abort(404)?;
    Ok(Json(json!({ "backup": backup })))
}

/// Records the real outcome reported by the host backup tool.
pub async fn backups_update(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<UpdateBackup>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if !["queued", "running", "completed", "failed", "verified"].contains(&input.status.as_str()) {
        laravel::abort!(422, "Unknown backup status.");
    }
    let status = input.status.clone();
    let file_name = clean_filter(input.file_name.clone());
    let sha256 = clean_filter(input.sha256.clone());
    let size_bytes = input.size_bytes.unwrap_or(0);
    let destination = clean_filter(input.destination.clone());
    let error_message = clean_filter(input.error_message.clone());

    let updated = db::query!(
        "UPDATE backup_runs SET
            status = {status},
            file_name = COALESCE({file_name}::text, file_name),
            sha256 = COALESCE({sha256}::text, sha256),
            size_bytes = {size_bytes},
            destination = COALESCE({destination}::text, destination),
            error_message = COALESCE({error_message}::text, error_message),
            uploaded_at = CASE WHEN {status} IN ('completed', 'verified') THEN COALESCE(uploaded_at, now()) ELSE uploaded_at END,
            verified_at = CASE WHEN {status} = 'verified' THEN now() ELSE verified_at END,
            updated_at = now()
         WHERE id = {id}"
    )
    .update()
    .await?;
    if updated == 0 {
        laravel::abort!(404, "Backup run not found.");
    }

    audit(&user, "backup.updated", "backup_run", &id.to_string(), json!({ "status": status })).await?;
    notify(
        "backup.updated",
        "backup_run",
        &id.to_string(),
        1,
        &["clinic.backups", "clinic.system-health"],
        json!({ "backup_id": id, "status": status }),
    )
    .await?;

    let backup = load_backup(id).await?.or_abort(404)?;
    Ok(Json(json!({ "backup": backup })))
}

/// Owner-only operational health view: database, outbox backlog, last backups.
pub async fn system_health(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;

    let outbox_pending: i64 = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM outbox_events WHERE published_at IS NULL"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);
    let last_published: Option<String> = db::query!(
        "SELECT to_char(MAX(published_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS t FROM outbox_events"
    )
    .scalar::<String>()
    .await?;

    let last_backup = db::query!(
        r#"SELECT backup_code, kind, status, destination, size_bytes,
            to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM backup_runs ORDER BY id DESC LIMIT 1"#
    )
    .select_one()
    .await?;

    let last_backup_json = match last_backup {
        Some(row) => json!({
            "backup_code": text(&row, "backup_code"),
            "kind": text(&row, "kind"),
            "status": text(&row, "status"),
            "destination": text(&row, "destination"),
            "size_bytes": int(&row, "size_bytes"),
            "created_at": text(&row, "created_at"),
        }),
        None => Value::Null,
    };

    let outbox_errors: i64 = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM outbox_events WHERE published_at IS NULL AND attempts >= 3"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    Ok(Json(json!({
        "database": "ok",
        "outbox_pending": outbox_pending,
        "outbox_errors": outbox_errors,
        "last_outbox_published_at": last_published,
        "last_backup": last_backup_json,
        "realtime_hint": "Realtime uses private channels over the LAN. If the service was down, clients reconcile through the API.",
    })))
}

/// Staff-visible clinic settings (used for receipt and page headers).
pub async fn settings_show(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let row = db::query!(
        "SELECT id, clinic_name, doctor_name, phone, address, timezone, currency,
                consultation_fee::text AS consultation_fee,
                to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS updated_at
         FROM clinic_settings WHERE id = 1"
    )
    .select_one()
    .await?
    .or_abort(404)?;

    Ok(Json(json!({
        "settings": {
            "clinic_name": text(&row, "clinic_name"),
            "doctor_name": text(&row, "doctor_name"),
            "phone": opt_text(&row, "phone"),
            "address": opt_text(&row, "address"),
            "timezone": text(&row, "timezone"),
            "currency": text(&row, "currency"),
            "consultation_fee": text(&row, "consultation_fee"),
            "updated_at": text(&row, "updated_at"),
        }
    })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateSettings {
    pub clinic_name: Option<String>,
    pub doctor_name: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
    pub consultation_fee: Option<String>,
}

pub async fn settings_update(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<UpdateSettings>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let clinic_name = clean_filter(input.clinic_name.clone());
    let doctor_name = clean_filter(input.doctor_name.clone());
    let phone = clean_filter(input.phone.clone());
    let address = clean_filter(input.address.clone());
    let fee = match clean_filter(input.consultation_fee.clone()) {
        Some(value) => Some(money(&value, "consultation_fee")?),
        None => None,
    };

    db::query!(
        "UPDATE clinic_settings SET
            clinic_name = COALESCE({clinic_name}::text, clinic_name),
            doctor_name = COALESCE({doctor_name}::text, doctor_name),
            phone = COALESCE({phone}::text, phone),
            address = COALESCE({address}::text, address),
            consultation_fee = COALESCE({fee}::numeric, consultation_fee),
            updated_at = now()
         WHERE id = 1"
    )
    .update()
    .await?;

    audit(
        &user,
        "settings.updated",
        "clinic_settings",
        "1",
        json!({ "clinic_name": clinic_name, "doctor_name": doctor_name, "consultation_fee": fee.map(|v| v.to_string()) }),
    )
    .await?;
    notify(
        "settings.updated",
        "clinic_settings",
        "1",
        1,
        &["clinic.dashboard", "clinic.reception"],
        json!({ "settings": "clinic" }),
    )
    .await?;

    settings_show(Authenticated(user)).await
}

/// One-call overview for the dashboard. Counts are computed in Cairo local time.
pub async fn dashboard_summary(
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;

    let today: Option<String> = db::query!(
        "SELECT to_char((now() AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS d"
    )
    .scalar::<String>()
    .await?;
    let today = today.unwrap_or_default();

    let count = |sql_value: Option<i64>| sql_value.unwrap_or(0);

    let appointments_today = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM appointments
         WHERE (starts_at AT TIME ZONE 'Africa/Cairo')::date = {today}::date AND status NOT IN ('cancelled', 'rescheduled')"
    )
    .scalar::<i64>()
    .await?;
    let waiting = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM waitlist_entries WHERE status = 'waiting'"
    )
    .scalar::<i64>()
    .await?;
    let pending_follow_ups = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM follow_up_requests WHERE status = 'pending'"
    )
    .scalar::<i64>()
    .await?;
    let absence_cases_open = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM absence_cases WHERE status = 'needs_rebooking'"
    )
    .scalar::<i64>()
    .await?;
    let recalls_due = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM recall_tasks WHERE status IN ('Due', 'Contacted') AND due_date <= {today}::date"
    )
    .scalar::<i64>()
    .await?;
    let today_collected: Option<String> = db::query!(
        "SELECT COALESCE(SUM(amount), 0)::text AS total FROM payments
         WHERE (created_at AT TIME ZONE 'Africa/Cairo')::date = {today}::date"
    )
    .scalar::<String>()
    .await?;
    let today_closed: bool = db::query!(
        "SELECT EXISTS (SELECT 1 FROM daily_closings WHERE closing_date = {today}::date) AS closed"
    )
    .scalar::<bool>()
    .await?
    .unwrap_or(false);
    let low_stock_items: i64 = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM inventory_items i
         WHERE i.is_active = true
           AND COALESCE((SELECT SUM(l.quantity_on_hand) FROM inventory_lots l WHERE l.item_id = i.id), 0) <= i.reorder_level"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);
    let open_visits: i64 = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM clinical_visits WHERE status = 'open'"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    Ok(Json(json!({
        "today": today,
        "appointments_today": count(appointments_today),
        "waiting_list": count(waiting),
        "pending_follow_ups": count(pending_follow_ups),
        "absence_cases_open": count(absence_cases_open),
        "recalls_due": count(recalls_due),
        "today_collected": today_collected.unwrap_or_else(|| "0.00".to_string()),
        "today_closed": today_closed,
        "low_stock_items": low_stock_items,
        "open_visits": open_visits,
    })))
}
