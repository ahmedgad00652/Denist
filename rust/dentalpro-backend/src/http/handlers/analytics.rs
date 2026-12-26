use chrono::{Duration, NaiveDate};
use laravel::db;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::common::{int, require_staff, text};
use crate::models::User;

#[laravel::query]
pub struct AnalyticsRange {
    pub end: Option<String>,
    pub days: Option<String>,
}

/// Daily aggregates for the dashboard, including the preceding comparison period.
pub async fn daily(
    Authenticated(user): Authenticated<User>,
    Query(range): Query<AnalyticsRange>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let days: i64 = range.days.as_deref().unwrap_or("30").parse()
        .map_err(|_| laravel::abort(422))?;
    if ![7, 30, 90].contains(&days) { return Err(laravel::abort(422)); }
    let end = NaiveDate::parse_from_str(range.end.as_deref().unwrap_or(""), "%Y-%m-%d")
        .map_err(|_| laravel::abort(422))?;
    let start = end.checked_sub_signed(Duration::days(days - 1)).ok_or_else(|| laravel::abort(422))?;
    let previous = start.checked_sub_signed(Duration::days(days)).ok_or_else(|| laravel::abort(422))?;
    let start = start.to_string();
    let previous = previous.to_string();
    let end = end.to_string();
    let owner = user.is_owner();

    let finance = db::query!(
        r#"WITH entries AS (
            SELECT (created_at AT TIME ZONE 'Africa/Cairo')::date AS day, 'income' AS kind, method, amount FROM payments
            UNION ALL SELECT (created_at AT TIME ZONE 'Africa/Cairo')::date, 'refund', method, amount FROM refunds
            UNION ALL SELECT (spent_at AT TIME ZONE 'Africa/Cairo')::date, 'expense', method, amount FROM expenses WHERE {owner}::boolean
        ) SELECT day::text AS day, kind, method, SUM(amount)::text AS amount FROM entries
          WHERE day BETWEEN {previous}::date AND {end}::date
          GROUP BY day, kind, method ORDER BY day, kind, method"#
    ).select().await?;
    let appointments = db::query!(
        r#"SELECT (starts_at AT TIME ZONE 'Africa/Cairo')::date::text AS day, status, COUNT(*)::bigint AS count
           FROM appointments WHERE (starts_at AT TIME ZONE 'Africa/Cairo')::date BETWEEN {previous}::date AND {end}::date
           GROUP BY day, status ORDER BY day, status"#
    ).select().await?;
    let patients = db::query!(
        r#"SELECT COUNT(DISTINCT CASE WHEN (starts_at AT TIME ZONE 'Africa/Cairo')::date >= {start}::date THEN patient_id END)::bigint AS current_count,
            COUNT(DISTINCT CASE WHEN (starts_at AT TIME ZONE 'Africa/Cairo')::date < {start}::date THEN patient_id END)::bigint AS previous_count
           FROM appointments WHERE status NOT IN ('cancelled', 'rescheduled', 'needs_reschedule', 'no_show')
           AND (starts_at AT TIME ZONE 'Africa/Cairo')::date BETWEEN {previous}::date AND {end}::date"#
    ).select().await?;
    let patient_counts = patients.first();
    Ok(Json(json!({
        "finance": finance.iter().map(|r| json!({ "date": text(r, "day"), "kind": text(r, "kind"), "method": text(r, "method"), "amount": text(r, "amount") })).collect::<Vec<_>>(),
        "appointments": appointments.iter().map(|r| json!({ "date": text(r, "day"), "status": text(r, "status"), "count": int(r, "count") })).collect::<Vec<_>>(),
        "patients": { "current": patient_counts.map(|r| int(r, "current_count")).unwrap_or(0), "previous": patient_counts.map(|r| int(r, "previous_count")).unwrap_or(0) }
    })))
}
