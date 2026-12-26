# DentalPro Implementation Status

Last reconciled: 2026-12-21

This file summarizes repository evidence against the acceptance checklist supplied in `DentalPro_End_to_End_Workflows_and_Acceptance_Checklist_AR.md`. A source file or route is not proof that an acceptance scenario passed. See [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) for the dated command and runtime evidence.

## Current assessment

DentalPro has a substantial Laravel Rust 0.4.0 backend, PostgreSQL schema and handlers, a React web client connected to the API, an Expo mobile source app, and an offline deployment preparation kit. It is **not production ready**. Live LAN deployment, Sockudo authorization/delivery, mobile validation, full backup restore, and several end-to-end workflows remain unverified.

## Phase status

| Phase | State | Evidence and remaining work |
| --- | --- | --- |
| 1. Repository, skills, architecture | Mostly complete | Architecture and skills audit exist. Requirements have been reconciled here. The supplied Arabic checklist remains the acceptance source. |
| 2. Backend, schema, authentication | Source complete; local checks passed | Laravel Rust 0.4.0, PostgreSQL migrations, sessions, setup, owner/reception roles, routes and integration tests are documented in `docs/TEST_REPORT.md`. Production deployment and security review remain. |
| 3. Patients, visits, chart, appointments, queue, absences | Source complete; partial browser verification | The browser verified appointment creation and a 20-patient arrival queue. Clinical documentation, absence and rescheduling flows still need end-to-end verification. |
| 4. Plans, payments, ledger, receipts, drawer | Source complete; partial browser verification | Payment idempotency, balance limits, refunds and role guard have recorded runtime evidence. The browser verified treatment quotes, collections, doctor withdrawals and daily closing. Other-income policy and broader finance acceptance remain open. |
| 5. Prescriptions, files, recall, lab, inventory, sterilization | Source complete; partial verification | Routes and screen adapters exist. Prescription approval is owner-restricted in the API. Patient file upload now goes to the server's private local disk, hashes are computed server-side, and authorized users download through an authenticated endpoint. Web typecheck/build and backend integration tests pass. The document upload/download browser flow is not yet exercised. |
| 6. Sockudo realtime and recovery | Not accepted | Client, private channels and outbox source exist. Runtime tests used the log broadcaster; Sockudo, Protocol V2 capability-token compatibility and unauthorized-subscription rejection have not been verified. |
| 7. Expo mobile | Source typechecked; runtime unverified | Installed dependencies and `npm run typecheck` passed on 2026-12-21. Screens, SecureStore session handling and SQLite request queue are present. Cookie/session behavior and safe replay still need device testing. |
| 8. Encrypted backup and restore | Source written; unverified | Scripts and runbooks exist. Full encrypted database plus private-file backup, cloud outbox upload, checksum validation and restore to a temporary database have not been run. |
| 9. Deployment and offline bundle | Preparation source exists; unverified | Compose, Caddy and Windows scripts exist. Deployment, autostart, TLS trust, firewall, clean offline bundle install and restart behavior have not been exercised. |
| 10. Full acceptance and handover | Incomplete | Existing tests cover a subset. There is no full two-client LAN run, scale measurement, or complete acceptance report. |

## Confirmed evidence

- Backend `cargo check`, `cargo build`, seven PostgreSQL migrations, seeding and five integration tests passed in the environment described in `docs/TEST_REPORT.md`.
- The web app typecheck and production build passed. Browser evidence confirms server-backed login/dashboard and one appointment write.
- PowerShell deployment scripts passed syntax parsing, but were not run as a deployment.
- No claim is made here that production, mobile, realtime, offline operation, backup/restore or the full acceptance checklist passed.

## Priority work to reach acceptance

1. Exercise document upload/download from two browser clients and verify the private disk location and SHA-256 against the uploaded bytes.
2. Fix and test cash drawer opening balance and enforce closing locks on the server; decide and implement the clinic's other-income policy.
3. Run the omitted browser flows against PostgreSQL and add focused acceptance coverage for clinical records, appointments, finance, and operations.
4. Bring up Sockudo and validate the documented capability-token/private-channel flow with authorized and unauthorized users, reconnect and event-driven reconciliation.
5. Exercise the Expo app on a device, including offline queue replay and authentication expiry (source TypeScript check now passes).
6. Execute backup, checksum and restore drills, then test the complete offline deployment on the target OS/CPU and two LAN clients with WAN disconnected.
7. Measure the requested data volumes and concurrent clients; record actual latency and resource use rather than estimates.

## Reporting rule

Only mark checklist items complete when the corresponding implementation and acceptance evidence exist. Update this file and `docs/TEST_REPORT.md` after each verification session, with commands, environment, outcome and remaining limitations.
## Daily reception and doctor workflow

Daily arrival numbers, consultation charges, treatment quotes with a minimum
payment, reception collections, Instapay and doctor withdrawals are implemented.
The closing form accepts opening cash and the server calculates the expected
cash after withdrawals. Reception account creation is available in settings.

Seven PostgreSQL integration tests passed. A Playwright run completed a
20-patient day in separate doctor and reception Chrome sessions, including
cash and Instapay collections, a doctor withdrawal and daily closing.
The screens were also reviewed manually. Physical LAN and Sockudo delivery
remain unverified. See `docs/TEST_REPORT.md` for evidence and repeat instructions.

