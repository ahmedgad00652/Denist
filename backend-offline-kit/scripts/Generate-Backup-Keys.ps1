#Requires -Version 5.1
<#
.SYNOPSIS
  Creates the local 256-bit backup encryption key (backup\secrets\backup.key).
  Never overwrites an existing key. Copy the key to offline storage.
#>
[CmdletBinding()]
param([string]$InstallPath = 'C:\DentalPro')
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
. (Join-Path $PSScriptRoot 'DentalPro.Common.ps1')

$secrets = Join-Path $InstallPath 'backup\secrets'
New-Item -ItemType Directory -Path $secrets -Force | Out-Null
$keyFile = Join-Path $secrets 'backup.key'
if (Test-Path $keyFile) {
  Write-Host 'Backup key already exists. Left unchanged.'
  exit 0
}
$hex = New-HexSecret 32
Set-Content $keyFile $hex -Encoding ascii -NoNewline
try {
  $me = "$($env:USERDOMAIN)\$($env:USERNAME)"
  & icacls.exe $keyFile /inheritance:r /grant:r "${me}:(F)" 'Administrators:(F)' | Out-Null
} catch { Write-Warning 'Restrict permissions on backup\secrets\backup.key manually.' }
Write-Host "Created backup key: $keyFile" -ForegroundColor Green
Write-Warning 'Keep a copy of this key outside the server. Without it, encrypted backups cannot be restored.'
