#Requires -Version 5.1
<#
.SYNOPSIS
  Stops the DentalPro API, queue worker, scheduler and (by default) containers.
  Data volumes are never removed.
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [switch]$KeepContainers
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$run = Join-Path $InstallPath 'run'
foreach ($name in @('scheduler', 'worker', 'api')) {
  $pidFile = Join-Path $run "$name.pid"
  if (-not (Test-Path $pidFile)) { continue }
  $raw = (Get-Content $pidFile -Raw).Trim()
  if ($raw -match '^\d+$') {
    $proc = Get-Process -Id ([int]$raw) -ErrorAction SilentlyContinue
    if ($proc) {
      Stop-Process -Id ([int]$raw) -Force
      Write-Host "Stopped $name (PID $raw)."
    }
  }
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

if (-not $KeepContainers) {
  $deploy = Join-Path $InstallPath 'deploy'
  & docker compose --env-file (Join-Path $deploy '.env') -f (Join-Path $deploy 'docker-compose.yml') down
  if ($LASTEXITCODE -ne 0) { Write-Warning 'docker compose down failed. Stop the containers manually.' }
  Write-Host 'DentalPro containers stopped. Data volumes are kept.'
} else {
  Write-Host 'Containers left running (-KeepContainers).'
}
