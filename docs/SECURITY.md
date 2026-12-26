# Security

## Accounts and roles

- Two roles only: `doctor_owner` and `reception`. There is no admin role, no multi-clinic access, and no multi-doctor scheduling.
- The database enforces at most one `doctor_owner` (partial unique index) and only the two role values (check constraint).
- The owner creates reception accounts and can disable them. Disabled accounts are refused at login, and channel authorization requires `is_active`.
- Every handler checks the role on the server (`require_owner` / `require_staff`). Hiding a button in the UI is not a security control.

## Transport and sessions

- Caddy terminates HTTPS on the LAN with its internal CA. Port 80 redirects to HTTPS. The Sockudo WebSocket is reached through Caddy on 443 (`/app/*`).
- PostgreSQL, Redis, Sockudo, and the API bind to `127.0.0.1`. Only ports 80 and 443 are opened on the Windows firewall (Private profile).
- Sessions are stored in PostgreSQL and encrypted (`SESSION_ENCRYPT=true`). Mutating API calls require the CSRF token (`XSRF-TOKEN` cookie / `X-XSRF-TOKEN` header).
- Login is throttled to five attempts per minute per email and IP.
- First-run setup is public only while no owner exists. After that it returns `409`.

## Realtime

- Only private channels are used. Every channel has an authorization callback.
- Owner channels (`clinic.financial.owner`, `clinic.backups`, `clinic.system-health`) require the active owner.
- Events carry identifiers, entity type, version, and time only. No patient names, clinical text, or money amounts are broadcast; clients reload through the API.
- Events are dispatched only after the database transaction commits (framework deferred dispatch) and are recorded in `outbox_events` in the same transaction.

## Money integrity

- All money is `NUMERIC(14,2)` and `Decimal` in Rust; floats are never used.
- `payments`, `refunds`, `patient_charges`, `patient_ledger_entries`, `finance_transactions`, `expenses`, `daily_closings`, `audit_logs`, `visit_addenda`, and `dental_chart_records` are append-only. Triggers reject `UPDATE` and `DELETE`.
- Refunds are owner-only, reference the original receipt, and cannot exceed the remaining refundable amount (handler check plus trigger `refunds_within_original_payment`).
- Closed visits are immutable; corrections are reasoned addenda.
- Payments and appointment bookings accept idempotency keys. A repeated request with the same key returns the original result.
- The daily closing totals are recalculated by the server; database checks verify the expected-cash and variance formulas.

## Files and secrets

- Patient files are stored on the server in a private folder and never under the public web root. The API stores only metadata, a private key, and a SHA-256 digest.
- `deploy\.env` (database password, Sockudo key and secret) and `api\.env` (application key, credentials) are restricted with NTFS ACLs by `Install-Offline.ps1`.
- The backup encryption key (`backup\secrets\backup.key`) is restricted the same way. Without it backups cannot be restored. Keep an offline copy.
- No secret is returned to the browser. The browser receives only the public Sockudo app key in `realtime-config.json`.

## Offline and supply chain

- No CDN, remote fonts, or runtime downloads. The SPA is built into static files and served locally.
- Crates are vendored (`cargo vendor`), npm packages come from the lockfile, Docker images are exported as a tar archive, and the bundle ships with a SHA-256 manifest checked during install.

## Known limits (beta)

- Laravel Rust is beta 0.4.0. Audit the framework's security advisories before production use and keep the version pinned.
- The Sockudo publishing path reuses the framework's `reverb` (Pusher HTTP) connection because a `sockudo-laravel-rust` crate is not published. Validate it with `Test-LanRealtime.ps1` and the outbox replay tool.
- The web clinic screens still use browser storage (see ADR 0006). Do not store real patient data in the web app until those screens are wired to the API.
