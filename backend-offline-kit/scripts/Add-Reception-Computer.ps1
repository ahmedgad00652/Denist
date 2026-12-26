[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)][string]$ServerIp,
  [Parameter(Mandatory=$true)][string]$RootCertificatePath
)
$ErrorActionPreference='Stop'
if (-not (Test-Path $RootCertificatePath)) { throw "Root certificate not found: $RootCertificatePath" }
$hostsPath = Join-Path $env:SystemRoot 'System32\drivers\etc\hosts'
$entry = "$ServerIp`t dentalpro.local"
$existing = Get-Content $hostsPath | Where-Object { $_ -match '\bdentalpro\.local\b' -and $_ -notmatch '^\s*#' }
if ($existing) {
  $all = Get-Content $hostsPath | Where-Object { $_ -notmatch '\bdentalpro\.local\b' }
  Set-Content -Path $hostsPath -Value $all -Encoding ascii
}
Add-Content -Path $hostsPath -Value $entry -Encoding ascii
& certutil.exe -addstore -f Root $RootCertificatePath
if ($LASTEXITCODE -ne 0) { throw 'Could not trust the DentalPro local root certificate.' }
Write-Host 'Reception PC configured. Open https://dentalpro.local.' -ForegroundColor Green
