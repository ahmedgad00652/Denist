#Requires -Version 5.1
<#
.SYNOPSIS
  Restores an encrypted backup over the live clinic database.
  Requires the matching backup.key. This REPLACES all current clinic data.
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [string]$StoragePath = '',
  [string]$BackupFile = '',
  [switch]$Force,
  [switch]$StartAfter
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
. (Join-Path $PSScriptRoot 'DentalPro.Common.ps1')

if (-not $StoragePath) { $StoragePath = Join-Path $InstallPath 'storage\app\private' }
$outbox = Join-Path $InstallPath 'backup\outbox'
if (-not $BackupFile) {
  $latest = Get-ChildItem $outbox -File | Where-Object { $_.Name -like '*.dpbk' -or $_.Name -like '*.dump.enc' } | Sort-Object Name -Descending | Select-Object -First 1
  if (-not $latest) { throw "No backup file found in $outbox" }
  $BackupFile = $latest.FullName
}
if (-not (Test-Path $BackupFile)) { throw "Backup file not found: $BackupFile" }

if (-not $Force) {
  Write-Warning 'This will REPLACE every patient, visit, payment and audit row in the dentalpro database (and restore patient files).'
  $answer = Read-Host "Type RESTORE to continue"
  if ($answer -ne 'RESTORE') { Write-Host 'Restore cancelled.'; exit 1 }
}

$key = Read-BackupKey -SecretsDir (Join-Path $InstallPath 'backup\secrets')
$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
$tmpDec = Join-Path $env:TEMP "dentalpro-restore-$stamp.dec"
$tmpDump = Join-Path $env:TEMP "dentalpro-restore-$stamp.dump"
$containerDump = "/tmp/dentalpro-restore-$stamp.dump"

try {
  Unprotect-BackupFile -InPath $BackupFile -OutPath $tmpDec -Key $key
  if (Test-IsDpar1File -Path $tmpDec) {
    $expanded = Expand-Dpar1Bundle -ArchivePath $tmpDec -OutDumpPath $tmpDump -OutFilesDir $StoragePath
    Write-Host "Restored $($expanded.RestoredFiles) patient file(s) to $StoragePath" -ForegroundColor Green
  } else {
    Copy-Item $tmpDec $tmpDump -Force
    Write-Warning 'Legacy DPBK1 raw dump: patient files were not bundled in this archive.'
  }

  & (Join-Path $PSScriptRoot 'Stop-Clinic.ps1') -InstallPath $InstallPath -KeepContainers
  $state = (& docker inspect --format '{{.State.Status}}' dentalpro-db 2>$null)
  if ($state -ne 'running') { throw 'The dentalpro-db container is not running.' }

  & docker exec dentalpro-db psql -U dentalpro -d postgres -v ON_ERROR_STOP=1 -c 'DROP DATABASE IF EXISTS dentalpro WITH (FORCE)'
  if ($LASTEXITCODE -ne 0) { throw 'Could not drop the existing database. Stop all API and worker processes first.' }
  & docker exec dentalpro-db psql -U dentalpro -d postgres -v ON_ERROR_STOP=1 -c 'CREATE DATABASE dentalpro OWNER dentalpro'
  if ($LASTEXITCODE -ne 0) { throw 'Could not create the empty database.' }

  & docker cp $tmpDump "dentalpro-db:$containerDump"
  if ($LASTEXITCODE -ne 0) { throw 'docker cp of the restore dump failed.' }
  & docker exec dentalpro-db pg_restore -U dentalpro -d dentalpro --no-owner --no-privileges --exit-on-error $containerDump
  if ($LASTEXITCODE -ne 0) { throw 'pg_restore failed.' }
} finally {
  & docker exec dentalpro-db rm -f $containerDump *> $null
  Remove-Item $tmpDec, $tmpDump -Force -ErrorAction SilentlyContinue
}

Write-Host "Restore finished from $BackupFile" -ForegroundColor Green
if ($StartAfter) {
  & (Join-Path $PSScriptRoot 'Start-Clinic.ps1') -InstallPath $InstallPath -SkipMigrations
} else {
  Write-Host 'Start the clinic with Start-Clinic.ps1.'
}
