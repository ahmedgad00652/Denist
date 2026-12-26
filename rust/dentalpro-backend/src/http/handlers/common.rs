use laravel::db;
use laravel::event::Event;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::events::ClinicNotification;
use crate::models::User;

/// Any active staff account (owner doctor or receptionist).
pub fn require_staff(user: &User) -> laravel::Result<()> {
    if user.is_staff() {
        Ok(())
    } else {
        Err(laravel::abort(403))
    }
}

/// Only the owner doctor may call the protected action.
pub fn require_owner(user: &User) -> laravel::Result<()> {
    if user.is_owner() {
        Ok(())
    } else {
        Err(laravel::abort(403))
    }
}

pub fn public_user(user: &User) -> Value {
    json!({
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "is_active": user.is_active,
    })
}

pub fn text(row: &db::Row, col: &str) -> String {
    row.try_get(col).unwrap_or_default()
}

pub fn opt_text(row: &db::Row, col: &str) -> Option<String> {
    row.try_get(col).unwrap_or(None)
}

pub fn int(row: &db::Row, col: &str) -> i64 {
    row.try_get(col).unwrap_or(0)
}

pub fn flag(row: &db::Row, col: &str) -> bool {
    row.try_get(col).unwrap_or(false)
}

/// Parses client-supplied money text into an exact Decimal. Floats are never used.
pub fn money(input: &str, field: &str) -> laravel::Result<Decimal> {
    let value: Decimal = input
        .trim()
        .parse()
        .map_err(|_| laravel::abort_with(422, format!("{field} must be a decimal amount.")))?;
    let zero: Decimal = "0".parse().map_err(|_| laravel::abort(500))?;
    if value < zero {
        return Err(laravel::abort_with(
            422,
            format!("{field} cannot be negative."),
        ));
    }
    Ok(value)
}

/// Allocates the next human-readable code from a PostgreSQL sequence.
pub async fn next_code(sequence: &str, prefix: &str) -> laravel::Result<String> {
    let sequence = sequence.to_string();
    let prefix = prefix.to_string();
    let code: Option<String> = db::query!(
        "SELECT {prefix} || '-' || LPAD(nextval({sequence}::regclass)::text, 6, '0') AS code"
    )
    .scalar::<String>()
    .await?;

    Ok(code.unwrap_or_else(|| format!("{prefix}-000000")))
}

/// Writes an audit row. When called inside `db::transaction`, this joins the
/// same transaction on the default connection.
pub async fn audit(
    actor: &User,
    action: &str,
    resource_type: &str,
    resource_id: &str,
    after: Value,
) -> laravel::Result<()> {
    let actor_id = actor.id as i64;
    let actor_role = actor.role.clone();
    let action = action.to_string();
    let resource_type = resource_type.to_string();
    let resource_id = resource_id.to_string();
    let after_text = after.to_string();
    db::query!(
        "INSERT INTO audit_logs (actor_id, actor_role, action, resource_type, resource_id, after_data)
         VALUES ({actor_id}, {actor_role}, {action}, {resource_type}, {resource_id}, {after_text}::jsonb)"
    )
    .insert()
    .await?;

    Ok(())
}

/// Durably records a notification in the transactional outbox and dispatches a
/// broadcast after commit. The payload holds identifiers, version, and time
/// only. Call this inside the same transaction as the business write.
pub async fn notify(
    event_name: &str,
    entity_type: &str,
    entity_id: &str,
    version: i64,
    channels: &[&str],
    payload: Value,
) -> laravel::Result<()> {
    let event_name = event_name.to_string();
    let entity_type = entity_type.to_string();
    let entity_id = entity_id.to_string();
    let event_uid = next_code("outbox_event_seq", "EV").await?;
    let channels_json = serde_json::to_string(channels).unwrap_or_else(|_| "[]".to_string());

    let mut body = serde_json::Map::new();
    body.insert("event_id".to_string(), Value::String(event_uid.clone()));
    body.insert(
        "entity_type".to_string(),
        Value::String(entity_type.clone()),
    );
    body.insert("entity_id".to_string(), Value::String(entity_id.clone()));
    body.insert("version".to_string(), json!(version));
    body.insert("occurred_at".to_string(), json!(laravel::now().to_string()));
    if let Value::Object(extra) = payload {
        for (key, value) in extra {
            body.insert(key, value);
        }
    }
    let payload = Value::Object(body);
    let payload_text = payload.to_string();

    let id: i64 = db::query!(
        "INSERT INTO outbox_events
            (event_name, entity_type, entity_id, entity_version, channels, payload, idempotency_key)
         VALUES ({event_name}, {entity_type}, {entity_id}, {version}, {channels_json}::jsonb, {payload_text}::jsonb, {event_uid})
         RETURNING id"
    )
    .insert_returning_id()
    .await?
    .unwrap_or(0);

    ClinicNotification {
        event_name,
        channels: channels.iter().map(|channel| channel.to_string()).collect(),
        payload,
        outbox_id: if id > 0 { Some(id) } else { None },
    }
    .dispatch()
    .await?;

    Ok(())
}

/// Parses an optional date filter. Empty strings become `None`.
pub fn clean_filter(value: Option<String>) -> Option<String> {
    value
        .map(|item| item.trim().to_string())
        .filter(|item| !item.is_empty())
}
