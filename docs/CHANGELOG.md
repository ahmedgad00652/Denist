# Changelog

## 0.1.1 — 2026-12-21

### Web (`dentalpro-ui-redesign`)

- Clinic screens moved from `localStorage`/`BroadcastChannel` to `/api/v1`. New adapter `src/lib/clinic-data.ts` hydrates all slices from the API, maps API records to the existing UI view models, and sends every mutation to the API before reloading the snapshot.
- `src/App.tsx` no longer reads or writes clinic records in browser storage; realtime events are hints that trigger a reconcile. Clinic settings load from `/api/v1/settings` after login and are saved through it.
- Patient document binaries stay in IndexedDB; metadata and SHA-256 are registered on the server.
- Typecheck and production build pass.

### Backend (`rust/dentalpro-backend`)

- Added `GET /api/v1/finance/accounts`, `GET /api/v1/finance/transactions`, `GET /api/v1/visits`, `PATCH /api/v1/visits/{id}`, `GET /api/v1/treatment-plans`, `GET /api/v1/prescriptions`, `GET /api/v1/documents`, `DELETE /api/v1/documents/{id}`, `POST /api/v1/absence-cases/{case_id}/replacement`, `GET /api/v1/inventory/movements`.
- Treatment plan update accepts `discount`; waiting-list index returns waiting, contacted, booked and removed entries.

## 0.1.0 — 2026-12-20

### Backend (`rust/dentalpro-backend`)

- Added Laravel Rust v0.4.0 backend with `/api/v1` routes on the session/CSRF `web` group.
- Added clinic tables and integrity guards: one owner index, role check, appointment overlap exclusion, money checks, immutable money/audit/clinical rows, refund limit trigger, closed-visit protection, `patient_balances` and `payment_refund_balances` views.
- Added handlers for auth/setup, accounts, patients, charges, ledger, appointments, waiting list, absences, follow-up requests, clinical visits, addenda, odontogram versions, treatment plans, prescriptions, documents metadata, recall, contact logs, lab cases, inventory movements, sterilization cycles, payments, refunds, finance summary, expenses, daily closings, audit logs, backups, outbox replay, settings, and dashboard.
- Added transactional outbox `ClinicNotification` event, post-commit broadcast, and `mark_outbox_published` listener.
- Added nine private channel authorizations.
- Added integration tests in `tests/dentalpro.rs` (not yet executed).
- Seeder no longer creates demo users; it only ensures the clinic settings row.

### Web (`dentalpro-ui-redesign`)

- Real login, one-time owner setup, logout, session restore, and clinic settings through the API.
- Typed API client for all endpoints (`src/lib/dentalpro-api.ts`) with CSRF handling and one retry on token mismatch.
- Realtime client now uses Laravel Echo with the Pusher/`reverb` connector and `pusher-js` against Sockudo private channels.
- Added `pusher-js` dependency; `package-lock.json` created.
- Typecheck and production build pass. Clinic data screens still use browser storage (migration in progress).

### Mobile (`mobile`)

- New Expo Router app source: boot, login/setup, Today, Appointments, Patients, Patient file with payment collection, owner Finance, More.
- SecureStore session cookies and SQLite offline outbox with idempotency keys.

### Offline kit (`backend-offline-kit`)

- New deployment files for PostgreSQL 17, Redis 7, Sockudo, and Caddy with the API on the host.
- New and rewritten scripts: `Prepare-Online`, `Build-Backend-Offline`, `Prepare-Npm-Offline`, `Save-Docker-Images`, `Load-Docker-Images`, `Install-Offline`, `Start-Clinic`, `Stop-Clinic`, `Update-Clinic`, `Test-ClinicHealth`, `Test-LanRealtime`, `Backup-Now`, `Restore-Backup`, `Test-Restore`, `Generate-Backup-Keys`, `Sync-Backups`, and shared `DentalPro.Common.ps1`.
- Encrypted backup format `DPBK1` (AES-256-CBC + HMAC-SHA256) with manifests and restore test.

### Documentation

- Added README, architecture, database schema, API documentation, security, six ADRs, offline deployment, backup, mobile, data migration, skill usage, skills audit, and this changelog.
