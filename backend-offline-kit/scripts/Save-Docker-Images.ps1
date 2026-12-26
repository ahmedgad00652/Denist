#Requires -Version 5.1
<#
.SYNOPSIS
  Pulls the four container images on an online PC, tags them for DentalPro,
  and saves them into the offline bundle as docker\docker-images.tar.
#>
[CmdletBinding()]
param(
  [string]$OutDir = (Join-Path $PSScriptRoot '..\offline-bundle'),
  [string]$PostgresImage = 'postgres:17-alpine',
  [string]$RedisImage = 'redis:7-alpine',
  [string]$SockudoImage = 'ghcr.io/sockudo/sockudo:latest',
  [string]$CaddyImage = 'caddy:2-alpine'
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker is required to export images.' }
$dockerDir = Join-Path ([System.IO.Path]::GetFullPath($OutDir)) 'docker'
New-Item -ItemType Directory -Path $dockerDir -Force | Out-Null

$images = @(
  @{ Source = $PostgresImage; Local = 'dentalpro/postgres:17-offline' },
  @{ Source = $RedisImage; Local = 'dentalpro/redis:7-offline' },
  @{ Source = $SockudoImage; Local = 'dentalpro/sockudo:offline' },
  @{ Source = $CaddyImage; Local = 'dentalpro/caddy:offline' }
)

$digestLines = @()
foreach ($item in $images) {
  Write-Host "Pulling $($item.Source)..."
  & docker pull $item.Source
  if ($LASTEXITCODE -ne 0) { throw "docker pull failed: $($item.Source)" }
  & docker tag $item.Source $item.Local
  if ($LASTEXITCODE -ne 0) { throw "docker tag failed: $($item.Source)" }
  $digest = (& docker image inspect --format '{{index .RepoDigests 0}}' $item.Source 2>$null | Select-Object -First 1)
  $digestLines += "$($item.Local) <= $($item.Source) $digest"
}

$tar = Join-Path $dockerDir 'docker-images.tar'
& docker save -o $tar @($images | ForEach-Object { $_.Local })
if ($LASTEXITCODE -ne 0) { throw 'docker save failed.' }
$digestLines | Set-Content (Join-Path $dockerDir 'images.txt') -Encoding ascii
$hash = (Get-FileHash $tar -Algorithm SHA256).Hash.ToLowerInvariant()
"sha256=$hash" | Add-Content (Join-Path $dockerDir 'images.txt') -Encoding ascii

Write-Host "Docker images saved: $tar" -ForegroundColor Green
