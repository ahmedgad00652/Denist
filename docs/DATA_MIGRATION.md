# Data Migration

This guide describes how to move existing clinic records (paper, Excel, or an old program) into DentalPro.

## Principles

- PostgreSQL is the only target. Nothing is imported twice: use idempotency keys and check by phone and name before creating a patient.
- Money must be exact decimal text (`150.00`). Never import floats.
- Old balances become an opening charge (`charge_type: "other"`, description `Opening balance from previous system`) posted by the owner, not a fake payment. This keeps the ledger honest: the debt is visible, and later payments settle it.
- Clinical history from an old system is imported as closed visits only when the source has a clear date and text. Do not invent diagnoses.
- Do not import old user accounts. The owner creates the owner account through first-run setup and reception accounts in Settings.

## Supported import routes (API v1)

| Old data | API route | Notes |
| --- | --- | --- |
| Patients | `POST /api/v1/patients` | `full_name`, `phone` required; optional email, birth_date (`YYYY-MM-DD`), sex, address, emergency contacts, `medical_history`, `allergies`, `medications`, `alerts`, `notes`. Do not send `balance` or codes; the server assigns the patient code. |
| Opening balances | `POST /api/v1/patients/{id}/charges` (owner) | `charge_type: "other"`, `description`, `amount`. Creates the charge and ledger debit. |
| Old treatment plans (optional) | `POST /api/v1/patients/{id}/treatment-plans` (owner) | Items with `description`, `quantity`, `unit_price`, optional tooth and discount. Keep old plans as `draft`; invoice only when the clinic decides to collect. |
| Old appointments | `POST /api/v1/appointments` | Only future appointments. Past appointments are not imported. |
| Allergies and alerts | included in the patient create call | `allergies` is a JSON list, `medications` is a JSON list, `alerts` is plain text. |

`rust/dentalpro-backend/tests/dentalpro.rs` shows the exact request bodies the API accepts.

## Recommended procedure

1. **Prepare a clean sheet** (CSV or Excel) with one row per patient: full name, phone, optional email, birth date, sex, address, emergency contact, allergies, medications, alerts, notes, and opening balance.
2. **Normalize phones** to digits only (for example Egyptian numbers as `01XXXXXXXXX`). The server stores a normalized phone for search.
3. **Dry run:** review the sheet for duplicates by phone and name. Resolve duplicates before import.
4. **Import patients** in small batches (for example 20–50) as the owner or a reception account. After each batch, search the patient list by phone to confirm.
5. **Import opening balances** as the owner with the `other` charge type. Check the patient ledger shows the debit and the balance.
6. **Import future appointments** as reception, one day at a time, watching for overlap warnings (the one doctor cannot be double-booked).
7. **Record the cut-over time.** After cut-over, old systems are read-only.

## Mapping notes

| Old value | DentalPro value |
| --- | --- |
| Gender `M` / `F` | `male` / `female` (free text column; keep the old wording if needed) |
| Phone with spaces or dashes | digits only |
| Balance owed by patient | `other` charge |
| Credit balance (clinic owes patient) | Do not post a negative charge. Record it as a note for the owner and handle it with a refund or discount decision after review. |
| Old visit text | `clinical_visits` via `POST /api/v1/patients/{id}/visits` then close with `finish_treatment`; or keep as a document note if dates are unclear |

## Automation status

There is no finished CSV importer script in this delivery. The API routes above are complete and give the importer a stable target. A small script (for example a Node script using `dentalpro-api.ts` patterns) can call the API against the test server first, print the planned requests without sending them (dry run), then send them with an approval flag.

## Verification after migration

- Row counts: compare the source sheet count with `GET /api/v1/patients` total.
- Spot-check ten patients: name, phone, balance in the ledger.
- Confirm `audit_logs` shows the owner or reception account that created each record.
- Run `Backup-Now.ps1` immediately after migration and keep that backup.
