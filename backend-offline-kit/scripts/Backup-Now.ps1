#Requires -Version 5.1
<#
.SYNOPSIS
  Creates an encrypted full backup bundle (PostgreSQL + private patient files)
  in backup\outbox using the DPAR1 + DPBK1 format.
  Optionally updates the newest queued backup_runs row to "verified" through the API.
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [string]$StoragePath = '',
  [string]$ApiBase = '',
  [string]$Email = '',
  [string]$Password = '',
  [int]$KeepCount = 14
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
. (Join-Path $PSScriptRoot 'DentalPro.Common.ps1')

$deployVars = Get-EnvMap (Join-Path $InstallPath 'deploy\.env')
if (-not $deployVars.ContainsKey('POSTGRES_PASSWORD')) { throw 'POSTGRES_PASSWORD not found in deploy\.env' }
if (-not $StoragePath) {
  $StoragePath = if ($deployVars.ContainsKey('DENTALPRO_STORAGE_PATH') -and $deployVars['DENTALPRO_STORAGE_PATH']) {
    $deployVars['DENTALPRO_STORAGE_PATH']
  } else {
    Join-Path $InstallPath 'storage\app\private'
  }
}
$secretsDir = Join-Path $InstallPath 'backup\secrets'
$outbox = Join-Path $InstallPath 'backup\outbox'
New-Item -ItemType Directory -Path $outbox -Force | Out-Null
$key = Read-BackupKey -SecretsDir $secretsDir

$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
$tmpDump = Join-Path $env:TEMP "dentalpro-$stamp.dump"
$tmpBundle = Join-Path $env:TEMP "dentalpro-$stamp.dpar"
$tmpEnc = Join-Path $env:TEMP "dentalpro-$stamp.dpbk"
$containerDump = "/tmp/dentalpro-$stamp.dump"
$state = (& docker inspect --format '{{.State.Status}}' dentalpro-db 2>$null)
if ($state -ne 'running') { throw 'The dentalpro-db container is not running. Start the clinic server first.' }

try {
  & docker exec dentalpro-db pg_dump -U dentalpro -d dentalpro --format=custom --no-owner --no-privileges -f $containerDump
  if ($LASTEXITCODE -ne 0) { throw 'pg_dump failed.' }
  & docker cp "dentalpro-db:$containerDump" $tmpDump
  if ($LASTEXITCODE -ne 0) { throw 'docker cp of the dump failed.' }

  $bundleManifest = New-Dpar1Bundle -DumpPath $tmpDump -StorageDir $StoragePath -OutPath $tmpBundle
  Protect-BackupFile -InPath $tmpBundle -OutPath $tmpEnc -Key $key
  $encName = "dentalpro-$stamp.dpbk"
  $manName = "dentalpro-$stamp.json"
  $encPath = Join-Path $outbox $encName
  Copy-Item $tmpEnc $encPath -Force

  $manifest = [ordered]@{
    format = 'DPBK1+DPAR1'
    created_at_utc = $bundleManifest.created_at_utc
    file = $encName
    ciphertext_sha256 = (Get-FileHash $encPath -Algorithm SHA256).Hash.ToLowerInvariant()
    ciphertext_bytes = (Get-Item $encPath).Length
    database_sha256 = $bundleManifest.database_sha256
    database_bytes = $bundleManifest.database_bytes
    includes_files = $true
    file_count = $bundleManifest.file_count
    files_total_bytes = $bundleManifest.files_total_bytes
    files = $bundleManifest.files
    encryption = 'AES-256-CBC + HMAC-SHA256'
    upload_status = 'pending'
  }
  $manifest | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $outbox $manName) -Encoding ascii
} finally {
  & docker exec dentalpro-db rm -f $containerDump *> $null
  Remove-Item $tmpDump, $tmpBundle, $tmpEnc -Force -ErrorAction SilentlyContinue
}

# Keep only the newest local encrypted backups.
$old = Get-ChildItem $outbox -File | Where-Object { $_.Name -like '*.dpbk' -or $_.Name -like '*.dump.enc' } | Sort-Object Name -Descending | Select-Object -Skip $KeepCount
foreach ($file in $old) {
  Remove-Item $file.FullName -Force -ErrorAction SilentlyContinue
  $baseName = $file.Name -replace '(\.dpbk|\.dump\.enc)$', '.json'
  $json = Join-Path $outbox $baseName
  if (Test-Path $json) { Remove-Item $json -Force -ErrorAction SilentlyContinue }
}

$status = 'local only (upload pending)'
if ($ApiBase -and $Email -and $Password) {
  try {
    $api = Connect-DentalProApi -BaseUrl $ApiBase -Email $Email -Password $Password
    $backups = (Invoke-DentalProRequest -BaseUrl $ApiBase -Path '/api/v1/backups' -Session $api.Session -CsrfToken $api.Csrf).Content | ConvertFrom-Json
    $queued = @($backups.data | Where-Object { $_.status -eq 'queued' }) | Select-Object -First 1
    if ($queued) {
      $body = @{
        status = 'verified'
        file_name = $encName
        sha256 = (Get-FileHash $encPath -Algorithm SHA256).Hash.ToLowerInvariant()
        size_bytes = (Get-Item $encPath).Length
        destination = 'local_outbox'
      }
      $null = Invoke-DentalProRequest -BaseUrl $ApiBase -Method 'PATCH' -Path "/api/v1/backups/$($queued.id)" -Body $body -Session $api.Session -CsrfToken $api.Csrf
      $status = "recorded on backup run #$($queued.id)"
    } else {
      $status = 'local only (no queued backup request)'
    }
  } catch {
    Write-Warning "Backup file created, but the API record was not updated: $($_.Exception.Message)"
  }
}

Write-Host "Backup created: $encPath" -ForegroundColor Green
Write-Host "Status: $status"
