# API Documentation

Base path: `/api/v1` on the clinic origin (`https://dentalpro.local`).

- Requests send the session cookie. Mutating requests must also send `X-XSRF-TOKEN` with the value of the `XSRF-TOKEN` cookie (the web client does this; scripts use `DentalPro.Common.ps1`).
- Responses are JSON. Errors use the framework shape `{ "message": "..." }` with status `401` (no session), `403` (wrong role or disabled account), `404`, `409` (conflict), `422` (validation or business rule), `429` (login throttle).
- Timestamps are ISO-8601 UTC strings. Money values are decimal strings.
- Routes are registered in `rust/dentalpro-backend/src/routes/api.rs`.

## Public

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Liveness and database check (`status`, `database`, `time_utc`). `503` when the database is down. |
| GET | `/setup/status` | `{ needs_setup, clinic_name }` |
| POST | `/setup` | One-time owner creation: `name`, `email`, `password` (min 12), `clinic_name`, `doctor_name?`, `consultation_fee?`. Signs the owner in. Refused after the owner exists. |
| POST | `/login` | `email`, `password`. Throttled to 5 attempts per minute. Disabled accounts get `403`. |

## Session and accounts

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| POST | `/logout` | staff | Ends the session and audits it. |
| GET | `/me` | staff | Current user. |
| GET | `/dashboard` | staff | Today's counts: appointments, waiting list, pending follow-ups, absence cases, recalls due, today's collections, drawer closed, low stock, open visits. |
| GET | `/settings` | staff | Clinic settings. |
| PATCH | `/settings` | owner | Update clinic name, doctor name, phone, address, consultation fee. |
| GET | `/users` | owner | List accounts. |
| POST | `/users` | owner | Add a receptionist: `name`, `email`, `password`, `role: "reception"`. |
| DELETE | `/users/{id}` | owner | Disable a receptionist account. The owner cannot disable themself. |

## Patients

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/patients?q=&page=&per_page=` | staff | Search by name, code, or normalized phone. Archived patients are excluded. |
| POST | `/patients` | staff | Create patient (`full_name`, `phone`, optional email, birth_date, sex, address, emergency contacts, medical_history, allergies, medications, alerts, notes). |
| GET | `/patients/{id}` | staff | Patient with current balance. |
| PATCH | `/patients/{id}` | staff | Update patient fields. |
| POST | `/patients/{id}/charges` | owner | Create charge: `charge_type` (consultation, treatment, other), `description`, `amount`, optional visit/appointment/plan links. Writes a ledger debit and finance charge. |
| GET | `/patients/{id}/ledger` | staff | Balance, totals, ledger entries. |

## Clinical records and treatment plans

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/patients/{id}/visits` | staff | Visits with addenda. |
| POST | `/patients/{id}/visits` | owner | Start a visit (chief complaint, examination, diagnosis, treatment performed, teeth, surfaces, notes, recommendation, optional `appointment_id`). |
| POST | `/visits/{id}/close` | owner | `outcome`: `finish_treatment` or `continue_treatment`. Continue requires `recommendation` and `recommended_follow_up_from` at least 5 days ahead; creates a follow-up request for reception. Appointment status becomes `completed` or `follow_up_needed`. |
| POST | `/visits/{id}/addenda` | owner | `addendum`, `reason`. Only for closed visits. |
| GET | `/patients/{id}/chart` | staff | Latest odontogram version. |
| PUT | `/patients/{id}/chart` | owner | Save a new immutable `chart_data` version (optional `visit_id`). |
| GET | `/patients/{id}/treatment-plans` | staff | Plans with items, totals, paid amount. |
| POST | `/patients/{id}/treatment-plans` | owner | Create plan with items. Server computes subtotal and checks discounts. Plan is a quote, not revenue. |
| PATCH | `/treatment-plans/{id}` | owner | Update `status` (draft, approved, in_progress, completed, cancelled), `minimum_deposit_percent`, `notes`. |
| PATCH | `/treatment-plan-items/{id}` | owner | Update item `status` (planned, in_progress, completed, postponed, cancelled) or `completed_quantity`. |
| POST | `/treatment-plans/{id}/invoice` | owner | Turn each not-yet-invoiced item into a patient charge and ledger debit. |

