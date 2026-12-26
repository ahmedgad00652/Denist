use laravel::db;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::common::{
    audit, clean_filter, int, money, next_code, notify, opt_text, require_owner, require_staff, text,
};
use crate::models::User;

const METHODS: [&str; 6] = ["cash", "card", "instapay", "bank_transfer", "wallet", "other"];

fn zero() -> laravel::Result<Decimal> {
    "0".parse().map_err(|_| laravel::abort(500))
}

#[laravel::query]
pub struct DateRange {
    pub from: Option<String>,
    pub to: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewPayment {
    #[validate(required)]
    pub amount: String,
    #[validate(required)]
    pub method: String,
    pub reference_number: Option<String>,
    pub notes: Option<String>,
    pub visit_id: Option<i64>,
    pub treatment_plan_id: Option<i64>,
    pub charge_id: Option<i64>,
    #[validate(required, min_length(8), max_length(120))]
    pub idempotency_key: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewRefund {
    #[validate(required)]
    pub amount: String,
    #[validate(required, max_length(500))]
    pub reason: String,
    pub method: Option<String>,
    #[validate(required, min_length(8), max_length(120))]
    pub idempotency_key: String,
}

async fn patient_balance(patient_id: i64) -> laravel::Result<String> {
    let balance: Option<String> = db::query!(
        "SELECT balance_egp::text AS balance FROM patient_balances WHERE patient_id = {patient_id}"
    )
    .scalar::<String>()
    .await?;
    Ok(balance.unwrap_or_else(|| "0.00".to_string()))
}

/// Records a patient payment and receipt as one atomic transaction:
/// payment row, ledger credit, clinic finance transaction, audit log, outbox event.
/// Duplicate submissions with the same idempotency key return the original receipt.
pub async fn payments_store(
    Authenticated(user): Authenticated<User>,
    Params(patient_id): Params<i64>,
    Valid(input): Valid<NewPayment>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    if !METHODS.contains(&input.method.as_str()) {
        laravel::abort!(422, "method must be cash, card, instapay, bank_transfer, wallet, or other.");
    }
    let amount = money(&input.amount, "amount")?;
    if amount <= zero()? {
        laravel::abort!(422, "amount must be greater than zero.");
    }
    let method = input.method.clone();
    let reference_number = clean_filter(input.reference_number.clone());
    let notes = clean_filter(input.notes.clone());
    let visit_id = input.visit_id;
    let treatment_plan_id = input.treatment_plan_id;
    let charge_id = input.charge_id;
    let idempotency_key = input.idempotency_key.trim().to_string();
    let received_by = user.id as i64;

    let receipt = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310004)").statement().await?;

        let patient_ok: Option<i64> = db::query!(
            "SELECT id FROM patients WHERE id = {patient_id} AND is_archived = false FOR UPDATE"
        )
        .scalar::<i64>()
        .await?;
        if patient_ok.is_none() {
            laravel::abort!(404, "Patient not found.");
        }

        let existing = db::query!(
            r#"SELECT id, receipt_number, patient_id, amount::text AS amount, method, notes,
                to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
             FROM payments WHERE idempotency_key = {idempotency_key}"#
        )
        .select_one()
        .await?;
        if let Some(row) = existing {
            return Ok(json!({
                "idempotent_replay": true,
                "payment": {
                    "id": int(&row, "id"),
                    "receipt_number": text(&row, "receipt_number"),
                    "patient_id": int(&row, "patient_id"),
                    "amount": text(&row, "amount"),
                    "method": text(&row, "method"),
                    "notes": opt_text(&row, "notes"),
                    "created_at": text(&row, "created_at"),
                },
                "balance": patient_balance(patient_id).await?,
            }));
        }

        if let Some(charge) = charge_id {
            let row = db::query!(
                "SELECT c.patient_id, c.amount::text AS amount,
                        COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.charge_id = c.id), 0)::text AS paid
                 FROM patient_charges c WHERE c.id = {charge} FOR UPDATE"
            )
            .select_one()
            .await?;
            let Some(row) = row else {
                laravel::abort!(404, "Charge not found.");
            };
            if int(&row, "patient_id") != patient_id {
                laravel::abort!(422, "The charge belongs to a different patient.");
            }
            let charged: Decimal = text(&row, "amount").parse().map_err(|_| laravel::abort(500))?;
            let paid: Decimal = text(&row, "paid").parse().map_err(|_| laravel::abort(500))?;
            let remaining = charged - paid;
            if amount > remaining {
                laravel::abort!(422, "Payment exceeds the outstanding balance of the selected charge.");
            }
        }

        if let Some(plan) = treatment_plan_id {
            let row = db::query!(
                "SELECT (subtotal - discount)::text AS total,
                 COALESCE((SELECT SUM(amount) FROM payments WHERE treatment_plan_id = {plan}), 0)::text AS paid
                 FROM treatment_plans WHERE id = {plan} AND patient_id = {patient_id} FOR UPDATE"
            ).select_one().await?;
            let Some(row) = row else {
                laravel::abort!(422, "The treatment plan belongs to a different patient.");
            };
            let total: Decimal = text(&row, "total").parse().map_err(|_| laravel::abort(500))?;
            let paid: Decimal = text(&row, "paid").parse().map_err(|_| laravel::abort(500))?;
            if amount > total - paid {
                laravel::abort!(422, "Payment exceeds the outstanding treatment plan balance.");
            }
            if let Some(charge) = charge_id {
                let linked: bool = db::query!("SELECT EXISTS (SELECT 1 FROM patient_charges WHERE id = {charge} AND treatment_plan_id = {plan}) AS ok")
                    .scalar::<bool>().await?.unwrap_or(false);
                if !linked { laravel::abort!(422, "The charge does not belong to the selected treatment plan."); }
            }
        }

        let receipt_number = next_code("receipt_number_seq", "RC").await?;
        let inserted = db::query!(
            r#"INSERT INTO payments
                (receipt_number, patient_id, visit_id, treatment_plan_id, charge_id, amount, method,
                 reference_number, notes, received_by, idempotency_key)
             VALUES ({receipt_number}, {patient_id}, {visit_id}, {treatment_plan_id}, {charge_id}, {amount}, {method},
                     {reference_number}::text, {notes}::text, {received_by}, {idempotency_key})
             RETURNING id, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at"#
        )
        .insert_returning()
        .await?
        .or_abort(500)?;
        let payment_id = int(&inserted, "id");
        let created_at = text(&inserted, "created_at");

        let ledger_description = format!("Payment {receipt_number} ({method})");
        db::query!(
            "INSERT INTO patient_ledger_entries
                (patient_id, entry_type, source_table, source_id, debit, credit, description, created_by)
             VALUES ({patient_id}, 'payment', 'payments', {payment_id}, 0, {amount}, {ledger_description}, {received_by})"
        )
        .insert()
        .await?;

        let category = if charge_id.is_some() { "treatment" } else { "patient_payment" };
        db::query!(
            "INSERT INTO finance_transactions
                (entry_type, source_table, source_id, direction, amount, method, category, description, occurred_at, created_by)
             VALUES ('patient_payment', 'payments', {payment_id}, 'in', {amount}, {method}, {category}, {ledger_description}, now(), {received_by})"
        )
        .insert()
        .await?;

        audit(
            &user,
            "payment.recorded",
            "payment",
            &payment_id.to_string(),
            json!({ "receipt_number": receipt_number, "patient_id": patient_id, "amount": amount.to_string(), "method": method }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "payment.recorded",
            "payment",
            &payment_id.to_string(),
            1,
            &[
                "clinic.dashboard",
                "clinic.reception",
                "clinic.financial.owner",
                channel.as_str(),
            ],
            json!({ "payment_id": payment_id, "receipt_number": receipt_number, "patient_id": patient_id, "method": method }),
        )
        .await?;

        Ok(json!({
            "idempotent_replay": false,
            "payment": {
                "id": payment_id,
                "receipt_number": receipt_number,
                "patient_id": patient_id,
                "amount": amount.to_string(),
                "method": method,
                "created_at": created_at,
            },
            "balance": patient_balance(patient_id).await?,
        }))
    })
    .await?;

    Ok(Json(receipt))
}

