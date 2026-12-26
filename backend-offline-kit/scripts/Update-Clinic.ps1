#Requires -Version 5.1
<#
.SYNOPSIS
  Updates an installed clinic server from a newer offline bundle.
  Keeps the previous binary and frontend in rollback\<timestamp> for manual rollback.
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [string]$BundleDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if (-not (Test-Path (Join-Path $BundleDir 'manifest.sha256'))) { throw "Not an offline bundle: $BundleDir" }
if (-not (Test-Path (Join-Path $BundleDir 'api\dentalpro-backend.exe'))) { throw 'Bundle has no backend binary.' }
if (-not (Test-Path (Join-Path $BundleDir 'frontend\dist\index.html'))) { throw 'Bundle has no frontend build.' }

Write-Host '[1/4] Taking a pre-update backup...' -ForegroundColor Yellow
& (Join-Path $PSScriptRoot 'Backup-Now.ps1') -InstallPath $InstallPath
if ($LASTEXITCODE -ne 0) { throw 'Pre-update backup failed. Update aborted.' }

Write-Host '[2/4] Stopping the clinic server...' -ForegroundColor Yellow
& (Join-Path $PSScriptRoot 'Stop-Clinic.ps1') -InstallPath $InstallPath
if ($LASTEXITCODE -ne 0) { throw 'Could not stop the clinic server.' }

$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
$rollback = Join-Path $InstallPath "rollback\$stamp"
New-Item -ItemType Directory -Path (Join-Path $rollback 'api'), (Join-Path $rollback 'frontend') -Force | Out-Null
if (Test-Path (Join-Path $InstallPath 'api\dentalpro-backend.exe')) { Copy-Item (Join-Path $InstallPath 'api\dentalpro-backend.exe') (Join-Path $rollback 'api') -Force }
if (Test-Path (Join-Path $InstallPath 'frontend\dist')) { Copy-Item (Join-Path $InstallPath 'frontend\dist') (Join-Path $rollback 'frontend\dist') -Recurse -Force }

Write-Host '[3/4] Installing new files...' -ForegroundColor Yellow
Copy-Item (Join-Path $BundleDir 'api\dentalpro-backend.exe') (Join-Path $InstallPath 'api\dentalpro-backend.exe') -Force
Copy-Item (Join-Path $BundleDir 'frontend\dist\*') (Join-Path $InstallPath 'frontend\dist') -Recurse -Force
foreach ($folder in @('deploy', 'scripts', 'docs')) {
  $src = Join-Path $BundleDir $folder
  if (Test-Path $src) { Copy-Item (Join-Path $src '*') (Join-Path $InstallPath $folder) -Recurse -Force -ErrorAction SilentlyContinue }
}
# The live .env files are never replaced by an update.

Write-Host '[4/4] Starting the updated clinic server (migrations run at start)...' -ForegroundColor Yellow
& (Join-Path $PSScriptRoot 'Start-Clinic.ps1') -InstallPath $InstallPath
if ($LASTEXITCODE -ne 0) {
  Write-Warning "Start-Clinic failed after the update. Previous files are in $rollback."
  throw 'Update failed at startup. Check logs\api.err.log.'
}
Write-Host "Update finished. Rollback copy: $rollback" -ForegroundColor Green
