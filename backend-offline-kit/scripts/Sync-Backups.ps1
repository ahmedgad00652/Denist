#Requires -Version 5.1
<#
.SYNOPSIS
  Uploads encrypted backups from backup\outbox to the offsite destination.
  Local copies stay in place. Encrypted files are uploaded, never plain dumps.
  Use -DestinationDir (a synced folder or network share) or -GcsBucket
  (Firebase / Google Cloud Storage, needs gcloud with a service account).
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [string]$DestinationDir = '',
  [string]$GcsBucket = '',
  [int]$MaxAttempts = 3
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$outbox = Join-Path $InstallPath 'backup\outbox'
if (-not (Test-Path $outbox)) { throw "Outbox not found: $outbox" }
if (-not $DestinationDir -and -not $GcsBucket) { throw 'Give -DestinationDir or -GcsBucket.' }
if ($GcsBucket -and -not (Get-Command gcloud -ErrorAction SilentlyContinue)) { throw 'gcloud CLI is required for -GcsBucket.' }
if ($DestinationDir) { New-Item -ItemType Directory -Path $DestinationDir -Force | Out-Null }

$uploaded = 0
foreach ($file in (Get-ChildItem $outbox -File | Where-Object { $_.Name -like '*.dpbk' -or $_.Name -like '*.dump.enc' })) {
  $manifestName = $file.Name -replace '(\.dpbk|\.dump\.enc)$', '.json'
  $manifest = Join-Path $outbox $manifestName
  if (-not (Test-Path $manifest)) { Write-Warning "No manifest for $($file.Name); skipped."; continue }
  $manifestData = Get-Content $manifest -Raw | ConvertFrom-Json
  $hash = (Get-FileHash $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($hash -ne $manifestData.ciphertext_sha256) { Write-Warning "Checksum mismatch for $($file.Name); skipped."; continue }

  $attempt = 0
  while ($attempt -lt $MaxAttempts) {
    $attempt++
    try {
      if ($GcsBucket) {
        $target = "gs://$($GcsBucket.Trim('/'))/dentalpro/$($file.Name)"
        $existing = (& gcloud storage ls $target 2>$null)
        if (-not $existing) {
          & gcloud storage cp $file.FullName $target | Out-Null
          if ($LASTEXITCODE -ne 0) { throw 'gcloud storage cp failed.' }
          & gcloud storage cp $manifest ("gs://$($GcsBucket.Trim('/'))/dentalpro/$manifestName") | Out-Null
        }
      } else {
        $targetDir = $DestinationDir
        if (-not (Test-Path (Join-Path $targetDir $file.Name))) { Copy-Item $file.FullName (Join-Path $targetDir $file.Name) -Force }
        if (-not (Test-Path (Join-Path $targetDir (Split-Path $manifest -Leaf)))) { Copy-Item $manifest (Join-Path $targetDir (Split-Path $manifest -Leaf)) -Force }
        $remoteHash = (Get-FileHash (Join-Path $targetDir $file.Name) -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($remoteHash -ne $hash) { throw 'Uploaded copy checksum does not match.' }
      }
      $uploaded++
      break
    } catch {
      if ($attempt -ge $MaxAttempts) { Write-Warning "Upload failed after $MaxAttempts attempts for $($file.Name): $($_.Exception.Message)" }
      else { Start-Sleep -Seconds (5 * $attempt) }
    }
  }
}

Write-Host "Offsite sync finished. Files uploaded this run: $uploaded" -ForegroundColor Green
