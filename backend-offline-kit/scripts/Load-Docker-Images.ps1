#Requires -Version 5.1
<#
.SYNOPSIS
  Loads the offline Docker image archive on the clinic Mini PC.
#>
[CmdletBinding()]
param([string]$BundleDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker Desktop must be installed before offline installation.' }
$tar = Join-Path $BundleDir 'docker\docker-images.tar'
if (-not (Test-Path $tar)) { throw "Offline image archive missing: $tar" }
& docker load -i $tar
if ($LASTEXITCODE -ne 0) { throw 'Could not load offline Docker images.' }
foreach ($tag in @('dentalpro/postgres:17-offline', 'dentalpro/redis:7-offline', 'dentalpro/sockudo:offline', 'dentalpro/caddy:offline')) {
  & docker image inspect $tag *> $null
  if ($LASTEXITCODE -ne 0) { throw "Image missing after load: $tag" }
}
Write-Host 'DentalPro Docker images loaded.' -ForegroundColor Green