/// Refunds are owner-only, reference the exact original receipt, and cannot
/// exceed its remaining refundable amount. The original payment is never changed.
pub async fn refunds_store(
    Authenticated(user): Authenticated<User>,
    Params(payment_id): Params<i64>,
    Valid(input): Valid<NewRefund>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let amount = money(&input.amount, "amount")?;
    if amount <= zero()? {
        laravel::abort!(422, "amount must be greater than zero.");
    }
    let method = input
        .method
        .clone()
        .unwrap_or_else(|| "cash".to_string());
    if !METHODS.contains(&method.as_str()) {
        laravel::abort!(422, "Unknown refund method.");
    }
    let reason = input.reason.trim().to_string();
    let idempotency_key = input.idempotency_key.trim().to_string();
    let approved_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310004)").statement().await?;

        let payment = db::query!(
            "SELECT id, patient_id, receipt_number, amount::text AS amount FROM payments WHERE id = {payment_id} FOR UPDATE"
        )
        .select_one()
        .await?
        .or_abort(404)?;
        let patient_id = int(&payment, "patient_id");
        let receipt_number = text(&payment, "receipt_number");

        let existing = db::query!(
            r#"SELECT id, refund_number, amount::text AS amount, reason,
                to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
             FROM refunds WHERE idempotency_key = {idempotency_key}"#
        )
        .select_one()
        .await?;
        if let Some(row) = existing {
            return Ok(json!({
                "idempotent_replay": true,
                "refund": {
                    "id": int(&row, "id"),
                    "refund_number": text(&row, "refund_number"),
                    "original_payment_id": payment_id,
                    "original_receipt_number": receipt_number,
                    "amount": text(&row, "amount"),
                    "reason": text(&row, "reason"),
                    "created_at": text(&row, "created_at"),
                },
                "balance": patient_balance(patient_id).await?,
            }));
        }

        let paid: Decimal = text(&payment, "amount").parse().map_err(|_| laravel::abort(500))?;
        let refunded_text: Option<String> = db::query!(
            "SELECT COALESCE(SUM(amount), 0)::text AS refunded FROM refunds WHERE original_payment_id = {payment_id}"
        )
        .scalar::<String>()
        .await?;
        let refunded: Decimal = refunded_text
            .unwrap_or_else(|| "0".to_string())
            .parse()
            .map_err(|_| laravel::abort(500))?;
        let remaining = paid - refunded;
        if amount > remaining {
            laravel::abort!(422, "Refund exceeds the remaining refundable amount on the original receipt.");
        }

        let refund_number = next_code("refund_number_seq", "RF").await?;
        let inserted = db::query!(
            r#"INSERT INTO refunds
                (refund_number, original_payment_id, patient_id, amount, reason, method, approved_by, created_by, idempotency_key)
             VALUES ({refund_number}, {payment_id}, {patient_id}, {amount}, {reason}, {method}, {approved_by}, {approved_by}, {idempotency_key})
             RETURNING id, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at"#
        )
        .insert_returning()
        .await?
        .or_abort(500)?;
        let refund_id = int(&inserted, "id");
        let created_at = text(&inserted, "created_at");

        let description = format!("Refund {refund_number} against receipt {receipt_number}: {reason}");
        db::query!(
            "INSERT INTO patient_ledger_entries
                (patient_id, entry_type, source_table, source_id, debit, credit, description, created_by)
             VALUES ({patient_id}, 'refund', 'refunds', {refund_id}, {amount}, 0, {description}, {approved_by})"
        )
        .insert()
        .await?;

        db::query!(
            "INSERT INTO finance_transactions
                (entry_type, source_table, source_id, direction, amount, method, category, description, occurred_at, created_by)
             VALUES ('patient_refund', 'refunds', {refund_id}, 'out', {amount}, {method}, 'refund', {description}, now(), {approved_by})"
        )
        .insert()
        .await?;

        audit(
            &user,
            "payment.refunded",
            "refund",
            &refund_id.to_string(),
            json!({ "original_payment_id": payment_id, "original_receipt_number": receipt_number, "amount": amount.to_string(), "reason": reason }),
        )
        .await?;

        let channel = format!("clinic.patient.{patient_id}");
        notify(
            "payment.refunded",
            "refund",
            &refund_id.to_string(),
            1,
            &[
                "clinic.dashboard",
                "clinic.reception",
                "clinic.financial.owner",
                channel.as_str(),
            ],
            json!({ "refund_id": refund_id, "refund_number": refund_number, "original_payment_id": payment_id, "patient_id": patient_id }),
        )
        .await?;

        Ok(json!({
            "idempotent_replay": false,
            "refund": {
                "id": refund_id,
                "refund_number": refund_number,
                "original_payment_id": payment_id,
                "original_receipt_number": receipt_number,
                "amount": amount.to_string(),
                "reason": reason,
                "created_at": created_at,
            },
            "balance": patient_balance(patient_id).await?,
        }))
    })
    .await?;

    Ok(Json(result))
}

