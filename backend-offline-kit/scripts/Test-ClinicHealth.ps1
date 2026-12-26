#Requires -Version 5.1
<#
.SYNOPSIS
  Checks containers, the local API, the LAN HTTPS endpoint, the SPA and Sockudo.
  Returns exit code 0 only when every check passes.
#>
[CmdletBinding()]
param([string]$InstallPath = 'C:\DentalPro')
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$results = @()
function Add-Check([string]$Name, [bool]$Ok, [string]$Detail = '') {
  $script:results += [pscustomobject]@{ Check = $Name; Result = $(if ($Ok) { 'PASS' } else { 'FAIL' }); Detail = $Detail }
}

foreach ($container in @('dentalpro-db', 'dentalpro-redis', 'dentalpro-sockudo', 'dentalpro-caddy')) {
  $state = (& docker inspect --format '{{.State.Status}}' $container 2>$null)
  Add-Check "container $container" ($state -eq 'running') "$state"
}

foreach ($name in @('api', 'worker', 'scheduler')) {
  $pidFile = Join-Path $InstallPath "run\$name.pid"
  $alive = $false
  if (Test-Path $pidFile) {
    $raw = (Get-Content $pidFile -Raw).Trim()
    if ($raw -match '^\d+$' -and (Get-Process -Id ([int]$raw) -ErrorAction SilentlyContinue)) { $alive = $true }
  }
  Add-Check "process $name" $alive
}

function Test-Url([string]$Url, [string]$Name, [string]$Contains = '') {
  try {
    $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 8
    $ok = ([int]$response.StatusCode -eq 200)
    if ($ok -and $Contains) { $ok = ($response.Content -match $Contains) }
    Add-Check $Name $ok "HTTP $([int]$response.StatusCode)"
  } catch {
    $status = 0
    if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode }
    Add-Check $Name $false "HTTP $status ($Url)"
  }
}

Test-Url 'http://127.0.0.1:8000/up' 'local API /up' '"status"'
Test-Url 'https://dentalpro.local/api/v1/health' 'LAN API /api/v1/health' '"database":"ok"'
Test-Url 'https://dentalpro.local/' 'SPA index' 'DentalPro|root'
Test-Url 'https://dentalpro.local/realtime-config.json' 'realtime config' 'appKey'
Test-Url 'http://127.0.0.1:6001/up' 'Sockudo /up'

$results | Format-Table -AutoSize | Out-String | Write-Host
$failed = @($results | Where-Object { $_.Result -eq 'FAIL' }).Count
if ($failed -gt 0) {
  Write-Host "$failed check(s) failed." -ForegroundColor Red
  exit 1
}
Write-Host 'All health checks passed.' -ForegroundColor Green
exit 0
