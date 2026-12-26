#Requires -Version 5.1
<#
.SYNOPSIS
  Vendors every crate into <backend>\vendor, writes <backend>\.cargo\config.toml,
  and builds the release binary with --offline --locked.
#>
[CmdletBinding()]
param(
  [string]$BackendDir = (Join-Path $PSScriptRoot '..\..\rust\dentalpro-backend'),
  [string]$OutDir = (Join-Path $PSScriptRoot '..\offline-bundle')
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$BackendDir = (Resolve-Path $BackendDir).Path
$OutDir = [System.IO.Path]::GetFullPath($OutDir)
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { throw 'cargo is required. Install Rust 1.99 or newer (rustup) on this PC.' }

$rustcVersion = (& rustc --version)
Write-Host "Toolchain: $rustcVersion"

Push-Location $BackendDir
try {
  $vendorDir = Join-Path $BackendDir 'vendor'
  $vendorConfig = & cargo vendor --locked $vendorDir
  if ($LASTEXITCODE -ne 0) { throw 'cargo vendor failed. Check the network connection and Cargo.lock.' }
  New-Item -ItemType Directory -Path (Join-Path $BackendDir '.cargo') -Force | Out-Null
  $vendorConfig | Set-Content (Join-Path $BackendDir '.cargo\config.toml') -Encoding utf8

  & cargo build --release --locked --offline
  if ($LASTEXITCODE -ne 0) { throw 'cargo build --release --offline failed.' }
} finally { Pop-Location }

$exe = Join-Path $BackendDir 'target\release\dentalpro-backend.exe'
if (-not (Test-Path $exe)) { throw "Release binary not found: $exe" }

$apiOut = Join-Path $OutDir 'api'
foreach ($dir in @('', 'public', 'storage\app\private', 'storage\logs', 'database', 'resources\views')) {
  New-Item -ItemType Directory -Path (Join-Path $apiOut $dir) -Force | Out-Null
}
Copy-Item $exe $apiOut -Force
Copy-Item (Join-Path $BackendDir 'database\migrations') (Join-Path $apiOut 'database\migrations') -Recurse -Force
if (Test-Path (Join-Path $BackendDir '.env.dentalpro.example')) { Copy-Item (Join-Path $BackendDir '.env.dentalpro.example') (Join-Path $apiOut '.env.dentalpro.example') -Force }
if (Test-Path (Join-Path $BackendDir 'resources\views')) { Copy-Item (Join-Path $BackendDir 'resources\views\*') (Join-Path $apiOut 'resources\views') -Recurse -Force -ErrorAction SilentlyContinue }
if (Test-Path (Join-Path $BackendDir 'storage\app\private')) { New-Item -ItemType Directory -Path (Join-Path $apiOut 'storage\app\private') -Force | Out-Null }

Write-Host "Backend vendored and built: $apiOut\dentalpro-backend.exe" -ForegroundColor Green
