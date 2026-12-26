#Requires -Version 5.1
<#
.SYNOPSIS
  Online preparation: vendor and build the Rust backend, build the React SPA,
  export Docker images, copy the Agent Skills, and write a SHA-256 manifest.
  Run this on an internet-connected PC. The output folder (offline-bundle) is
  copied to the clinic Mini PC and installed with Install-Offline.ps1.
#>
[CmdletBinding()]
param(
  [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path,
  [string]$OutDir = (Join-Path $PSScriptRoot '..\offline-bundle'),
  [switch]$SkipDockerImages
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

function Require-Command([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) { throw "$Name is required on this PC." }
}

$OutDir = [System.IO.Path]::GetFullPath($OutDir)
$backend = Join-Path $ProjectRoot 'rust\dentalpro-backend'
$frontend = Join-Path $ProjectRoot 'dentalpro-ui-redesign'
if (-not (Test-Path $backend)) { throw "Backend folder not found: $backend" }
if (-not (Test-Path $frontend)) { throw "Frontend folder not found: $frontend" }
Require-Command 'cargo'
Require-Command 'node'
Require-Command 'npm'

if (Test-Path $OutDir) { Remove-Item $OutDir -Recurse -Force }
New-Item -ItemType Directory -Path $OutDir -Force | Out-Null

Write-Host '[1/6] Vendoring crates and building the Rust backend offline...' -ForegroundColor Yellow
& (Join-Path $PSScriptRoot 'Build-Backend-Offline.ps1') -BackendDir $backend -OutDir $OutDir
if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }

Write-Host '[2/6] Installing, type-checking and building the React SPA...' -ForegroundColor Yellow
& (Join-Path $PSScriptRoot 'Prepare-Npm-Offline.ps1') -FrontendDir $frontend -OutDir $OutDir
if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }

Write-Host '[3/6] Exporting Docker images...' -ForegroundColor Yellow
if ($SkipDockerImages) {
  Write-Warning 'Docker image export skipped. The bundle must still receive docker\docker-images.tar before offline install.'
} else {
  Require-Command 'docker'
  & (Join-Path $PSScriptRoot 'Save-Docker-Images.ps1') -OutDir $OutDir
  if ($LASTEXITCODE -ne 0) { throw 'Docker image export failed.' }
}

Write-Host '[4/6] Copying deployment files, scripts, docs and Agent Skills...' -ForegroundColor Yellow
foreach ($folder in @('deploy', 'scripts', 'docs', 'backup')) {
  $src = Join-Path $ProjectRoot "backend-offline-kit\$folder"
  if (Test-Path $src) { Copy-Item $src (Join-Path $OutDir $folder) -Recurse -Force }
}
$skills = Join-Path $ProjectRoot '.agents\skills'
if (Test-Path $skills) { Copy-Item $skills (Join-Path $OutDir '.agents\skills') -Recurse -Force }
$lock = Join-Path $ProjectRoot 'tooling\skills-lock.json'
if (Test-Path $lock) {
  New-Item -ItemType Directory -Path (Join-Path $OutDir 'tooling') -Force | Out-Null
  Copy-Item $lock (Join-Path $OutDir 'tooling\skills-lock.json') -Force
}
foreach ($doc in @('README.md', 'ARCHITECTURE.md', 'OFFLINE_DEPLOYMENT.md')) {
  $docPath = Join-Path $ProjectRoot "docs\$doc"
  if (Test-Path $docPath) {
    New-Item -ItemType Directory -Path (Join-Path $OutDir 'docs') -Force | Out-Null
    Copy-Item $docPath (Join-Path $OutDir 'docs') -Force
  }
}
if (Test-Path (Join-Path $OutDir 'backup\secrets')) { Remove-Item (Join-Path $OutDir 'backup\secrets') -Recurse -Force }
if (Test-Path (Join-Path $OutDir 'scripts\__pycache__')) { Remove-Item (Join-Path $OutDir 'scripts\__pycache__') -Recurse -Force }

Write-Host '[5/6] Writing bundle version file...' -ForegroundColor Yellow
@(
  "bundle=dentalpro-offline"
  "created_utc=$([DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ'))"
  "host=$($env:COMPUTERNAME)"
) | Set-Content (Join-Path $OutDir 'bundle-info.txt') -Encoding ascii

Write-Host '[6/6] Writing SHA-256 manifest...' -ForegroundColor Yellow
$manifest = Join-Path $OutDir 'manifest.sha256'
$lines = Get-ChildItem $OutDir -Recurse -File | Where-Object { $_.FullName -ne $manifest } | Sort-Object FullName | ForEach-Object {
  $relative = $_.FullName.Substring($OutDir.Length + 1).Replace('\', '/')
  $hash = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  "$hash  $relative"
}
$lines | Set-Content $manifest -Encoding ascii

Write-Host "Offline bundle ready: $OutDir" -ForegroundColor Green
Write-Host 'Copy the whole folder to the Mini PC, then run scripts\Install-Offline.ps1 as Administrator.' -ForegroundColor Green
