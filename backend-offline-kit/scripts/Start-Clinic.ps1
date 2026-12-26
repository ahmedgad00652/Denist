#Requires -Version 5.1
<#
.SYNOPSIS
  Starts the DentalPro clinic server: containers, migrations, API, worker, scheduler.
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [switch]$SkipMigrations
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$deploy = Join-Path $InstallPath 'deploy'
$apiDir = Join-Path $InstallPath 'api'
$exe = Join-Path $apiDir 'dentalpro-backend.exe'
$logs = Join-Path $InstallPath 'logs'
$run = Join-Path $InstallPath 'run'
if (-not (Test-Path $exe)) { throw "Backend binary missing: $exe. Run Install-Offline.ps1 first." }
if (-not (Test-Path (Join-Path $deploy '.env'))) { throw "deploy\.env missing. Run Install-Offline.ps1 first." }
foreach ($dir in @($logs, $run, (Join-Path $InstallPath 'certificates'))) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

Write-Host '[1/4] Starting PostgreSQL, Redis, Sockudo and Caddy...' -ForegroundColor Yellow
& docker compose --env-file (Join-Path $deploy '.env') -f (Join-Path $deploy 'docker-compose.yml') up -d
if ($LASTEXITCODE -ne 0) { throw 'docker compose up failed.' }

$deadline = (Get-Date).AddSeconds(120)
do {
  $state = (& docker inspect --format '{{.State.Health.Status}}' dentalpro-db 2>$null)
  if ($LASTEXITCODE -ne 0) { $state = 'starting' }
  if ($state -eq 'healthy') { break }
  Start-Sleep -Seconds 3
} while ((Get-Date) -lt $deadline)
if ($state -ne 'healthy') { throw 'PostgreSQL did not become healthy in time. Check: docker logs dentalpro-db' }
Write-Host 'PostgreSQL is healthy.' -ForegroundColor Green

# Export the Caddy local root certificate for client PCs and trust it on this server.
$certPath = Join-Path $InstallPath 'certificates\DentalPro-Local-Root.crt'
& docker cp 'dentalpro-caddy:/data/caddy/pki/authorities/local/root.crt' $certPath *> $null
if ($LASTEXITCODE -eq 0) {
  try {
    Import-Certificate -FilePath $certPath -CertStoreLocation 'Cert:\LocalMachine\Root' | Out-Null
  } catch { Write-Warning 'Could not trust the local root certificate automatically. Install it manually from certificates\.' }
}

Write-Host '[2/4] Running database migrations...' -ForegroundColor Yellow
if (-not $SkipMigrations) {
  Push-Location $apiDir
  try {
    & $exe migrate --force
    if ($LASTEXITCODE -ne 0) { throw 'Database migrations failed.' }
  } finally { Pop-Location }
}

function Start-ClinicProcess {
  param([string]$Name, [string[]]$Arguments)
  $pidFile = Join-Path $run "$Name.pid"
  if (Test-Path $pidFile) {
    $existing = (Get-Content $pidFile -Raw).Trim()
    if ($existing -match '^\d+$' -and (Get-Process -Id ([int]$existing) -ErrorAction SilentlyContinue)) {
      Write-Host "$Name is already running (PID $existing)."
      return
    }
  }
  $proc = Start-Process -FilePath $exe -ArgumentList $Arguments -WorkingDirectory $apiDir -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logs "$Name.out.log") -RedirectStandardError (Join-Path $logs "$Name.err.log") -PassThru
  Set-Content $pidFile $proc.Id -Encoding ascii
  Write-Host "$Name started (PID $($proc.Id))."
}

Write-Host '[3/4] Starting API server, queue worker and scheduler...' -ForegroundColor Yellow
Start-ClinicProcess -Name 'api' -Arguments @()
Start-ClinicProcess -Name 'worker' -Arguments @('queue:work', '--tries=3', '--sleep=2')
Start-ClinicProcess -Name 'scheduler' -Arguments @('schedule:work')

Write-Host '[4/4] Waiting for the API health check...' -ForegroundColor Yellow
$healthy = $false
$deadline = (Get-Date).AddSeconds(45)
do {
  try {
    $response = Invoke-WebRequest -Uri 'http://127.0.0.1:8000/up' -UseBasicParsing -TimeoutSec 3
    if ([int]$response.StatusCode -eq 200) { $healthy = $true; break }
  } catch { Start-Sleep -Seconds 2 }
} while ((Get-Date) -lt $deadline)
if (-not $healthy) { throw 'API did not answer on http://127.0.0.1:8000/up. Check logs\api.err.log.' }

Write-Host ''
Write-Host 'DentalPro is running.' -ForegroundColor Green
Write-Host '  Local API:  http://127.0.0.1:8000/up'
Write-Host '  Clinic URL: https://dentalpro.local'
Write-Host '  Logs:       C:\DentalPro\logs'
