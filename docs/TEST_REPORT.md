# Test Report

Date: 2026-12-20. Authoring machine: Windows, Node.js v26.15.0, npm 11.21.3 (no admin rights, no Docker).

## What ran and passed

### Local run of the backend + database + web UI (2026-12-20, second session)

Temporary user-level tools installed outside the project (`%TEMP%\dp-run`): Rust 1.100.1 (`stable-x86_64-pc-windows-gnu`), MinGW-w64 gcc 16.2 (WinLibs), PostgreSQL 17.7 portable (database `dentalpro`, port 5433, trust auth on 127.0.0.1), and `tooling/local-proxy.mjs` (Node: serves the SPA and proxies `/api/*` and `/broadcasting/*` to the API).

| Check | Command | Result |
| --- | --- | --- |
| Backend typecheck | `cargo check` | PASS (exit 0) after fixing 11 compile errors |
| Backend build | `cargo build` | PASS (exit 0), binary `target\debug\dentalpro-backend.exe` |
| Migrations on PostgreSQL 17.7 | `dentalpro-backend.exe migrate --force` | PASS: 7 migrations ran (6 original + `2026_12_20_000300_default_timestamps`), 42 tables, 2 views, 14 code sequences |
| Seeder | `dentalpro-backend.exe db:seed` | PASS (`clinic_settings` row exists) |
| Integration tests | `cargo test --test dentalpro -- --test-threads=1` against database `dentalpro_test` | PASS: 5 passed, 0 failed |
| Server start | `dentalpro-backend.exe` with local env | PASS: listens on `http://127.0.0.1:8000` |
| Health endpoint | `GET /up` through proxy | 200 |
| Setup flow | `GET /api/v1/setup/status` | `{"needs_setup":true}` then `false` after setup |
| Owner setup | `POST /api/v1/setup` | 200, role `doctor_owner`; second attempt 409 |
| Session | `POST /api/v1/login`, `GET /api/v1/me`, `POST /api/v1/logout` | 200 for owner and reception; `me` 401 after logout |
| Role guard | reception `GET /api/v1/finance/summary` | 403 |
| Patient + charge | `POST /api/v1/patients`, `POST /api/v1/patients/{id}/charges` | 200 (`PT-000001`, charge `200.00`) |
| Payment | `POST /api/v1/patients/{id}/payments` (`150.00`, cash, charge 1, key `live-pay-0001`) | 200, receipt `RC-000001`, balance `50.00` |
| Idempotency replay | same request again | 200, `idempotent_replay: true`, one payment row |
| Overpayment | `60.00` on `50.00` remaining | 422 "Payment exceeds the outstanding balance of the selected charge." |
| Refund | `100.00` (owner) | 200, refund `RF-000001`, balance `150.00` |
| Refund over remaining | `60.00` (remaining `50.00`) | 422 "Refund exceeds the remaining refundable amount on the original receipt." |
| Refund remainder | `50.00` | 200, refund `RF-000002`, balance `200.00` |
| Finance summary | `GET /api/v1/finance/summary` | collected `150.00`, refunds `150.00`, later `200.00` / `150.00` |
| Drawer preview | `GET /api/v1/finance/drawer` | 200 as reception |
| Dashboard | `GET /api/v1/dashboard` | 200 |
| Outbox | `outbox_events` rows | 6 events written; all 6 have `published_at` set (broadcast connection `log`, no Sockudo on this machine) |
| Browser login | Freebuff browser tab at `http://127.0.0.1:8080` | Login page rendered with real clinic name; `POST /api/v1/login` 200; workspace opened |

Errors found and fixed during this run:

1. `appointments.rs`, `visits.rs`: `db::query!` was given a named argument; replaced with a local variable.
2. `finance.rs`: `{4}` inside a SQL regex was read as a binding; braces doubled.
3. `patients.rs`: missing `require_staff` import.
4. `operations.rs`: `laravel::abort(422, msg)` takes one argument; changed to `laravel::abort_with`.
5. Integrity guards migration: the final query returned `QueryResult` instead of `()`; added `?; Ok(())`.
6. Integrity guards migration: `tstzrange(...)` is not immutable, so PostgreSQL rejected the GiST exclusion constraint. Changed to `tsrange(starts_at, ends_at, '[)')` (the columns are `timestamp without time zone`).
7. Tests: `db::query(` function calls changed to the `db::query!` macro; one `Option` unwrap fixed.
8. Timestamps: the schema builder's `timestamps()` has no default, so `created_at` was NULL and receipts reported `""`. Added migration `2026_12_20_000300_default_timestamps` (DEFAULT now() on all `created_at`/`updated_at` columns). Verified receipt now returns `"created_at":"2026-12-20T13:03:29Z"`.

