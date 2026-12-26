#Requires -Version 5.1
<#
.SYNOPSIS
  Installs npm packages from the lockfile, runs typecheck and the production
  build, then copies the static build into the offline bundle.
#>
[CmdletBinding()]
param(
  [string]$FrontendDir = (Join-Path $PSScriptRoot '..\..\dentalpro-ui-redesign'),
  [string]$OutDir = (Join-Path $PSScriptRoot '..\offline-bundle')
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$FrontendDir = (Resolve-Path $FrontendDir).Path
$OutDir = [System.IO.Path]::GetFullPath($OutDir)
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm is required on this PC.' }

Push-Location $FrontendDir
try {
  if (Test-Path (Join-Path $FrontendDir 'package-lock.json')) {
    & npm ci --prefer-offline --no-audit --no-fund
  } else {
    & npm install --no-audit --no-fund
  }
  if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }

  & npm run typecheck
  if ($LASTEXITCODE -ne 0) { throw 'Frontend typecheck failed.' }

  & npm run build
  if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
} finally { Pop-Location }

$dist = Join-Path $FrontendDir 'dist'
if (-not (Test-Path (Join-Path $dist 'index.html'))) { throw "Frontend dist not found: $dist" }
$frontendOut = Join-Path $OutDir 'frontend'
New-Item -ItemType Directory -Path $frontendOut -Force | Out-Null
Copy-Item $dist (Join-Path $frontendOut 'dist') -Recurse -Force
Copy-Item (Join-Path $FrontendDir 'package.json') $frontendOut -Force
if (Test-Path (Join-Path $FrontendDir 'package-lock.json')) { Copy-Item (Join-Path $FrontendDir 'package-lock.json') $frontendOut -Force }

Write-Host "Frontend build copied to $frontendOut\dist" -ForegroundColor Green
