# Database Schema

PostgreSQL 17, database `dentalpro`. All money columns are `NUMERIC(14,2)`; all timestamps are `timestamptz`. Business dates are evaluated in `Africa/Cairo`.

Migrations: `rust/dentalpro-backend/database/migrations/`.

## Identity and accounts

| Table | Key columns | Notes |
| --- | --- | --- |
| `users` | id, name, email (unique), password, role, is_active, last_login_at | `role IN ('doctor_owner','reception')`; partial unique index `users_single_doctor_owner` allows exactly one owner |
| `sessions`, `cache`, `jobs` | framework tables | created by `laravel::session::table!()`, `laravel::cache::tables!()`, `laravel::queue::tables!()` |

## Patients and appointments

| Table | Key columns | Notes |
| --- | --- | --- |
| `patients` | patient_code, full_name, phone, normalized_phone, email, birth_date, sex, address, emergency contacts, medical_history jsonb, allergies jsonb, medications jsonb, alerts, notes, is_archived | Reception and owner can create and update. Records are archived, never deleted. |
| `appointments` | appointment_code, patient_id, starts_at, ends_at, visit_type, status, notes, rescheduled_from_id, doctor_absence_id, previous_visit_id, version, idempotency_key | Statuses: pending, confirmed, checked_in, waiting, in_consultation, plan_sent, payment_pending, in_treatment, follow_up_needed, needs_reschedule, rescheduled, completed, cancelled, no_show. Exclusion constraint `appointments_no_overlap` stops double-booking the one doctor. |
| `doctor_absences` | starts_at, ends_at, reason, status | Owner creates absences; the server creates `absence_cases` for affected appointments. |
| `absence_cases` | absence_id, appointment_id, patient_id, status, new_appointment_id, notified_at, attempts, last_attempt_at | Closed only when a new appointment exists and the patient was notified. |
| `waitlist_entries` | patient_id, reason, priority, preferred_date, preferred_time, phone, status | Status: waiting, contacted, booked, removed. |
| `follow_up_requests` | visit_id, patient_id, previous_appointment_id, recommendation, earliest_date, status, booked_appointment_id | Created when the doctor closes a visit with `continue_treatment`. Reception books it. |

## Clinical records (append-only after closing)

| Table | Key columns | Notes |
| --- | --- | --- |
| `clinical_visits` | visit_code, patient_id, appointment_id, chief_complaint, examination, diagnosis, treatment_performed, teeth, surfaces, notes, recommendation, outcome, recommended_follow_up_from, status, closed_at | Trigger `clinical_visit_closed_immutable` blocks updates and deletes once `status = 'closed'`. |
| `visit_addenda` | visit_id, addendum, reason | Immutable. The only way to correct a closed visit. |
| `dental_chart_records` | patient_id, visit_id, chart_version, chart_data jsonb | One row per saved FDI odontogram version; immutable. |
| `prescriptions` | prescription_code, patient_id, visit_id, issue_date, diagnosis, general_instructions, status, approved_by, approved_at | Created as draft by the owner; approved only through `prescriptions_approve`. |
| `prescription_items` | prescription_id, medication, dose, frequency, duration, instructions | |
| `patient_documents` | patient_id, visit_id, document_type, title, original_name, private_storage_key, mime_type, size_bytes, sha256, uploaded_by | Metadata only. Files live in the private server folder, never in PostgreSQL or public web roots. |

## Money