### Web app (`dentalpro-ui-redesign`)

| Check | Command | Result |
| --- | --- | --- |
| Dependency install | `npm install --no-audit --no-fund` | PASS |
| Realtime dependency | `npm install pusher-js` | PASS |
| Typecheck | `npm run typecheck` | PASS (exit 0) |
| Production build | `npm run build` | PASS (exit 0; Vite warns one chunk is over 500 kB) |

### PowerShell deployment scripts (`backend-offline-kit/scripts`)

| Check | Result |
| --- | --- |
| Syntax parse of all 21 `.ps1` files (Windows PowerShell 5.1) | PASS (0 syntax errors) |

## What was NOT run

| Area | Status | Reason |
| --- | --- | --- |
| Docker Compose stack, Caddy, Sockudo | NOT RUN | No Docker on this machine; no admin rights |
| Sockudo WebSocket delivery and private channel auth in a browser | NOT RUN | Sockudo not started locally; broadcast used `log` |
| `tests/welcome.rs` | NOT RUN | Only `tests/dentalpro.rs` was executed |
| Offline bundle build (`Prepare-Online.ps1`) | NOT RUN | Needs Docker and Rust MSVC toolchain |
| Offline scripts end to end (install, start, backup, restore, sync) | NOT RUN | Needs Docker |
| Mobile app (`mobile/`) | INSTALLED AND TYPECHECKED; NOT RUN | Dependencies installed and `npm run typecheck` passed on 2026-12-21; no device/runtime test was performed |
| ESLint for the web app | NOT RUN | Typecheck and build were the checks used |

## Current workspace verification (2026-12-21)

| Check | Command / action | Result |
| --- | --- | --- |
| Web typecheck | `npm run typecheck` in `dentalpro-ui-redesign` | PASS |
| Web production build | `npm run build` in `dentalpro-ui-redesign` | PASS; existing large-chunk warning remains |
| Mobile dependency install | `npm install --no-audit --no-fund` in `mobile` | PASS; generated `mobile/package-lock.json` |
| Mobile typecheck | `npm run typecheck` in `mobile` | PASS |
| Backend test compilation | `cargo test --locked --test dentalpro --no-run` after private document upload changes | PASS |
| Backend integration tests | `cargo test --locked --test dentalpro -- --test-threads=1` against a fresh temporary PostgreSQL 17 cluster | PASS: 5 passed, 0 failed; temporary server stopped afterward |

The current workspace has no Docker executable or active PostgreSQL/Sockudo listener available, so no end-to-end service or LAN acceptance claim is added here. Mobile typecheck proves TypeScript consistency only; it does not prove Expo runtime behavior, device networking, secure cookie handling, or offline replay. The private document upload/download flow was compiled and typechecked but has not yet been exercised in a browser.
| Browser flows beyond login (patients, finance screens) | NOT RUN | See the gap below |

## Web clinic screen migration (2026-12-21)

| Check | Command / action | Result |
| --- | --- | --- |
| Backend build after new endpoints | `cargo build` | PASS (exit 0, pre-existing warnings only) |
| Backend start | `dentalpro-backend.exe` on `http://127.0.0.1:8000` | PASS |
| New endpoints as owner | `GET /finance/accounts`, `/finance/transactions`, `/visits`, `/treatment-plans`, `/prescriptions`, `/documents`, `/inventory/movements`, `/waitlist` | PASS (200 with PostgreSQL rows) |
| Web typecheck | `npm run typecheck` | PASS (exit 0) |
| Web production build | `npm run build` | PASS (exit 0) |
| Browser login (owner) | `http://127.0.0.1:8080` | 200; workspace loaded with 21 `/api/v1` GETs, all 200 |
| Data from PostgreSQL in UI | Dashboard after login | Patient count 1, collected EGP 200.00, expenses EGP 150.00 (matches DB); clinic name and doctor name from `/api/v1/settings` |
| Browser write | Booked an appointment for `Paying Patient` on 21 Dec 2026 09:00 | UI closed the modal, refetched, row saved in PostgreSQL (`APT-000001`, 07:00 UTC); test row deleted afterwards |

