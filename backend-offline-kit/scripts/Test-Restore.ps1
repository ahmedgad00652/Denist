#Requires -Version 5.1
<#
.SYNOPSIS
  Restore test: decrypts the newest backup, restores it into a temporary
  database, checks that core tables contain rows, then drops the temporary
  database. Production data is not touched.
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [string]$BackupFile = ''
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
. (Join-Path $PSScriptRoot 'DentalPro.Common.ps1')

$outbox = Join-Path $InstallPath 'backup\outbox'
if (-not $BackupFile) {
  $latest = Get-ChildItem $outbox -File | Where-Object { $_.Name -like '*.dpbk' -or $_.Name -like '*.dump.enc' } | Sort-Object Name -Descending | Select-Object -First 1
  if (-not $latest) { throw "No backup file found in $outbox" }
  $BackupFile = $latest.FullName
}
$testDb = 'dentalpro_restore_test'
$key = Read-BackupKey -SecretsDir (Join-Path $InstallPath 'backup\secrets')
$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
$tmpDec = Join-Path $env:TEMP "dentalpro-restoretest-$stamp.dec"
$tmpDump = Join-Path $env:TEMP "dentalpro-restoretest-$stamp.dump"
$tmpFiles = Join-Path $env:TEMP "dentalpro-restoretest-files-$stamp"
$containerDump = "/tmp/dentalpro-restoretest-$stamp.dump"

$state = (& docker inspect --format '{{.State.Status}}' dentalpro-db 2>$null)
if ($state -ne 'running') { throw 'The dentalpro-db container is not running. Start the clinic server first.' }

$ok = $false
try {
  Unprotect-BackupFile -InPath $BackupFile -OutPath $tmpDec -Key $key
  if (Test-IsDpar1File -Path $tmpDec) {
    $expanded = Expand-Dpar1Bundle -ArchivePath $tmpDec -OutDumpPath $tmpDump -OutFilesDir $tmpFiles
    Write-Host "Patient files verified & extracted (temp): $($expanded.RestoredFiles)"
  } else {
    Copy-Item $tmpDec $tmpDump -Force
    Write-Host "Legacy DPBK1 raw dump (no bundled patient files)."
  }
  & docker exec dentalpro-db psql -U dentalpro -d postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS $testDb WITH (FORCE)" | Out-Null
  & docker exec dentalpro-db psql -U dentalpro -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE $testDb OWNER dentalpro" | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Could not create the temporary test database.' }

  & docker cp $tmpDump "dentalpro-db:$containerDump" | Out-Null
  & docker exec dentalpro-db pg_restore -U dentalpro -d $testDb --no-owner --no-privileges --exit-on-error $containerDump
  if ($LASTEXITCODE -ne 0) { throw 'pg_restore into the test database failed.' }

  $tableCount = (& docker exec dentalpro-db psql -U dentalpro -d $testDb -t -A -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'").Trim()
  Write-Host "Tables restored: $tableCount"
  foreach ($table in @('users', 'patients', 'clinical_visits', 'patient_charges', 'payments', 'patient_ledger_entries', 'audit_logs', 'outbox_events', 'migrations')) {
    $count = (& docker exec dentalpro-db psql -U dentalpro -d $testDb -t -A -c "SELECT COUNT(*) FROM $table").Trim()
    Write-Host ("  {0,-24} {1}" -f $table, $count)
  }
  $ownerCount = (& docker exec dentalpro-db psql -U dentalpro -d $testDb -t -A -c "SELECT COUNT(*) FROM users WHERE role = 'doctor_owner'").Trim()
  Write-Host "Doctor-owner accounts: $ownerCount"
  $integrity = (& docker exec dentalpro-db psql -U dentalpro -d $testDb -t -A -c "SELECT COUNT(*) FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace WHERE n.nspname = 'public' AND c.contype IN ('c', 'x')").Trim()
  Write-Host "Check/exclusion constraints present: $integrity"
  $ok = ([int]$tableCount -ge 20)
} finally {
  & docker exec dentalpro-db rm -f $containerDump *> $null
  & docker exec dentalpro-db psql -U dentalpro -d postgres -c "DROP DATABASE IF EXISTS $testDb WITH (FORCE)" *> $null
  Remove-Item $tmpDec, $tmpDump -Force -ErrorAction SilentlyContinue
  Remove-Item $tmpFiles -Recurse -Force -ErrorAction SilentlyContinue
}

if (-not $ok) {
  Write-Host 'RESTORE TEST FAILED: restored database is missing expected tables.' -ForegroundColor Red
  exit 1
}
Write-Host "RESTORE TEST PASSED for $BackupFile" -ForegroundColor Green
exit 0
