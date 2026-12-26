# ADR 0003: PostgreSQL money with an append-only ledger

## Status

Accepted

## Context

Clinic money (charges, payments, refunds, expenses, daily closings) must be auditable and must never lose or invent value. Reception collects payments; only the owner refunds, records expenses, and sees clinic-wide totals.

## Decision

- PostgreSQL is the only source of truth. Money columns are `NUMERIC(14,2)`; Rust uses `laravel::numeric::Decimal` parsed from strings.
- Payments, refunds, charges, ledger entries, finance transactions, expenses, closings, and audit rows are append-only. Triggers reject updates and deletes.
- Refunds are compensating entries tied to the original receipt. A trigger and the handler both enforce that total refunds never exceed the receipt amount.
- Charges are debits in `patient_ledger_entries`; payments are credits; refunds are debits. `patient_balances` derives the balance from the ledger.
- The server recalculates closing totals; database checks verify `expected_cash` and `variance`.
- Every payment and refund carries an idempotency key with a unique index.

## Consequences

- Corrections are new records, never edits.
- Treatment plan value is a quote and is not counted as collected money until invoiced and paid.
- A wrong closing cannot be edited; the owner reviews it with `daily_closing_reviews` and the gap is visible.
