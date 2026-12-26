# Offline Deployment

## Hardware and topology

- **Server:** dedicated always-on Mini PC on the clinic LAN, with Docker Desktop for Windows, wired Ethernet preferred. It is the only machine that runs PostgreSQL, Redis, Sockudo, Caddy, and the API.
- **Clients:** doctor PC, reception PCs (browsers), staff phones (Expo app). The doctor PC must never host production.
- No internet access is required at runtime.

## Build the offline bundle (online PC)

Requirements on the online preparation PC: Windows with PowerShell 5.1+, Rust 1.99+ (`rustup`), Node.js 22+ with npm, Docker.

```powershell
cd backend-offline-kit\scripts
.\Prepare-Online.ps1
```

The script runs:

1. `Build-Backend-Offline.ps1` – `cargo vendor --locked vendor`, writes `.cargo\config.toml`, `cargo build --release --locked --offline`, copies `dentalpro-backend.exe` and migrations into `offline-bundle\api`.
2. `Prepare-Npm-Offline.ps1` – `npm ci`, `npm run typecheck`, `npm run build`, copies `dist` into `offline-bundle\frontend\dist`.
3. `Save-Docker-Images.ps1` – pulls and tags `postgres:17-alpine`, `redis:7-alpine`, `ghcr.io/sockudo/sockudo:latest`, `caddy:2-alpine` as `dentalpro/*-offline` and saves `docker\docker-images.tar` with digests in `images.txt`.
4. Copies `deploy`, `scripts`, `docs`, `backup`, `.agents\skills`, and `tooling\skills-lock.json`.
5. Writes `bundle-info.txt` and `manifest.sha256` (SHA-256 of every file).

Copy the entire `offline-bundle` folder to the Mini PC (USB drive or LAN).

## Install on the Mini PC (offline)

1. Install Docker Desktop for Windows and start it.
2. Open PowerShell **as Administrator** in the bundle's `scripts` folder.
3. Run:

```powershell
.\Install-Offline.ps1
```

The script verifies the manifest, loads the Docker images, copies files to `C:\DentalPro`, generates fresh secrets (`deploy\.env`, `api\.env` with `APP_KEY`, `realtime-config.json`), creates the backup key, adds `127.0.0.1 dentalpro.local` to the hosts file, opens private-network TCP 80/443, and restricts NTFS permissions on secret files.

4. Start the server:

```powershell
.\Start-Clinic.ps1
```

This starts the containers, waits for PostgreSQL, exports the Caddy local root certificate to `C:\DentalPro\certificates\DentalPro-Local-Root.crt`, trusts it on the server, runs `migrate --force`, starts the API, queue worker, and scheduler, and waits for `/up`.

5. On each client PC: copy `DentalPro-Local-Root.crt` and install it as a Trusted Root Certification Authority. Add `127.0.0.1`? No: add `<Mini PC IP> dentalpro.local` to the client hosts file.
6. Open `https://dentalpro.local` and finish the one-time owner setup.

## Server layout (`C:\DentalPro`)

| Path | Content |
| --- | --- |
| `api\` | `dentalpro-backend.exe`, `.env`, `storage\app\private`, `database\migrations` |
| `frontend\dist\` | SPA build and `realtime-config.json` |
| `deploy\` | `docker-compose.yml`, `Caddyfile`, `sockudo.toml`, `.env` |
| `backup\` | `outbox\` (encrypted dumps), `secrets\backup.key` |
| `certificates\` | exported local root certificate |
| `logs\`, `run\` | process logs and PID files |
| `scripts\` | all operational scripts |

## Operations

| Task | Script |
| --- | --- |
| Start | `Start-Clinic.ps1` |
| Stop (keeps data volumes) | `Stop-Clinic.ps1` |
| Update from a new bundle | `Update-Clinic.ps1` (pre-update backup, rollback copy, restart with migrations) |
| Health check | `Test-ClinicHealth.ps1` |
| Backup now | `Backup-Now.ps1` |
| Restore test (safe, temporary DB) | `Test-Restore.ps1` |
| Real restore (replaces data) | `Restore-Backup.ps1` (asks to type `RESTORE`; `-Force` skips) |
| Offsite upload | `Sync-Backups.ps1 -DestinationDir <folder>` or `-GcsBucket <bucket>` |
| LAN and realtime smoke test | `Test-LanRealtime.ps1 -Email <owner email> -Password <password>` |
| Scheduled backup | `Register-Backup-Schedule.ps1` |
| Autostart after reboot | `Install-Server-Autostart.ps1` |

## Ports and firewall

- Inbound on the Mini PC: TCP 80 and 443 (Private profile) only.
- Bound to `127.0.0.1`: API 8000, PostgreSQL 5432, Redis 6379, Sockudo 6001. Caddy reaches Sockudo and the API inside the stack; browsers reach Sockudo only through `wss://dentalpro.local/app/...`.

## Important checks after install

1. `Test-ClinicHealth.ps1` returns 0 with every check PASS.
2. `Test-LanRealtime.ps1` passes for an owner login and a reception login (reception is refused the owner channel).
3. `Backup-Now.ps1` writes a `.dump.enc` file, then `Test-Restore.ps1` passes.
4. Copy `backup\secrets\backup.key` to safe offline storage.
5. Change the Windows password of the server account and keep it private.