/// Owner-only financial overview. Charged amounts are reported separately from
/// collected amounts.
pub async fn summary(
    Authenticated(user): Authenticated<User>,
    Query(range): Query<DateRange>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let from = clean_filter(range.from);
    let to = clean_filter(range.to);

    let payments = db::query!(
        "SELECT
            COALESCE(SUM(p.amount), 0)::text AS collected,
            COALESCE(SUM(p.amount) FILTER (WHERE p.method = 'cash'), 0)::text AS cash_collected,
            COALESCE(SUM(p.amount) FILTER (WHERE p.method <> 'cash'), 0)::text AS non_cash_collected,
            COALESCE(SUM(p.amount) FILTER (WHERE c.charge_type = 'consultation'), 0)::text AS consultation_collected,
            COALESCE(SUM(p.amount) FILTER (WHERE c.charge_type IS DISTINCT FROM 'consultation'), 0)::text AS treatment_collected
         FROM payments p LEFT JOIN patient_charges c ON c.id = p.charge_id
         WHERE ({from}::text IS NULL OR (p.created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (p.created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)"
    )
    .select_one()
    .await?
    .or_abort(500)?;

    let charges = db::query!(
        "SELECT
            COALESCE(SUM(amount) FILTER (WHERE charge_type = 'consultation'), 0)::text AS consultation_charged,
            COALESCE(SUM(amount) FILTER (WHERE charge_type = 'treatment'), 0)::text AS treatment_charged,
            COALESCE(SUM(amount) FILTER (WHERE charge_type = 'other'), 0)::text AS other_charged
         FROM patient_charges
         WHERE ({from}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)"
    )
    .select_one()
    .await?
    .or_abort(500)?;

    let refunds: Option<String> = db::query!(
        "SELECT COALESCE(SUM(amount), 0)::text AS total FROM refunds
         WHERE ({from}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)"
    )
    .scalar::<String>()
    .await?;

    let expenses: Option<String> = db::query!(
        "SELECT COALESCE(SUM(amount), 0)::text AS total FROM expenses
         WHERE ({from}::text IS NULL OR (spent_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (spent_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)"
    )
    .scalar::<String>()
    .await?;

    let outstanding: Option<String> = db::query!(
        "SELECT COALESCE(SUM(GREATEST(balance_egp, 0)), 0)::text AS total FROM patient_balances"
    )
    .scalar::<String>()
    .await?;

    let method_rows = db::query!(
        "SELECT method, COALESCE(SUM(amount), 0)::text AS total, COUNT(*)::bigint AS receipts
         FROM payments
         WHERE ({from}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         GROUP BY method ORDER BY method"
    )
    .select()
    .await?;
    let by_method: Vec<Value> = method_rows
        .iter()
        .map(|row| {
            json!({
                "method": text(row, "method"),
                "total": text(row, "total"),
                "receipts": int(row, "receipts"),
            })
        })
        .collect();

    let trend_rows = db::query!(
        "SELECT to_char((created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS day,
                COALESCE(SUM(amount), 0)::text AS collected,
                COUNT(*)::bigint AS receipts
         FROM payments
         WHERE ({from}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         GROUP BY 1 ORDER BY 1 DESC LIMIT 90"
    )
    .select()
    .await?;
    let collections_by_day: Vec<Value> = trend_rows
        .iter()
        .map(|row| {
            json!({
                "day": text(row, "day"),
                "collected": text(row, "collected"),
                "receipts": int(row, "receipts"),
            })
        })
        .collect();

    Ok(Json(json!({
        "range": { "from": from, "to": to },
        "currency": "EGP",
        "collected": {
            "total": text(&payments, "collected"),
            "cash": text(&payments, "cash_collected"),
            "non_cash": text(&payments, "non_cash_collected"),
            "consultation": text(&payments, "consultation_collected"),
            "treatment": text(&payments, "treatment_collected"),
        },
        "charged": {
            "consultation": text(&charges, "consultation_charged"),
            "treatment": text(&charges, "treatment_charged"),
            "other": text(&charges, "other_charged"),
        },
        "refunds": refunds.unwrap_or_else(|| "0.00".to_string()),
        "expenses": expenses.unwrap_or_else(|| "0.00".to_string()),
        "outstanding_total": outstanding.unwrap_or_else(|| "0.00".to_string()),
        "by_method": by_method,
        "collections_by_day": collections_by_day,
    })))
}

// ---------- Expenses ----------

#[laravel::query]
pub struct ExpenseFilters {
    pub from: Option<String>,
    pub to: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewExpense {
    #[validate(required, max_length(120))]
    pub category: String,
    #[validate(required, max_length(500))]
    pub description: String,
    #[validate(required)]
    pub amount: String,
    pub method: Option<String>,
    pub paid_to: Option<String>,
    pub spent_at: Option<String>,
}

pub async fn expenses_index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ExpenseFilters>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let from = clean_filter(filters.from);
    let to = clean_filter(filters.to);
    let rows = db::query!(
        r#"SELECT e.id, e.expense_code, e.category, e.description, e.amount::text AS amount, e.method,
            e.paid_to, COALESCE(u.name, 'Unknown') AS recorded_by_name,
            to_char(e.spent_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS spent_at
         FROM expenses e LEFT JOIN users u ON u.id = e.recorded_by
         WHERE ({from}::text IS NULL OR (e.spent_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (e.spent_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         ORDER BY e.spent_at DESC LIMIT 500"#
    )
    .select()
    .await?;
    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "expense_code": text(row, "expense_code"),
                "category": text(row, "category"),
                "description": text(row, "description"),
                "amount": text(row, "amount"),
                "method": text(row, "method"),
                "paid_to": opt_text(row, "paid_to"),
                "recorded_by_name": text(row, "recorded_by_name"),
                "spent_at": text(row, "spent_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn expenses_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewExpense>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let amount = money(&input.amount, "amount")?;
    if amount <= zero()? {
        laravel::abort!(422, "amount must be greater than zero.");
    }
    let category = input.category.trim().to_string();
    let description = input.description.trim().to_string();
    let method = input.method.clone().unwrap_or_else(|| "cash".to_string());
    if !METHODS.contains(&method.as_str()) {
        laravel::abort!(422, "Unknown expense method.");
    }
    let paid_to = clean_filter(input.paid_to.clone());
    let spent_at = clean_filter(input.spent_at.clone());
    let recorded_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        let code = next_code("expense_code_seq", "EX").await?;
        let expense_id: i64 = db::query!(
            "INSERT INTO expenses (expense_code, category, description, amount, method, paid_to, spent_at, recorded_by)
             VALUES ({code}, {category}, {description}, {amount}, {method}, {paid_to}::text,
                     COALESCE({spent_at}::timestamptz, now()), {recorded_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        db::query!(
            "INSERT INTO finance_transactions
                (entry_type, source_table, source_id, direction, amount, method, category, description, occurred_at, created_by)
             VALUES ('expense', 'expenses', {expense_id}, 'out', {amount}, {method}, {category}, {description}, now(), {recorded_by})"
        )
        .insert()
        .await?;

        audit(&user, "expense.recorded", "expense", &expense_id.to_string(), json!({ "amount": amount.to_string(), "category": category })).await?;
        notify(
            "expense.recorded",
            "expense",
            &expense_id.to_string(),
            1,
            &["clinic.financial.owner"],
            json!({ "expense_id": expense_id, "category": category }),
        )
        .await?;

        Ok(json!({ "id": expense_id, "expense_code": code }))
    })
    .await?;

    Ok(Json(result))
}

// ---------- Daily cash close ----------

struct DayTotals {
    closing_date: String,
    cash_collected: Decimal,
    card_total: Decimal,
    instapay_total: Decimal,
    other_total: Decimal,
    authorized_expenses: Decimal,
    owner_cash_withdrawals: Decimal,
}

async fn day_totals(closing_date: &str) -> laravel::Result<DayTotals> {
    let totals = db::query!(
        "SELECT
            (COALESCE(SUM(amount) FILTER (WHERE method = 'cash'), 0)
             - COALESCE((SELECT SUM(r.amount) FROM refunds r WHERE r.method = 'cash'
                         AND (r.created_at AT TIME ZONE 'Africa/Cairo')::date = {closing_date}::date), 0))::text AS cash_collected,
            COALESCE(SUM(amount) FILTER (WHERE method = 'card'), 0)::text AS card_total,
            COALESCE(SUM(amount) FILTER (WHERE method = 'instapay'), 0)::text AS instapay_total,
            COALESCE(SUM(amount) FILTER (WHERE method NOT IN ('cash', 'card', 'instapay')), 0)::text AS other_total
         FROM payments
         WHERE (created_at AT TIME ZONE 'Africa/Cairo')::date = {closing_date}::date"
    )
    .select_one()
    .await?
    .or_abort(500)?;

    let expenses: Option<String> = db::query!(
        "SELECT COALESCE(SUM(amount), 0)::text AS total FROM expenses
         WHERE method = 'cash' AND (spent_at AT TIME ZONE 'Africa/Cairo')::date = {closing_date}::date"
    )
    .scalar::<String>()
    .await?;
    let withdrawals: Option<String> = db::query!(
        "SELECT COALESCE(SUM(amount), 0)::text FROM owner_withdrawals WHERE method = 'cash'
         AND (created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::date = {closing_date}::date"
    ).scalar::<String>().await?;

    let parse = |value: String| -> laravel::Result<Decimal> {
        value.parse().map_err(|_| laravel::abort(500))
    };

    Ok(DayTotals {
        closing_date: closing_date.to_string(),
        cash_collected: parse(text(&totals, "cash_collected"))?,
        card_total: parse(text(&totals, "card_total"))?,
        instapay_total: parse(text(&totals, "instapay_total"))?,
        other_total: parse(text(&totals, "other_total"))?,
        authorized_expenses: parse(expenses.unwrap_or_else(|| "0".to_string()))?,
        owner_cash_withdrawals: parse(withdrawals.unwrap_or_else(|| "0".to_string()))?,
    })
}

pub async fn closings_index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ExpenseFilters>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let from = clean_filter(filters.from);
    let to = clean_filter(filters.to);
    let restrict = if user.is_owner() { None } else { Some(user.id as i64) };

    let rows = db::query!(
        r#"SELECT c.id, to_char(c.closing_date, 'YYYY-MM-DD') AS closing_date,
            c.opening_cash::text AS opening_cash, c.cash_collected::text AS cash_collected,
            c.card_total::text AS card_total, c.instapay_total::text AS instapay_total,
            c.other_total::text AS other_total, c.authorized_expenses::text AS authorized_expenses,
            c.owner_cash_withdrawals::text AS owner_cash_withdrawals,
            c.expected_cash::text AS expected_cash, c.counted_cash::text AS counted_cash,
            c.variance::text AS variance, c.notes, c.closed_by, COALESCE(u.name, 'Unknown') AS closed_by_name,
            to_char(c.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
            (SELECT rv.review_status FROM daily_closing_reviews rv WHERE rv.closing_id = c.id ORDER BY rv.id DESC LIMIT 1) AS review_status
         FROM daily_closings c LEFT JOIN users u ON u.id = c.closed_by
         WHERE ({from}::text IS NULL OR c.closing_date >= {from}::date)
           AND ({to}::text IS NULL OR c.closing_date <= {to}::date)
           AND ({restrict}::bigint IS NULL OR c.closed_by = {restrict})
         ORDER BY c.closing_date DESC LIMIT 180"#
    )
    .select()
    .await?;

    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "closing_date": text(row, "closing_date"),
                "opening_cash": text(row, "opening_cash"),
                "cash_collected": text(row, "cash_collected"),
                "card_total": text(row, "card_total"),
                "instapay_total": text(row, "instapay_total"),
                "other_total": text(row, "other_total"),
                "authorized_expenses": text(row, "authorized_expenses"),
                "owner_cash_withdrawals": text(row, "owner_cash_withdrawals"),
                "expected_cash": text(row, "expected_cash"),
                "counted_cash": text(row, "counted_cash"),
                "variance": text(row, "variance"),
                "notes": opt_text(row, "notes"),
                "closed_by": int(row, "closed_by"),
                "closed_by_name": text(row, "closed_by_name"),
                "review_status": opt_text(row, "review_status"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewClosing {
    pub closing_date: Option<String>,
    #[validate(required)]
    pub opening_cash: String,
    #[validate(required)]
    pub counted_cash: String,
    pub notes: Option<String>,
}

/// Reception or the owner closes the cash drawer for a date. The server
/// recalculates every total; client-computed totals are never trusted.
pub async fn closings_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewClosing>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let opening_cash = money(&input.opening_cash, "opening_cash")?;
    let counted_cash = money(&input.counted_cash, "counted_cash")?;
    let notes = clean_filter(input.notes.clone());
    let requested_date = clean_filter(input.closing_date.clone());
    let closed_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310005)").statement().await?;

        let closing_date = match requested_date.clone() {
            Some(value) => value,
            None => {
                let today: Option<String> = db::query!(
                    "SELECT to_char((now() AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS d"
                )
                .scalar::<String>()
                .await?;
                today.unwrap_or_default()
            }
        };

        let date_ok: bool = db::query!(
            "SELECT ({closing_date}::text ~ '^[0-9]{{4}}-[0-9]{{2}}-[0-9]{{2}}$') AS ok"
        )
        .scalar::<bool>()
        .await?
        .unwrap_or(false);
        if !date_ok {
            laravel::abort!(422, "closing_date must use YYYY-MM-DD.");
        }

        let exists: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM daily_closings WHERE closing_date = {closing_date}::date"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if exists > 0 {
            laravel::abort!(409, "A closing already exists for this date. Closed sessions require an audited owner review or adjustment.");
        }

        let totals = day_totals(&closing_date).await?;
        let cash_collected = totals.cash_collected.clone();
        let card_total = totals.card_total.clone();
        let instapay_total = totals.instapay_total.clone();
        let other_total = totals.other_total.clone();
        let authorized_expenses = totals.authorized_expenses.clone();
        let owner_cash_withdrawals = totals.owner_cash_withdrawals;
        let expected_cash = &opening_cash + &cash_collected - &authorized_expenses - &owner_cash_withdrawals;
        let variance = &counted_cash - &expected_cash;

        let closing_id: i64 = db::query!(
            "INSERT INTO daily_closings
                (closing_date, opening_cash, cash_collected, card_total, instapay_total, other_total,
                 authorized_expenses, owner_cash_withdrawals, expected_cash, counted_cash, variance, notes, closed_by)
             VALUES ({closing_date}::date, {opening_cash}, {cash_collected}, {card_total}, {instapay_total}, {other_total},
                     {authorized_expenses}, {owner_cash_withdrawals}, {expected_cash}, {counted_cash}, {variance}, {notes}::text, {closed_by})
             RETURNING id"
        )
        .insert_returning_id()
        .await?
        .or_abort(500)?;

        audit(
            &user,
            "daily_closing.created",
            "daily_closing",
            &closing_id.to_string(),
            json!({ "closing_date": closing_date, "expected_cash": expected_cash.to_string(), "counted_cash": counted_cash.to_string(), "variance": variance.to_string() }),
        )
        .await?;

        notify(
            "daily-closing.created",
            "daily_closing",
            &closing_id.to_string(),
            1,
            &["clinic.financial.owner", "clinic.dashboard", "clinic.reception"],
            json!({ "closing_id": closing_id, "closing_date": closing_date }),
        )
        .await?;

        Ok(json!({
            "closing": {
                "id": closing_id,
                "closing_date": closing_date,
                "opening_cash": opening_cash.to_string(),
                "cash_collected": totals.cash_collected.to_string(),
                "card_total": totals.card_total.to_string(),
                "instapay_total": totals.instapay_total.to_string(),
                "other_total": totals.other_total.to_string(),
                "authorized_expenses": totals.authorized_expenses.to_string(),
                "expected_cash": expected_cash.to_string(),
                "counted_cash": counted_cash.to_string(),
                "variance": variance.to_string(),
                "notes": notes,
            }
        }))
    })
    .await?;

    Ok(Json(result))
}

#[laravel::input]
#[validate(authenticated)]
pub struct ReviewClosing {
    #[validate(required)]
    pub review_status: String,
    pub notes: Option<String>,
}

/// Owner review of a closed drawer. The closing snapshot itself is immutable.
pub async fn closings_review(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(input): Valid<ReviewClosing>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if !["approved", "needs_attention"].contains(&input.review_status.as_str()) {
        laravel::abort!(422, "review_status must be approved or needs_attention.");
    }
    let review_status = input.review_status.clone();
    let notes = clean_filter(input.notes.clone());
    let reviewed_by = user.id as i64;

    let result = db::transaction(async |_tx| {
        let closing = db::query!(
            "SELECT id, to_char(closing_date, 'YYYY-MM-DD') AS closing_date, variance::text AS variance FROM daily_closings WHERE id = {id}"
        )
        .select_one()
        .await?
        .or_abort(404)?;

        db::query!(
            "INSERT INTO daily_closing_reviews (closing_id, reviewed_by, review_status, notes)
             VALUES ({id}, {reviewed_by}, {review_status}, {notes}::text)"
        )
        .insert()
        .await?;

        audit(
            &user,
            "daily_closing.reviewed",
            "daily_closing",
            &id.to_string(),
            json!({ "review_status": review_status, "notes": notes }),
        )
        .await?;

        notify(
            "daily-closing.reviewed",
            "daily_closing",
            &id.to_string(),
            1,
            &["clinic.financial.owner", "clinic.dashboard", "clinic.reception"],
            json!({ "closing_id": id, "review_status": review_status }),
        )
        .await?;

        Ok(json!({
            "closing_id": id,
            "closing_date": text(&closing, "closing_date"),
            "review_status": review_status,
        }))
    })
    .await?;

    Ok(Json(result))
}

/// Live drawer preview for a date (before closing). Both roles may view it.
pub async fn drawer_preview(
    Authenticated(user): Authenticated<User>,
    Query(range): Query<DateRange>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let closing_date = match clean_filter(range.from) {
        Some(value) => value,
        None => {
            let today: Option<String> = db::query!(
                "SELECT to_char((now() AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS d"
            )
            .scalar::<String>()
            .await?;
            today.unwrap_or_default()
        }
    };
    let totals = day_totals(&closing_date).await?;
    let closed: bool = db::query!(
        "SELECT EXISTS (SELECT 1 FROM daily_closings WHERE closing_date = {closing_date}::date) AS closed"
    )
    .scalar::<bool>()
    .await?
    .unwrap_or(false);
    let withdrawals = db::query!(
        "SELECT id, amount::text AS amount, method, notes,
         to_char(created_at, 'YYYY-MM-DD HH24:MI') AS recorded_at
         FROM owner_withdrawals
         WHERE (created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::date = {closing_date}::date
         ORDER BY id DESC"
    ).select().await?;
    let withdrawal_rows: Vec<Value> = withdrawals.iter().map(|row| json!({
        "id": int(row, "id"), "amount": text(row, "amount"), "method": text(row, "method"),
        "notes": opt_text(row, "notes"), "recorded_at": text(row, "recorded_at")
    })).collect();

    Ok(Json(json!({
        "closing_date": totals.closing_date,
        "cash_collected_net": totals.cash_collected.to_string(),
        "card_total": totals.card_total.to_string(),
        "instapay_total": totals.instapay_total.to_string(),
        "other_total": totals.other_total.to_string(),
        "authorized_cash_expenses": totals.authorized_expenses.to_string(),
        "owner_cash_withdrawals": totals.owner_cash_withdrawals.to_string(),
        "withdrawals": withdrawal_rows,
        "already_closed": closed,
    })))
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewWithdrawal {
    pub amount: String,
    pub method: String,
    pub notes: Option<String>,
}

pub async fn withdrawal_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewWithdrawal>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let amount = money(&input.amount, "amount")?;
    if amount <= zero()? || !["cash", "instapay"].contains(&input.method.as_str()) {
        laravel::abort!(422, "Enter a positive amount and select cash or Instapay.");
    }
    let method = input.method;
    let notes = clean_filter(input.notes);
    let recorded_by = user.id as i64;
    let id = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(310005)").statement().await?;
        let closed: bool = db::query!(
            "SELECT EXISTS (SELECT 1 FROM daily_closings WHERE closing_date = (now() AT TIME ZONE 'Africa/Cairo')::date)"
        ).scalar::<bool>().await?.unwrap_or(false);
        if closed { laravel::abort!(409, "Today has already been closed."); }
        let id: i64 = db::query!(
            "INSERT INTO owner_withdrawals (amount, method, notes, recorded_by)
             VALUES ({amount}, {method}, {notes}::text, {recorded_by}) RETURNING id"
        ).insert_returning_id().await?.or_abort(500)?;
        audit(&user, "withdrawal.recorded", "owner_withdrawal", &id.to_string(), json!({ "amount": amount.to_string(), "method": method })).await?;
        notify("withdrawal.recorded", "owner_withdrawal", &id.to_string(), 1,
            &["clinic.dashboard", "clinic.reception", "clinic.financial.owner"], json!({ "id": id })).await?;
        Ok(id)
    }).await?;
    Ok(Json(json!({ "id": id })))
}

// ---------- Account activity (charges / payments / refunds across patients) ----------

/// Detailed daily report. Charge balances are calculated through the selected Cairo date.
pub async fn daily_report(
    Authenticated(user): Authenticated<User>,
    Query(range): Query<DateRange>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let day = clean_filter(range.from).ok_or_else(|| laravel::abort(422))?;
    if chrono::NaiveDate::parse_from_str(&day, "%Y-%m-%d").is_err() {
        laravel::abort!(422, "Use a valid date in YYYY-MM-DD format.");
    }
    let charges = db::query!(
        r#"SELECT c.id, c.charge_code, c.patient_id, p.full_name AS patient_name,
            c.charge_type, c.description, c.amount::text AS amount,
            to_char((c.created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
            (COALESCE((SELECT SUM(pay.amount) FROM payments pay WHERE pay.charge_id = c.id
                AND (pay.created_at AT TIME ZONE 'Africa/Cairo')::date <= {day}::date), 0)
             - COALESCE((SELECT SUM(r.amount) FROM refunds r JOIN payments pay ON pay.id = r.original_payment_id
                WHERE pay.charge_id = c.id AND (r.created_at AT TIME ZONE 'Africa/Cairo')::date <= {day}::date), 0))::text AS paid
          FROM patient_charges c JOIN patients p ON p.id = c.patient_id
          WHERE (c.created_at AT TIME ZONE 'Africa/Cairo')::date = {day}::date
             OR EXISTS (SELECT 1 FROM payments pay WHERE pay.charge_id = c.id AND (pay.created_at AT TIME ZONE 'Africa/Cairo')::date = {day}::date)
             OR EXISTS (SELECT 1 FROM refunds r JOIN payments pay ON pay.id = r.original_payment_id
                WHERE pay.charge_id = c.id AND (r.created_at AT TIME ZONE 'Africa/Cairo')::date = {day}::date)
          ORDER BY c.id DESC"#
    ).select().await?;
    let payments = db::query!(
        r#"SELECT pay.id, pay.receipt_number, pay.patient_id, p.full_name AS patient_name,
            pay.amount::text AS amount, pay.method, pay.notes, ch.description AS charge_description,
            ch.charge_type, plan.plan_code,
            to_char(pay.created_at AT TIME ZONE 'Africa/Cairo', 'YYYY-MM-DD HH24:MI') AS recorded_at
          FROM payments pay JOIN patients p ON p.id = pay.patient_id
          LEFT JOIN patient_charges ch ON ch.id = pay.charge_id
          LEFT JOIN treatment_plans plan ON plan.id = pay.treatment_plan_id
          WHERE (pay.created_at AT TIME ZONE 'Africa/Cairo')::date = {day}::date ORDER BY pay.id DESC"#
    ).select().await?;
    let refunds = db::query!(
        r#"SELECT r.id, r.refund_number, r.amount::text AS amount, r.method, r.reason,
            p.full_name AS patient_name, pay.receipt_number,
            to_char(r.created_at AT TIME ZONE 'Africa/Cairo', 'YYYY-MM-DD HH24:MI') AS recorded_at
          FROM refunds r JOIN patients p ON p.id = r.patient_id JOIN payments pay ON pay.id = r.original_payment_id
          WHERE (r.created_at AT TIME ZONE 'Africa/Cairo')::date = {day}::date ORDER BY r.id DESC"#
    ).select().await?;
    Ok(Json(json!({
        "date": day,
        "charges": charges.iter().map(|r| json!({ "id": int(r,"id"), "code": text(r,"charge_code"),
            "patient": text(r,"patient_name"), "patient_id": int(r,"patient_id"), "type": text(r,"charge_type"),
            "description": text(r,"description"), "amount": text(r,"amount"), "paid": text(r,"paid"), "date": text(r,"entry_date") })).collect::<Vec<_>>(),
        "payments": payments.iter().map(|r| json!({ "id": int(r,"id"), "receipt": text(r,"receipt_number"),
            "patient": text(r,"patient_name"), "patient_id": int(r,"patient_id"), "amount": text(r,"amount"), "method": text(r,"method"),
            "description": opt_text(r,"charge_description").or_else(|| opt_text(r,"notes")), "type": opt_text(r,"charge_type"),
            "plan": opt_text(r,"plan_code"), "recorded_at": text(r,"recorded_at") })).collect::<Vec<_>>(),
        "refunds": refunds.iter().map(|r| json!({ "id": int(r,"id"), "receipt": text(r,"refund_number"),
            "original_receipt": text(r,"receipt_number"), "patient": text(r,"patient_name"), "amount": text(r,"amount"),
            "method": text(r,"method"), "reason": text(r,"reason"), "recorded_at": text(r,"recorded_at") })).collect::<Vec<_>>()
    })))
}

/// Lists every charge, payment and refund so the web accounts screens can
/// rebuild each patient's statement from the server instead of the browser.
/// Staff see all three; nothing here exposes operating expenses.
pub async fn accounts_index(
    Authenticated(user): Authenticated<User>,
    Query(range): Query<DateRange>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let from = clean_filter(range.from);
    let to = clean_filter(range.to);

    let charges = db::query!(
        r#"SELECT c.id, c.charge_code, c.patient_id, p.full_name AS patient_name, c.visit_id, c.appointment_id,
            c.treatment_plan_id, c.charge_type, c.description, c.amount::text AS amount,
            to_char((c.created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
            to_char(c.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM patient_charges c JOIN patients p ON p.id = c.patient_id
         WHERE ({from}::text IS NULL OR (c.created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (c.created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         ORDER BY c.id DESC LIMIT 3000"#
    )
    .select()
    .await?;
    let charges_json: Vec<Value> = charges
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "charge_code": text(row, "charge_code"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "appointment_id": row.try_get::<Option<i64>>("appointment_id").unwrap_or(None),
                "treatment_plan_id": row.try_get::<Option<i64>>("treatment_plan_id").unwrap_or(None),
                "charge_type": text(row, "charge_type"),
                "description": text(row, "description"),
                "amount": text(row, "amount"),
                "date": text(row, "entry_date"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    let payments = db::query!(
        r#"SELECT pay.id, pay.receipt_number, pay.patient_id, p.full_name AS patient_name, pay.visit_id,
            pay.treatment_plan_id, pay.charge_id, ch.charge_type, pay.amount::text AS amount, pay.method, pay.notes,
            to_char((pay.created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
            to_char(pay.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM payments pay JOIN patients p ON p.id = pay.patient_id
         LEFT JOIN patient_charges ch ON ch.id = pay.charge_id
         WHERE ({from}::text IS NULL OR (pay.created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (pay.created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         ORDER BY pay.id DESC LIMIT 3000"#
    )
    .select()
    .await?;
    let payments_json: Vec<Value> = payments
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "receipt_number": text(row, "receipt_number"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "treatment_plan_id": row.try_get::<Option<i64>>("treatment_plan_id").unwrap_or(None),
                "charge_id": row.try_get::<Option<i64>>("charge_id").unwrap_or(None),
                "charge_type": opt_text(row, "charge_type"),
                "amount": text(row, "amount"),
                "method": text(row, "method"),
                "notes": opt_text(row, "notes"),
                "date": text(row, "entry_date"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    let refunds = db::query!(
        r#"SELECT r.id, r.refund_number, r.original_payment_id, op.receipt_number AS original_receipt_number,
            r.patient_id, p.full_name AS patient_name, r.visit_id, r.amount::text AS amount, r.reason, r.method,
            to_char((r.created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
            to_char(r.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM refunds r JOIN patients p ON p.id = r.patient_id JOIN payments op ON op.id = r.original_payment_id
         WHERE ({from}::text IS NULL OR (r.created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (r.created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         ORDER BY r.id DESC LIMIT 1000"#
    )
    .select()
    .await?;
    let refunds_json: Vec<Value> = refunds
        .iter()
        .map(|row| {
            json!({
                "id": int(row, "id"),
                "refund_number": text(row, "refund_number"),
                "original_payment_id": int(row, "original_payment_id"),
                "original_receipt_number": text(row, "original_receipt_number"),
                "patient_id": int(row, "patient_id"),
                "patient_name": text(row, "patient_name"),
                "visit_id": row.try_get::<Option<i64>>("visit_id").unwrap_or(None),
                "amount": text(row, "amount"),
                "reason": text(row, "reason"),
                "method": text(row, "method"),
                "date": text(row, "entry_date"),
                "created_at": text(row, "created_at"),
            })
        })
        .collect();

    Ok(Json(json!({
        "charges": charges_json,
        "payments": payments_json,
        "refunds": refunds_json,
    })))
}

/// Combined cashbook feed for the Finance and Daily Closing screens.
/// Payments and refunds are visible to staff; operating expenses only to the owner.
pub async fn transactions_index(
    Authenticated(user): Authenticated<User>,
    Query(range): Query<DateRange>,
) -> laravel::Result<Json<Value>> {
    require_staff(&user)?;
    let from = clean_filter(range.from);
    let to = clean_filter(range.to);
    let mut data: Vec<Value> = Vec::new();

    let payments = db::query!(
        r#"SELECT pay.id, pay.receipt_number, pay.patient_id, p.full_name AS patient_name, pay.visit_id,
            pay.treatment_plan_id, pay.charge_id, ch.charge_type, pay.amount::text AS amount, pay.method,
            to_char((pay.created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
            to_char(pay.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM payments pay JOIN patients p ON p.id = pay.patient_id
         LEFT JOIN patient_charges ch ON ch.id = pay.charge_id
         WHERE ({from}::text IS NULL OR (pay.created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (pay.created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         ORDER BY pay.created_at DESC LIMIT 3000"#
    )
    .select()
    .await?;
    for row in &payments {
        let charge_type = opt_text(row, "charge_type");
        let category = if charge_type.as_deref() == Some("consultation") {
            "Consultation fee"
        } else if row.try_get::<Option<i64>>("charge_id").unwrap_or(None).is_some()
            || row.try_get::<Option<i64>>("treatment_plan_id").unwrap_or(None).is_some()
        {
            "Treatment payment"
        } else {
            "Other income"
        };
        data.push(json!({
            "id": format!("payment-{}", int(row, "id")),
            "source": "payment",
            "direction": "Income",
            "category": category,
            "description": format!("Payment · {}", text(row, "receipt_number")),
            "patient_name": text(row, "patient_name"),
            "amount": text(row, "amount"),
            "method": text(row, "method"),
            "date": text(row, "entry_date"),
            "created_at": text(row, "created_at"),
        }));
    }

    let refunds = db::query!(
        r#"SELECT r.id, r.refund_number, op.receipt_number AS original_receipt_number, r.patient_id,
            p.full_name AS patient_name, r.amount::text AS amount, r.method, r.reason,
            to_char((r.created_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
            to_char(r.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
         FROM refunds r JOIN patients p ON p.id = r.patient_id JOIN payments op ON op.id = r.original_payment_id
         WHERE ({from}::text IS NULL OR (r.created_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
           AND ({to}::text IS NULL OR (r.created_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
         ORDER BY r.created_at DESC LIMIT 1000"#
    )
    .select()
    .await?;
    for row in &refunds {
        data.push(json!({
            "id": format!("refund-{}", int(row, "id")),
            "source": "refund",
            "direction": "Expense",
            "category": "Patient refund",
            "description": format!("Patient refund {} · original {} · {}", text(row, "refund_number"), text(row, "original_receipt_number"), text(row, "reason")),
            "patient_name": text(row, "patient_name"),
            "amount": text(row, "amount"),
            "method": text(row, "method"),
            "date": text(row, "entry_date"),
            "created_at": text(row, "created_at"),
        }));
    }

    if user.is_owner() {
        let expenses = db::query!(
            r#"SELECT e.id, e.expense_code, e.category, e.description, e.amount::text AS amount, e.method,
                to_char((e.spent_at AT TIME ZONE 'Africa/Cairo')::date, 'YYYY-MM-DD') AS entry_date,
                to_char(e.spent_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
             FROM expenses e
             WHERE ({from}::text IS NULL OR (e.spent_at AT TIME ZONE 'Africa/Cairo')::date >= {from}::date)
               AND ({to}::text IS NULL OR (e.spent_at AT TIME ZONE 'Africa/Cairo')::date <= {to}::date)
             ORDER BY e.spent_at DESC LIMIT 1000"#
        )
        .select()
        .await?;
        for row in &expenses {
            data.push(json!({
                "id": format!("expense-{}", int(row, "id")),
                "source": "expense",
                "direction": "Expense",
                "category": "Operating expense",
                "description": format!("{} · {}", text(row, "description"), text(row, "expense_code")),
                "patient_name": Value::Null,
                "amount": text(row, "amount"),
                "method": text(row, "method"),
                "date": text(row, "entry_date"),
                "created_at": text(row, "created_at"),
            }));
        }
    }

    data.sort_by(|a, b| {
        let left = a.get("created_at").and_then(Value::as_str).unwrap_or("");
        let right = b.get("created_at").and_then(Value::as_str).unwrap_or("");
        right.cmp(left)
    });

    Ok(Json(json!({ "data": data })))
}