## Prescriptions and documents

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/patients/{id}/prescriptions` | staff | List prescriptions with items. |
| POST | `/patients/{id}/prescriptions` | owner | Draft prescription: `diagnosis`, `general_instructions?`, `issue_date?`, `visit_id?`, `items[]` (`medication`, `dose`, `frequency`, `duration`, `instructions?`). |
| POST | `/prescriptions/{id}/approve` | owner | Approve a draft prescription. |
| GET | `/patients/{id}/documents` | staff | List document metadata (`visit_id?` filter). |
| POST | `/patients/{id}/documents` | owner | Multipart upload: `file` (required, max 15 MB), `document_type`, `title`, `notes?`, `visit_id?`. The server stores the binary on its private local disk and computes MIME type, size, and SHA-256. |
| GET | `/documents/{id}/download` | staff | Download the private document after session authorization. |

## Appointments, waiting list, absences, follow-ups

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/appointments?from=&to=&date=&status=&patient_id=` | staff | List appointments. |
| POST | `/appointments` | staff | Book: `patient_id`, `starts_at`, `ends_at`, `visit_type`, `notes?`, `idempotency_key?`. Rejected on overlap, doctor absence, or invalid range. |
| PATCH | `/appointments/{id}` | staff | Update times, visit type, notes, or `status` (14 allowed statuses). Bumps `version`. |
| POST | `/appointments/{id}/cancel` | staff | Cancel with optional `reason` and `idempotency_key`. |
| GET | `/waitlist` | staff | Waiting list entries. |
| POST | `/waitlist` | staff | Add entry (`patient_id`, `reason`, `priority` urgent/soon/flexible, optional preferred date/time/phone/notes). |
| GET | `/waitlist/suggestions?from=&to=` | staff | Ordered waiting entries for freed slots. |
| PATCH | `/waitlist/{id}` | staff | Status: waiting, contacted, booked, removed. |
| GET | `/absences` | staff | Doctor absences. |
| POST | `/absences` | owner | Create absence: `starts_at`, `ends_at`, `reason`. Affected appointments become `needs_reschedule` and get absence cases. |
| GET | `/absences/{absence_id}/cases` | staff | Absence cases for one absence. |
| POST | `/absence-cases/{case_id}/contact` | staff | Record contact: `channel`, `outcome` (notified, no_answer, declined, reschedule_requested), `notes?`, `new_appointment_id?`. |
| GET | `/follow-ups?status=` | staff | Follow-up requests from closed visits. |
| POST | `/follow-ups/{id}/book` | staff | Book a follow-up (`starts_at`, `ends_at`, `visit_type?`, `idempotency_key?`) and link the new appointment. |

## Finance

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| POST | `/patients/{id}/payments` | staff | Record payment: `amount`, `method`, `charge_id?`, `treatment_plan_id?`, `visit_id?`, `reference_number?`, `notes?`, `idempotency_key` (required, 8–120 chars). Same key returns the original receipt with `idempotent_replay: true`. Payment cannot exceed the remaining amount of the selected charge. |
| POST | `/payments/{payment_id}/refunds` | owner | Refund: `amount`, `reason`, `method?`, `idempotency_key`. Cannot exceed the remaining refundable amount of that receipt. |
| GET | `/finance/summary?from=&to=` | owner | Collected (total, cash, non-cash, consultation, treatment), charged (consultation, treatment, other), refunds, expenses, outstanding total, by method, collections by day. |
| GET | `/finance/expenses?from=&to=` | owner | List expenses. |
| POST | `/finance/expenses` | owner | Record expense: `category`, `description`, `amount`, `method?`, `paid_to?`, `spent_at?`. |
| GET | `/finance/drawer?from=YYYY-MM-DD` | staff | Live drawer preview for a date. |
| GET | `/finance/closings?from=&to=` | staff | List closings; reception sees only their own. |
| POST | `/finance/closings` | staff | Close the drawer: `closing_date?`, `opening_cash`, `counted_cash`, `notes?`. Server recomputes all totals. One closing per date. |
| POST | `/finance/closings/{id}/review` | owner | `review_status`: approved or needs_attention, `notes?`. |

## Operations

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/recall-tasks?status=` | staff | List recall tasks. |
| POST | `/recall-tasks` | owner | Create recall: `patient_id`, `due_date`, `reason`, `priority?` (Routine, Urgent, High), `visit_id?`, `notes?`. |
| PATCH | `/recall-tasks/{id}` | staff | Update status or notes. |
| GET | `/contact-logs?patient_id=` | staff | List contact attempts. |
| POST | `/contact-logs` | staff | Record contact: `patient_id`, `channel`, `outcome`, optional appointment/absence case/follow-up links, `notes?`. |
| GET | `/lab-cases?status=` | staff | List lab cases. |
| POST | `/lab-cases` | owner | Create lab case. |
| PATCH | `/lab-cases/{id}` | owner | Update status, dates, cost, notes. |
| GET | `/inventory` | staff | Items with lots, on-hand total, low-stock flag. |
| POST | `/inventory/items` | owner | Create item (`sku`, `name`, `category`, `unit?`, `reorder_level?`). |
| POST | `/inventory/lots` | owner | Add lot with opening stock. |
| POST | `/inventory/lots/{lot_id}/movements` | owner | `movement_type`, `quantity`, `reason?`, `patient_id?`, `visit_id?`. Stock cannot go negative. |
| GET | `/sterilization-cycles` | staff | List cycles. |
| POST | `/sterilization-cycles` | staff | Log a cycle. |
| PATCH | `/sterilization-cycles/{id}` | owner | Record results (chemical/biological indicator, result pass/fail/pending) and reviewer. |

## Owner system views

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/system/health` | owner | Outbox backlog, last publish time, last backup run. |
| POST | `/system/outbox/replay` | owner | Re-broadcast unpublished outbox rows (max 100). |
| GET | `/audit-logs?action=&resource_type=&from=&to=` | owner | Latest 500 audit rows. |
| GET | `/backups` | owner | Latest 100 backup runs. |
| POST | `/backups` | owner | Queue a backup request (`kind?`: manual, local, scheduled, offsite). |
| PATCH | `/backups/{id}` | owner | Record the real outcome reported by the host backup script: `status` (queued, running, completed, failed, verified), `file_name?`, `sha256?`, `size_bytes?`, `destination?`, `error_message?`. |

## Broadcasting authorization

`POST /broadcasting/auth` (from Laravel Echo) authorizes private channel subscriptions. Guests and unregistered channels receive `403`.

Private channels: `clinic.dashboard`, `clinic.reception`, `clinic.appointments`, `clinic.waiting-list`, `clinic.patient.{patient_id}`, `clinic.inventory` (active staff); `clinic.financial.owner`, `clinic.backups`, `clinic.system-health` (active owner).
