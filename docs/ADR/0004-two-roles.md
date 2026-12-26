# ADR 0004: Two roles only

## Status

Accepted

## Context

The clinic has one doctor who owns and manages the practice, and one or more receptionists. Earlier prototypes used role values `doctor` and `reception` in the browser and a `reception` default in the database.

## Decision

- Backend and database roles: `doctor_owner` and `reception`. There is no `admin` role, no multi-clinic concept, and no multi-doctor scheduling.
- Web and mobile map the server role to the existing display roles: `doctor_owner` → `doctor`, `reception` → `reception`.
- Protected actions are enforced in handlers: charges, refunds, expenses, finance summary, audit logs, backups, doctor absences, clinical notes, treatment plans, prescriptions, lab cases, recall creation, inventory changes, and account management are owner-only. Appointment booking, patient registration, payments, closings, contact logs, and sterilization logging are available to active staff.

## Consequences

- The partial unique index `users_single_doctor_owner` guarantees exactly one owner account.
- Reception sees balances and can collect payments, but not clinic-wide profit, expenses, or refunds.
