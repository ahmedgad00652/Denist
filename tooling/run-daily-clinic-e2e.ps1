param(
    [string]$PostgresHost = '127.0.0.1',
    [int]$PostgresPort = 5432,
    [string]$PostgresUser = 'postgres',
    [string]$TestGrep = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root 'rust/dentalpro-backend'
$web = Join-Path $root 'dentalpro-ui-redesign'
$binary = Join-Path $backend 'target/debug/dentalpro-backend.exe'
if (!(Test-Path -LiteralPath $binary)) { throw 'Build the backend with cargo build --locked first.' }
foreach ($port in @(8002, 8082)) {
    if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) {
        throw "Port $port is already in use. Stop the existing test server first."
    }
}
$runId = [guid]::NewGuid().ToString('N')
$database = "dentalpro_e2e_$runId"
$logs = Join-Path ([System.IO.Path]::GetTempPath()) "dentalpro-e2e-$runId"
New-Item -ItemType Directory -Path $logs | Out-Null
$server = $null
$proxy = $null
$environmentKeys = @('DATABASE_URL', 'APP_KEY', 'APP_ENV', 'APP_DEBUG', 'SESSION_DRIVER', 'QUEUE_CONNECTION', 'BROADCAST_CONNECTION', 'DENTALPRO_E2E_RUN_ID')
$previousEnvironment = @{}
foreach ($key in $environmentKeys) { $previousEnvironment[$key] = [Environment]::GetEnvironmentVariable($key, 'Process') }
try {
    & createdb -h $PostgresHost -p $PostgresPort -U $PostgresUser $database
    if ($LASTEXITCODE -ne 0) { throw 'Could not create the synthetic database.' }
    $user = [uri]::EscapeDataString($PostgresUser)
    $credentials = $user
    if ($env:PGPASSWORD) { $credentials += ':' + [uri]::EscapeDataString($env:PGPASSWORD) }
    $env:DATABASE_URL = "postgres://${credentials}@${PostgresHost}:${PostgresPort}/$database"
    $env:APP_KEY = 'base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='
    $env:APP_ENV = 'testing'
    $env:APP_DEBUG = 'true'
    $env:SESSION_DRIVER = 'database'
    $env:QUEUE_CONNECTION = 'sync'
    $env:BROADCAST_CONNECTION = 'log'
    $env:DENTALPRO_E2E_RUN_ID = $runId
    Push-Location $backend
    try {
        & $binary migrate --force
        if ($LASTEXITCODE -ne 0) { throw 'Migration failed.' }
        & $binary db:seed
        if ($LASTEXITCODE -ne 0) { throw 'Seeding failed.' }
    } finally { Pop-Location }
    Push-Location $web
    try {
        & npm run build
        if ($LASTEXITCODE -ne 0) { throw 'Web build failed.' }
    } finally { Pop-Location }
    $server = Start-Process -FilePath $binary -ArgumentList 'serve','--host','127.0.0.1','--port','8002' -WorkingDirectory $backend -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logs 'backend.out.log') -RedirectStandardError (Join-Path $logs 'backend.err.log') -PassThru
    $proxy = Start-Process -FilePath (Get-Command node).Source -ArgumentList @('"' + (Join-Path $root 'tooling/local-proxy.mjs') + '"', '8082', '8002') -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logs 'proxy.out.log') -RedirectStandardError (Join-Path $logs 'proxy.err.log') -PassThru
    $ready = $false
    for ($i = 0; $i -lt 60; $i++) {
        try {
            $identity = Invoke-RestMethod 'http://127.0.0.1:8082/__e2e/identity' -TimeoutSec 2
            $health = Invoke-WebRequest 'http://127.0.0.1:8002/up' -UseBasicParsing -TimeoutSec 2
            if ($identity.runId -eq $runId -and $health.StatusCode -eq 200) { $ready = $true; break }
        } catch { }
        Start-Sleep -Seconds 1
    }
    if (!$ready) { throw "Test servers did not start. See $logs" }
    Push-Location $web
    try {
        if ($TestGrep) { & npm run test:e2e -- --grep $TestGrep }
        else { & npm run test:e2e }
        if ($LASTEXITCODE -ne 0) { throw 'Daily clinic browser test failed.' }
    } finally { Pop-Location }
} finally {
    if ($proxy -and !$proxy.HasExited) { Stop-Process -Id $proxy.Id }
    if ($server -and !$server.HasExited) { Stop-Process -Id $server.Id }
    foreach ($key in $environmentKeys) { [Environment]::SetEnvironmentVariable($key, $previousEnvironment[$key], 'Process') }
    Write-Host "Synthetic database retained for inspection: $database"
    Write-Host "Test logs: $logs"
}