Not clicked in the browser: appointment move/cancel, visit notes and finish, absence rebooking, payments/refunds, waiting list, recall, prescriptions, lab, inventory, sterilization, daily closing, document upload. These paths were typechecked and code-reviewed only.

## Known incomplete work

- **Web clinic screens use the API (2026-12-21).** `src/lib/clinic-data.ts` hydrates every screen from `/api/v1` and sends mutations to the API. Patient document upload now persists binaries on the server's private local disk and downloads are session-authorized; this route is not yet browser-tested. Other limits: no manual "other income" endpoint; daily closing opening cash is `0.00`; closing lock is checked on the client; realtime is not exercised because Sockudo is not running locally. See ADR 0006.
- The mobile app typechecks, but Expo runtime, device networking, auth cookies and offline replay remain untested.
- No CSV importer script exists; see `DATA_MIGRATION.md`.
- `src/http/handlers/patients.rs` and `appointments.rs` still contain unused `PATIENT_SELECT` / `APPOINTMENT_SELECT` constants, and `Cargo.toml` lists unused `base64`, `chrono`, `sha2` dependencies (warnings only).

## Status levels

| Level | Web | Backend | Scripts | Mobile |
| --- | --- | --- | --- | --- |
| Source written | Yes | Yes | Yes | Yes |
| Build / typecheck tested | Yes (typecheck + build PASS) | Yes (cargo test compile + 5 integration tests PASS) | Syntax parse PASS | Yes (typecheck PASS) |
| Locally deployed | Partly: Node static proxy + local PostgreSQL, no Docker/Caddy/Sockudo | Yes: runs on 127.0.0.1:8000 with PostgreSQL 17.7 | No | No |
| Production verified | No | No | No | No |
## Daily clinic workflow verification — 2026-12-21

The PostgreSQL integration suite passed all 7 tests. The synthetic 20-patient
scenario registered each patient, checked them in, assigned numbers 1–20,
created and invoiced a treatment plan, and recorded consultation and deposit
payments. Ten patients paid cash and ten paid by Instapay.

| Result | EGP |
| --- | ---: |
| Cash collected | 3,500 |
| Instapay collected | 3,500 |
| Doctor cash withdrawal | 500 |
| Counted cash and expected cash | 3,000 |
| Closing variance | 0 |

The scenario uses API integration tests with synthetic data. It does not
represent 20 manual browser sessions. Browser checks covered first-run setup,
doctor settings, creation of a reception account, reception sign-in, the
drawer and the registration dialog. The initial screen review found that
seeded settings overrode first-run values and that reception account creation
had no UI. Both were corrected. The registration dialog also required a birth
date and unchecked arrival by default. The revised reception flow makes the
date optional and checks arrival by default.

Web typecheck and production build were run for the LAN interface. The build
reports a large JavaScript chunk. Live two-device LAN delivery through Sockudo
remains unverified.

### Browser acceptance day — 2026-12-21

Playwright ran the built web interface in two separate Chrome contexts against
an isolated PostgreSQL database. All 20 synthetic patients were registered,
numbered, selected by the doctor, quoted at EGP 800 with a minimum of EGP 200,
and charged EGP 150 for consultation plus EGP 200 for treatment. Ten paid cash
and ten paid by Instapay. The doctor selected patient 2 before patient 1, and
reception saw the consultation status without refreshing. The test checked
patient account payment methods and amounts, the drawer, a EGP 500 cash
withdrawal, and closing with EGP 3,000 counted cash. A separate manual
screen walkthrough covered setup, registration, treatment alternatives,
collection and the drawer. A rapid transition between collection forms exposed
a race while saving. Collection buttons now remain disabled until saving ends.

To repeat on Windows, build the backend with `cargo build --locked`, install web
dependencies with `npm ci`, and run `tooling/run-daily-clinic-e2e.ps1` with
`-PostgresPort` if needed. PostgreSQL client tools must be on PATH and Chrome
must be installed. The runner creates a uniquely named synthetic database,
retains it for inspection, and stops its temporary web and API processes.
Set `PGPASSWORD` if the local PostgreSQL instance requires a password.

The browser run used local polling for cross-session updates. Sockudo delivery,
two physical LAN devices, and production deployment remain unverified.

