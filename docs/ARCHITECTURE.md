# Architecture

## Topology

```
Clinic LAN (no internet needed)
  Doctor PC (browser) ─┐
  Reception PCs (browser) ─┼─ HTTPS :443 ─> Caddy ─┬─ /            static SPA (frontend\dist)
  Staff phones (Expo app) ─┘                       ├─ /api/*       Laravel Rust API 127.0.0.1:8000
                                                   ├─ /broadcasting/* channel auth
                                                   └─ /app/*, /apps/*  Sockudo 127.0.0.1:6001
Mini PC (server, always on)
  Docker: postgres:17, redis:7, sockudo, caddy
  Windows processes: dentalpro-backend.exe (serve), queue:work, schedule:work
  Local disk: encrypted backups in backup\outbox
```

The doctor's PC never hosts production. The Mini PC is the only server.

## Backend (`rust/dentalpro-backend`)

- Framework: official Laravel Rust skeleton v0.4.0 (`laravel-rust = "=0.4.0"`), library crate `app`.
- API: all routes under `/api/v1`, mounted in the `web` group on purpose so the SPA uses the encrypted session cookie plus CSRF (`XSRF-TOKEN` cookie / `X-XSRF-TOKEN` header). There are no bearer tokens and no stateless `api` group.
- Roles: `doctor_owner` and `reception` only. Handlers call `require_staff` or `require_owner`; reactions are explicit `403`.
- Data access: raw `db::query!` SQL inside `db::transaction` blocks. Money uses `laravel::numeric::Decimal` (PostgreSQL `NUMERIC(14,2)`), never floats.
- Realtime: `ClinicNotification` event implements `Broadcast` on private channels. `notify()` writes an `outbox_events` row in the same transaction and dispatches the event; Laravel defers the broadcast and listener until the outermost commit. A `#[listener]` marks the outbox row published.
- Channel authorization (`src/routes/channels.rs`): nine private channels. Staff channels require an active staff account; `clinic.financial.owner`, `clinic.backups`, `clinic.system-health` require the owner.
- Commands: `migrate --force`, `db:seed`, `queue:work`, `schedule:work`, `key:generate --show`.

## Database

PostgreSQL only. Forward migrations live in `database/migrations/`:

1. `0001_01_01_000000_create_users_table.rs` (with role, is_active, last_login_at) + framework session/cache/job tables.
2. `2026_12_20_000100_create_clinic_tables.rs` – all clinic tables.
3. `2026_12_20_000200_add_dentalpro_integrity_guards.rs` – extensions, sequences, partial unique index for one owner, role check, appointment exclusion constraint, amount/ledger/closing checks, immutability triggers, refund-limit and closed-visit triggers, `patient_balances` and `payment_refund_balances` views.

See `docs/DATABASE_SCHEMA.md`.

## Realtime flow

1. Handler runs business writes, ledger rows, audit row, and `notify()` inside one transaction.
2. On commit, `ClinicNotification` is broadcast to the private channels and the outbox row is marked published.
3. Clients receive an event with `event_id`, `entity_type`, `entity_id`, `version`, `occurred_at` and reconcile by calling the API. Events are hints, never the source of truth.
4. If Sockudo was down, unpublished outbox rows can be replayed by the owner (`POST /api/v1/system/outbox/replay`).

## Web (`dentalpro-ui-redesign`)

- React 18, Vite 7, TypeScript, Tailwind, motion, zod + react-hook-form.
- Existing design and layout are kept.
- Authentication, owner setup, session restore, clinic settings, and logout use the real API (`src/LoginPage.tsx`, `src/lib/dentalpro-api.ts`, `src/App.tsx`).
- `src/lib/dentalpro-api.ts` is a typed client for every `/api/v1` endpoint.
- `src/lib/dentalpro-realtime.ts` connects Laravel Echo (`reverb`/Pusher connector + pusher-js) to Sockudo private channels with `/broadcasting/auth`.
- `src/lib/clinic-data.ts` is the clinic data adapter. It hydrates every screen from `/api/v1` (patients, appointments, visits, treatment plans, accounts, finance transactions, absences and cases, waiting list, contact logs, closings, documents, prescriptions, recall, lab, inventory and movements, sterilization, follow-ups), maps API records to the existing UI view models, and sends every write to the API before reloading the snapshot. Display codes (`PT-000001`, `APT-000001`, `VIS-…`, `PLAN-…`, `ABS-n`, `CASE-n`, `WL-n`, `DOC-n`, `INV-n`, `REC-n`, …) are the UI ids; numeric ids live in module-level maps.
- Realtime events are hints only: `subscribeToClinicChannels` triggers a debounced `loadAll()` reconcile. PostgreSQL is the only source of truth for records. Patient documents upload to the server's private local disk; the backend computes SHA-256 and serves downloads through an authenticated handler. Browser IndexedDB is not used for patient file storage.
- Added backend read/write endpoints used by the adapter: `GET /finance/accounts`, `GET /finance/transactions`, `GET /visits`, `PATCH /visits/{id}`, `GET /treatment-plans`, `GET /prescriptions`, `GET /documents`, `DELETE /documents/{id}`, `POST /absence-cases/{case_id}/replacement`, `GET /inventory/movements`, plus `discount` on plan update and the full waiting-list status view.
- Known limits: no manual "other income" endpoint (such an entry needs a registered patient and is stored as a patient payment); daily closing opening cash is sent as `0.00`; the closing lock is checked on the client; realtime needs the full LAN stack (Sockudo) to run.

## Mobile (`mobile`)

Expo Router app: Today, Appointments, Patients, Patient file (with payment collection), Finance (owner), More (sync queue, sign out). Session cookies live in SecureStore. A SQLite outbox stores requests made while offline with idempotency keys. See `docs/MOBILE_APP.md`.

## Offline deployment (`backend-offline-kit`)

Online preparation PC vendors crates, builds the backend, builds the SPA, exports Docker images, and writes a SHA-256 manifest. The Mini PC installs from that bundle. See `docs/OFFLINE_DEPLOYMENT.md`.
