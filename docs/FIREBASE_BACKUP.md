# Firebase / Cloud Backup

Firebase (Cloud Storage) is used for **encrypted backups only**. Live clinic data stays on the Mini PC in PostgreSQL. The LAN must work with no internet.

## What the backup contains

- `Backup-Now.ps1` runs `pg_dump --format=custom --no-owner --no-privileges` inside the `dentalpro-db` container.
- The dump is encrypted with AES-256-CBC and authenticated with HMAC-SHA256 using `backup\secrets\backup.key` (256-bit key).
- The file format is `DPBK1` + 16-byte IV + ciphertext + 32-byte MAC.
- The encrypted file and a JSON manifest are written to `backup\outbox\`:
  - `dentalpro-<UTC timestamp>.dump.enc` – encrypted dump.
  - `dentalpro-<UTC timestamp>.json` – plaintext SHA-256, ciphertext SHA-256, byte sizes, `upload_status`.
- The plan depends only on the key file, the container, and PowerShell; there are no remote calls.

## Offsite upload and retry queue

`Sync-Backups.ps1` uploads only encrypted files and manifests:

```powershell
.\Sync-Backups.ps1 -DestinationDir 'D:\Synced\DentalProBackups'      # synced folder or share
.\Sync-Backups.ps1 -GcsBucket 'my-clinic-backups'                     # Firebase/GCS via gcloud
```

- It checks the ciphertext SHA-256 against the manifest before upload.
- It skips a file already present at the destination and retries a failed upload up to three times.
- Local files stay in `backup\outbox` (newest 14 dumps).
- `-GcsBucket` requires the Google Cloud CLI (`gcloud`) with a service account that can write objects in that bucket. Set up the service account once on the Mini PC; the script does not prompt for credentials.

To mark a queued backup request as done in the API, run `Backup-Now.ps1` with owner credentials:

```powershell
.\Backup-Now.ps1 -ApiBase 'https://dentalpro.local' -Email 'owner@clinic.com' -Password '<owner password>'
```

The newest `queued` row in `backup_runs` is updated to `verified` with file name, SHA-256, and size. If the API is unavailable, the file is still created locally and the status stays unpushed; no false success is recorded.

## Checksum and verification

- Every backup has `plaintext_sha256` and `ciphertext_sha256`.
- The HMAC is verified during every restore or restore test; a damaged file or a wrong key fails with `Backup checksum (HMAC) failed`.

## Restore test (do this every month)

```powershell
.\Test-Restore.ps1
```

This decrypts the newest backup, restores it into a temporary database `dentalpro_restore_test`, prints table counts and constraint counts, and drops the temporary database. Production data is not touched.

## Real restore (disaster recovery)

```powershell
.\Restore-Backup.ps1 -BackupFile 'C:\DentalPro\backup\outbox\dentalpro-YYYYMMDD-HHMMSS.dump.enc'
```

Type `RESTORE` when prompted. The script decrypts with `backup\secrets\backup.key`, stops the API/worker/scheduler, drops and recreates the `dentalpro` database, restores the dump, and leaves the server stopped unless `-StartAfter` is given.

## Scheduled backup

`Register-Backup-Schedule.ps1` registers a daily Windows scheduled task for `Backup-Now.ps1`. Run `Sync-Backups.ps1` after it (same task command or a second task) when offsite upload is configured.

## Key management

- The backup key never leaves the server except as an offline copy in a safe.
- Without the key file, encrypted backups cannot be restored. Losing it is equivalent to losing the backups.
- Rotate the key by generating a new key file and starting a new backup chain; old backups remain tied to the old key.