| Table | Key columns | Notes |
| --- | --- | --- |
| `treatment_plans` | plan_code, patient_id, visit_id, status, subtotal, discount, minimum_deposit_percent, notes | A plan is a quote, not revenue. |
| `treatment_plan_items` | plan_id, description, tooth_code, surface_code, quantity, unit_price, discount, completed_quantity, status | |
| `patient_charges` | charge_code, patient_id, visit_id, appointment_id, treatment_plan_id, plan_item_id, charge_type, description, amount | Immutable. `charge_type` in consultation, treatment, other. Invoice of a plan item creates a charge once. |
| `payments` | receipt_number, patient_id, visit_id, treatment_plan_id, charge_id, amount, method, reference_number, notes, received_by, idempotency_key (unique) | Immutable. Methods: cash, card, instapay, bank_transfer, wallet, other. |
| `refunds` | refund_number, original_payment_id, patient_id, amount, reason, method, approved_by, created_by, idempotency_key (unique) | Immutable, owner-only. Trigger `refunds_within_original_payment` rejects any refund above the remaining amount of the original receipt. |
| `patient_ledger_entries` | patient_id, entry_type, source_table, source_id, debit, credit, description | Immutable. Charge = debit; payment = credit; refund = debit. Check `patient_ledger_one_side` allows one side only. |
| `finance_transactions` | entry_type, source_table, source_id, direction, amount, method, category, description, occurred_at | Immutable clinic cash book (payments in, refunds and expenses out). |
| `expenses` | expense_code, category, description, amount, method, paid_to, spent_at | Immutable, owner-only. |
| `daily_closings` | closing_date (unique), opening_cash, cash_collected, card_total, instapay_total, other_total, authorized_expenses, expected_cash, counted_cash, variance, notes, closed_by | Immutable snapshot. Checks enforce `expected_cash = opening_cash + cash_collected - authorized_expenses` and `variance = counted_cash - expected_cash`. |
| `daily_closing_reviews` | closing_id, reviewed_by, review_status, notes | Owner review; `review_status` approved or needs_attention. |

Derived views:

- `patient_balances(patient_id, balance_egp)` = SUM(debit - credit) over the ledger.
- `payment_refund_balances(payment_id, patient_id, receipt_number, original_amount, refunded_amount, refundable_remaining, derived_status)`.

## Operations

| Table | Key columns | Notes |
| --- | --- | --- |
| `recall_tasks` | patient_id, visit_id, due_date, reason, priority, status, notes | Status: Due, Contacted, Scheduled, Completed, Cancelled. |
| `contact_logs` | patient_id, appointment_id, absence_case_id, follow_up_request_id, channel, outcome, notes, attempt_at | Every call or message attempt is recorded, including failures. |
| `lab_cases` | case_code, patient_id, visit_id, restoration, tooth, material, shade, lab_name, sent_date, due_date, received_date, status, cost | Status: planned, sent, in_lab, received, fitted, remake, cancelled. |
| `inventory_items` | sku (unique), name, category, unit, reorder_level, is_active | |
| `inventory_lots` | item_id, lot_number, supplier, expiry_date, quantity_on_hand, unit_cost | Stock is never allowed below zero by the handler. |
| `inventory_movements` | lot_id, movement_type, quantity (signed), reason, patient_id, visit_id | Opening, usage, restock, adjustment, expired, waste, return, return_to_supplier. |
| `sterilization_cycles` | cycle_code, machine, cycle_started_at, cycle_ended_at, temperature_c, pressure_kpa, operator_name, load_description, chemical_indicator, biological_indicator, result, notes, reviewed_by | |

## Governance

| Table | Key columns | Notes |
| --- | --- | --- |
| `audit_logs` | actor_id, actor_role, action, resource_type, resource_id, after_data jsonb | Immutable append-only log. |
| `backup_runs` | backup_code, kind, file_name, sha256, destination, status, size_bytes, error_message, uploaded_at, verified_at, requested_by | Written by the owner action and updated by the host backup script with the real outcome. |
| `outbox_events` | event_name, entity_type, entity_id, entity_version, channels jsonb, payload jsonb, idempotency_key (unique), attempts, available_at, published_at, last_error | Transactional outbox for realtime broadcasts and replay. |

## Sequences

`patient_code_seq`, `appointment_code_seq`, `visit_code_seq`, `plan_code_seq`, `charge_code_seq`, `receipt_number_seq`, `refund_number_seq`, `expense_code_seq`, `prescription_code_seq`, `lab_case_code_seq`, `sterilization_code_seq`, `backup_code_seq`, `outbox_event_seq`, `document_key_seq`. Codes are generated as `PREFIX-000001`.
