#Requires -Version 5.1
<#
.SYNOPSIS
  LAN and realtime smoke test: HTTPS API health, sign-in, session check,
  channel authorization (private channels), and Sockudo reachability.
#>
[CmdletBinding()]
param(
  [string]$BaseUrl = 'https://dentalpro.local',
  [string]$Email = '',
  [string]$Password = '',
  [int]$SockudoPort = 6001
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
. (Join-Path $PSScriptRoot 'DentalPro.Common.ps1')

$results = @()
function Add-Check([string]$Name, [bool]$Ok, [string]$Detail = '') {
  $script:results += [pscustomobject]@{ Check = $Name; Result = $(if ($Ok) { 'PASS' } else { 'FAIL' }); Detail = $Detail }
}

try {
  $health = Invoke-DentalProRequest -BaseUrl $BaseUrl -Path '/api/v1/health'
  $healthJson = $health.Content | ConvertFrom-Json
  Add-Check 'LAN HTTPS /api/v1/health' ($healthJson.status -eq 'ok' -and $healthJson.database -eq 'ok') "status=$($healthJson.status)"
} catch {
  Add-Check 'LAN HTTPS /api/v1/health' $false $_.Exception.Message
}

try {
  $realtime = Invoke-WebRequest -Uri "$BaseUrl/realtime-config.json" -UseBasicParsing -TimeoutSec 10
  $rt = $realtime.Content | ConvertFrom-Json
  Add-Check 'realtime-config.json' ([bool]$rt.appKey) "host=$($rt.host) port=$($rt.port)"
} catch { Add-Check 'realtime-config.json' $false $_.Exception.Message }

try {
  $sock = Invoke-WebRequest -Uri "http://127.0.0.1:$SockudoPort/up" -UseBasicParsing -TimeoutSec 5
  Add-Check 'Sockudo /up on 127.0.0.1' ([int]$sock.StatusCode -eq 200) "HTTP $([int]$sock.StatusCode)"
} catch { Add-Check 'Sockudo /up on 127.0.0.1' $false $_.Exception.Message }

if ($Email -and $Password) {
  $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $null = Invoke-DentalProRequest -BaseUrl $BaseUrl -Path '/api/v1/setup/status' -Session $session
  $csrf = Get-CsrfToken -Session $session -BaseUrl $BaseUrl
  $loginStatus = Get-HttpStatus { Invoke-DentalProRequest -BaseUrl $BaseUrl -Method 'POST' -Path '/api/v1/login' -Body @{ email = $Email; password = $Password } -Session $session -CsrfToken $csrf }
  Add-Check 'owner/reception sign-in' ($loginStatus -eq 200) "HTTP $loginStatus"
  $csrf = Get-CsrfToken -Session $session -BaseUrl $BaseUrl
  if ($loginStatus -eq 200) {
    $me = (Invoke-DentalProRequest -BaseUrl $BaseUrl -Path '/api/v1/me' -Session $session).Content | ConvertFrom-Json
    Add-Check 'session /api/v1/me' ([bool]$me.user.email) "role=$($me.user.role)"

    $authBody = @{ socket_id = '1.1'; channel_name = 'private-clinic.dashboard' }
    $status = Get-HttpStatus { Invoke-DentalProRequest -BaseUrl $BaseUrl -Method 'POST' -Path '/broadcasting/auth' -Body $authBody -Session $session -CsrfToken $csrf }
    Add-Check 'private channel auth (clinic.dashboard)' ($status -eq 200) "HTTP $status"

    if ($me.user.role -eq 'reception') {
      $ownerBody = @{ socket_id = '1.1'; channel_name = 'private-clinic.financial.owner' }
      $ownerStatus = Get-HttpStatus { Invoke-DentalProRequest -BaseUrl $BaseUrl -Method 'POST' -Path '/broadcasting/auth' -Body $ownerBody -Session $session -CsrfToken $csrf }
      Add-Check 'reception denied owner channel' ($ownerStatus -eq 403) "HTTP $ownerStatus"
    }

    $unknownBody = @{ socket_id = '1.1'; channel_name = 'private-clinic.unknown' }
    $unknownStatus = Get-HttpStatus { Invoke-DentalProRequest -BaseUrl $BaseUrl -Method 'POST' -Path '/broadcasting/auth' -Body $unknownBody -Session $session -CsrfToken $csrf }
    Add-Check 'unknown private channel denied' ($unknownStatus -eq 403) "HTTP $unknownStatus"
  }
}

try {
  $guestSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $null = Invoke-DentalProRequest -BaseUrl $BaseUrl -Path '/api/v1/setup/status' -Session $guestSession
  $guestCsrf = Get-CsrfToken -Session $guestSession -BaseUrl $BaseUrl
  $guestStatus = Get-HttpStatus { Invoke-DentalProRequest -BaseUrl $BaseUrl -Method 'POST' -Path '/broadcasting/auth' -Body @{ socket_id = '2.2'; channel_name = 'private-clinic.dashboard' } -Session $guestSession -CsrfToken $guestCsrf }
  Add-Check 'guest channel auth denied' ($guestStatus -eq 403) "HTTP $guestStatus"
} catch { Add-Check 'guest channel auth denied' $false $_.Exception.Message }

$results | Format-Table -AutoSize | Out-String | Write-Host
$failed = @($results | Where-Object { $_.Result -eq 'FAIL' }).Count
if ($failed -gt 0) {
  Write-Host "$failed LAN/realtime check(s) failed." -ForegroundColor Red
  exit 1
}
Write-Host 'LAN and realtime smoke test passed.' -ForegroundColor Green
exit 0
