# DentalPro

Single-clinic dental practice system for one doctor-owner and one or more receptionists.

- **Server:** dedicated always-on Mini PC on the clinic LAN (never the doctor's workstation).
- **Clients:** doctor workstation, reception PCs, and the Expo mobile app, all on the clinic LAN.
- **Data:** PostgreSQL is the only source of truth. No browser storage is used for clinic records in the server setup.
- **Realtime:** self-hosted Sockudo (Pusher protocol) over private channels, published after each database commit.
- **Backup:** encrypted local dumps on the server plus an offsite upload queue. Backup only, never live data.

## Repository layout

| Path | What it contains |
| --- | --- |
| `rust/dentalpro-backend/` | Laravel Rust (beta 0.4.0) API, migrations, handlers, channel auth, tests |
| `dentalpro-ui-redesign/` | React + TypeScript + Vite clinic web app |
| `mobile/` | Expo React Native staff app source |
| `backend-offline-kit/` | Offline deployment: Docker Compose, Caddy, Sockudo config, PowerShell scripts |
| `docs/` | Architecture, schema, API, security, deployment, backup, mobile, test report, ADRs |
| `.agents/skills/` | Vendored Agent Skills used during development |
| `tooling/` | Skills lockfile and generator |

## Quick start (development)

1. Backend: install Rust 1.99+, PostgreSQL 17, Redis. Copy `rust/dentalpro-backend/.env.dentalpro.example` to `.env`, set `DATABASE_URL`, `APP_KEY`, `REVERB_*`.
2. Run `cargo run` in `rust/dentalpro-backend/`. The API listens on `127.0.0.1:8000`.
3. Frontend: `cd dentalpro-ui-redesign && npm install && npm run dev`. Point Vite at the API (same origin through Caddy in production).
4. First visit: open the app, complete the one-time owner setup, then add reception accounts in Settings.

## Delivery status

Read `docs/TEST_REPORT.md` for exactly what was run and what was not. In short:

- Web app: `npm install`, `npm run typecheck`, `npm run build` passed.
- Backend: source is complete; it was **not compiled or run** on the authoring machine (no Rust toolchain, no PostgreSQL, no Docker).
- PowerShell scripts: syntax-checked with the PowerShell parser; **not executed**.
- Mobile app: source written; **not installed, typechecked, or run**.
