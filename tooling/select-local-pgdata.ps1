param([Parameter(Mandatory = $true)][string]$PgCtl)

$ErrorActionPreference = 'Stop'
$permanent = Join-Path $env:LOCALAPPDATA 'DentalProTools\pgdata'
$legacy = Join-Path $env:TEMP 'dp-run\pgdata'
if (Test-Path -LiteralPath (Join-Path $permanent 'PG_VERSION')) {
    Write-Output $permanent
    exit 0
}
if (!(Test-Path -LiteralPath (Join-Path $legacy 'PG_VERSION'))) {
    Write-Output $permanent
    exit 0
}

# Copy a stopped cluster only. Keep the original as a recovery copy.
& $PgCtl status -D $legacy 2>$null | Out-Null
if ($LASTEXITCODE -eq 0 -or (Test-Path -LiteralPath (Join-Path $legacy 'postmaster.pid'))) {
    Write-Output $legacy
    exit 0
}
$parent = Split-Path -Parent $permanent
New-Item -ItemType Directory -Path $parent -Force | Out-Null
$stage = Join-Path $parent ('pgdata-migration-' + [guid]::NewGuid().ToString('N'))
Copy-Item -LiteralPath $legacy -Destination $stage -Recurse
if (!(Test-Path -LiteralPath (Join-Path $stage 'PG_VERSION'))) { throw 'Local database copy could not be verified.' }
if (Test-Path -LiteralPath $permanent) { throw 'The destination already exists. The original database was retained.' }
Move-Item -LiteralPath $stage -Destination $permanent
Write-Output $permanent
