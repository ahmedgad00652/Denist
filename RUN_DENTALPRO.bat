@echo off
setlocal EnableExtensions EnableDelayedExpansion
title DentalPro - Install Requirements and Run All (Local Network)
cd /d "%~dp0"
set "ROOT=%CD%"
set "TOOLS=%LOCALAPPDATA%\DentalProTools"
if not exist "%TOOLS%" mkdir "%TOOLS%"
if not exist "%TOOLS%\logs" mkdir "%TOOLS%\logs"

echo ============================================================
echo   DentalPro - install requirements, install all, run all
echo   Mode: local network (this PC + other devices on the LAN)
echo ============================================================
echo.

rem ---------- 1) Node.js ----------
call :find_node
if not defined NODE_OK call :install_node
call :find_node
if not defined NODE_OK (set "FAILMSG=Node.js is not installed. Install Node.js LTS then run this file again." & goto :fail)
echo [OK] Node.js: & node -v

rem ---------- 2) C compiler and Rust ----------
call :find_gcc
if not defined GCC_OK call :install_gcc
call :find_gcc
call :find_rust
if not defined CARGO_OK (
  if not defined GCC_OK (set "FAILMSG=Rust needs a C compiler. Install WinLibs MinGW or Visual Studio Build Tools, then run this file again." & goto :fail)
  call :install_rust
  call :find_rust
)
if not defined CARGO_OK (set "FAILMSG=Rust is not installed. Install Rust from https://rustup.rs then run this file again." & goto :fail)
echo [OK] Rust: & call cargo --version

rem ---------- 3) PostgreSQL 17 portable ----------
call :find_pg
if not defined PGBIN call :install_pg
call :find_pg
if not defined PGBIN (set "FAILMSG=PostgreSQL 17 could not be prepared. Check your internet connection and run this file again." & goto :fail)
echo [OK] PostgreSQL: %PGBIN%
rem Portable PostgreSQL DLLs live in both bin and lib. Keep them on PATH so
rem Windows can load encoding/conversion modules for the postgres process.
set "PATH=%PGBIN%;%PGBIN%..\lib;%PATH%"
rem DentalPro stores Arabic text as UTF-8; avoid relying on the Windows console code page.
set "PGCLIENTENCODING=UTF8"

rem ---------- 4) Local backend environment ----------
set "LAN_IP="
for /f "usebackq delims=" %%I in (`powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%ROOT%\tooling\lan-ip.ps1"`) do if not defined LAN_IP set "LAN_IP=%%I"
set "APP_NAME=DentalPro"
set "APP_ENV=local"
set "APP_KEY=base64:3TTClPP7DpkVisGiJ40rjLlnh5f030UXlHFXjjX3bDQ="
set "APP_DEBUG=true"
set "APP_URL=http://127.0.0.1:8080"
if defined LAN_IP set "APP_URL=http://%LAN_IP%:8080"
set "LOG_CHANNEL=stderr"
set "LOG_LEVEL=info"
set "DB_CONNECTION=postgres"
set "DATABASE_URL=postgres://postgres@127.0.0.1:5433/dentalpro"
set "SESSION_DRIVER=database"
set "SESSION_LIFETIME=480"
set "SESSION_ENCRYPT=false"
set "SESSION_TABLE=sessions"
set "CACHE_STORE=database"
set "QUEUE_CONNECTION=database"
set "BCRYPT_ROUNDS=10"
set "BROADCAST_CONNECTION=log"
set "FILESYSTEM_DISK=local"
set "DENTALPRO_STORAGE_PATH=storage/app/private"
set "DENTALPRO_BACKUP_PATH=storage/app/backups"
set "MAIL_MAILER=log"
set "INERTIA_SSR=false"
rem The API stays on this PC only. The web server (port 8080) opens to the LAN and forwards to it.
set "SERVER_HOST=127.0.0.1"
set "SERVER_PORT=8000"

rem ---------- 5) PostgreSQL cluster + database ----------
set "PGDATA="
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%ROOT%\tooling\select-local-pgdata.ps1" -PgCtl "%PGBIN%pg_ctl.exe" > "%TOOLS%\pgdata-path.txt"
if errorlevel 1 (set "FAILMSG=Could not prepare the local database folder. Existing data was retained." & goto :fail)
set /p PGDATA=<"%TOOLS%\pgdata-path.txt"
if not defined PGDATA (set "FAILMSG=Local database folder was not selected." & goto :fail)

"%PGBIN%psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d postgres -tAc "SELECT 1" >nul 2>nul
if errorlevel 1 (
  if not exist "%PGDATA%\PG_VERSION" (
    echo [..] Creating local PostgreSQL data folder...
    "%PGBIN%initdb.exe" -D "%PGDATA%" -U postgres -A trust -E UTF8 --locale=C
    if errorlevel 1 (set "FAILMSG=PostgreSQL initdb failed." & goto :fail)
  )
  echo [..] Starting PostgreSQL on 127.0.0.1:5433...
  "%PGBIN%pg_ctl.exe" -D "%PGDATA%" -l "%TOOLS%\logs\postgres.log" -o "-p 5433 -h 127.0.0.1" start
  set "PG_UP="
  for /L %%I in (1,1,25) do (
    if not defined PG_UP (
      "%PGBIN%psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d postgres -tAc "SELECT 1" >"%TOOLS%\logs\postgres-healthcheck.log" 2>&1
      if not errorlevel 1 set "PG_UP=1"
      if not defined PG_UP ping -n 2 127.0.0.1 >nul
    )
  )
  if not defined PG_UP (
    echo [ERROR] PostgreSQL did not pass its connection check. Latest check:
    type "%TOOLS%\logs\postgres-healthcheck.log"
    set "FAILMSG=PostgreSQL health check failed. See %TOOLS%\logs\postgres.log"
    goto :fail
  )
)
echo [OK] PostgreSQL is running on 127.0.0.1:5433

"%PGBIN%psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='dentalpro'" | findstr /C:"1" >nul
if errorlevel 1 (
  echo [..] Creating database dentalpro...
  "%PGBIN%createdb.exe" -h 127.0.0.1 -p 5433 -U postgres dentalpro
  if errorlevel 1 (set "FAILMSG=Could not create the dentalpro database." & goto :fail)
)

rem ---------- 6) Web app: install dependencies + build ----------
echo.
echo [..] Installing web dependencies...
pushd "%ROOT%\dentalpro-ui-redesign"
call npm install --no-audit --no-fund
if errorlevel 1 (popd & set "FAILMSG=npm install failed in dentalpro-ui-redesign." & goto :fail)
echo [..] Building the web app...
set "VITE_DENTALPRO_SERVER_MODE=lan"
call npm run build
if errorlevel 1 (popd & set "FAILMSG=npm run build failed in dentalpro-ui-redesign." & goto :fail)
popd
echo [OK] Web app built.

rem ---------- 7) Backend: build + migrate + seed ----------
echo.
echo [..] Building the API. The first build can take several minutes...
taskkill /IM dentalpro-backend.exe /F >nul 2>nul
ping -n 2 127.0.0.1 >nul
set "CARGO_TARGET_DIR=%TOOLS%\cargo-target"
if exist "%TEMP%\dp-run\target\debug\dentalpro-backend.exe" set "CARGO_TARGET_DIR=%TEMP%\dp-run\target"
pushd "%ROOT%\rust\dentalpro-backend"
if not exist "storage\app\private" mkdir "storage\app\private"
if not exist "storage\app\backups" mkdir "storage\app\backups"
call cargo build --locked
if errorlevel 1 (popd & set "FAILMSG=cargo build failed in rust\dentalpro-backend." & goto :fail)
set "API_EXE=%CARGO_TARGET_DIR%\debug\dentalpro-backend.exe"

echo [..] Running database migrations...
"%API_EXE%" migrate --force
if errorlevel 1 (popd & set "FAILMSG=Database migrations failed." & goto :fail)
"%API_EXE%" db:seed
if errorlevel 1 (popd & set "FAILMSG=Database seeding failed." & goto :fail)
popd
echo [OK] API built and database is up to date.

rem ---------- 8) Start API and web server ----------
echo.
echo [..] Starting the API on http://127.0.0.1:8000 ...
start "DentalPro API" /min /D "%ROOT%\rust\dentalpro-backend" "%API_EXE%"

set "API_UP="
for /L %%I in (1,1,30) do (
  if not defined API_UP (
    curl.exe -s --fail -o nul http://127.0.0.1:8000/up
    if not errorlevel 1 set "API_UP=1"
    if not defined API_UP ping -n 2 127.0.0.1 >nul
  )
)
if not defined API_UP (set "FAILMSG=The API did not answer on http://127.0.0.1:8000/up" & goto :fail)
echo [OK] API is running.

set "WEB_UP="
netstat -ano | findstr /R /C:"0.0.0.0:8080 .*LISTENING" >nul
if not errorlevel 1 set "WEB_UP=1"
if not defined WEB_UP (
  rem Stop an old local-only web server on port 8080, if one is running.
  for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":8080 .*LISTENING"') do taskkill /PID %%P /F >nul 2>nul
  echo [..] Starting the web server for this PC and the local network on port 8080 ...
  start "DentalPro Web" /min /D "%ROOT%" node "tooling\local-proxy.mjs" 8080 8000 0.0.0.0
  for /L %%I in (1,1,15) do (
    if not defined WEB_UP (
      netstat -ano | findstr /R /C:"0.0.0.0:8080 .*LISTENING" >nul
      if not errorlevel 1 set "WEB_UP=1"
      if not defined WEB_UP ping -n 2 127.0.0.1 >nul
    )
  )
) else (
  echo [OK] The network web server is already running on port 8080.
)
if not defined WEB_UP (set "FAILMSG=The web server did not start on port 8080." & goto :fail)
echo [OK] Web server is listening on all network interfaces, port 8080.

rem ---------- 9) Windows Firewall: allow other devices to connect ----------
if not defined DP_SKIP_FIREWALL if defined LAN_IP (
  echo [..] Checking Windows Firewall for TCP port 8080 ...
  for /f "usebackq delims=" %%F in (`powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%ROOT%\tooling\allow-lan-firewall.ps1" -Port 8080`) do set "FW_RESULT=%%F"
  if "!FW_RESULT!"=="added" echo [OK] Windows Firewall rule added. Private and domain networks are allowed.
  if "!FW_RESULT!"=="exists" echo [OK] Windows Firewall rule already exists.
  if "!FW_RESULT!"=="denied" echo [WARN] Firewall change was cancelled. Other devices may not connect until you allow port 8080.
  if "!FW_RESULT!"=="failed" echo [WARN] Could not add the firewall rule. Allow TCP port 8080 in Windows Firewall manually.
) else (
  if not defined DP_SKIP_FIREWALL echo [WARN] No LAN IPv4 address was found. Connect this PC to the clinic network and run the file again.
)

echo.
echo ============================================================
echo   DentalPro is running.
echo.
echo   On this PC:       http://127.0.0.1:8080
if defined LAN_IP echo   Other devices:    http://%LAN_IP%:8080
if not defined LAN_IP echo   Other devices:    not available (no LAN IP found)
echo   API (this PC):    http://127.0.0.1:8000
echo   Database:         local PostgreSQL on 127.0.0.1:5433
echo   Database folder:  %PGDATA%
echo.
if defined LAN_IP echo   Open the "Other devices" link in the browser of any phone or PC on the same Wi-Fi/LAN.
echo   First run on a new database: create the doctor account in the browser.
echo   Stop the API and web server: close their minimized windows.
echo ============================================================
start "" "http://127.0.0.1:8080"
ping -n 5 127.0.0.1 >nul
exit /b 0

rem =================== helper routines ===================

:find_node
set "NODE_OK="
where node >nul 2>nul
if not errorlevel 1 set "NODE_OK=1"
if not defined NODE_OK if exist "%ProgramFiles%\nodejs\node.exe" (
  set "PATH=%ProgramFiles%\nodejs;!PATH!"
  set "NODE_OK=1"
)
goto :eof

:install_node
echo [..] Installing Node.js LTS with winget...
where winget >nul 2>nul
if errorlevel 1 (
  set "FAILMSG=Node.js is missing and winget is not available. Install Node.js LTS from https://nodejs.org"
  goto :eof
)
winget install --id OpenJS.NodeJS.LTS -e --silent --accept-package-agreements --accept-source-agreements
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
goto :eof

:find_gcc
set "GCC_OK="
where gcc >nul 2>nul
if not errorlevel 1 set "GCC_OK=1"
if not defined GCC_OK if exist "%TEMP%\dp-run\winlibs\mingw64\bin\gcc.exe" set "PATH=%TEMP%\dp-run\winlibs\mingw64\bin;!PATH!"
if not defined GCC_OK if exist "%TOOLS%\winlibs\mingw64\bin\gcc.exe" set "PATH=%TOOLS%\winlibs\mingw64\bin;!PATH!"
where gcc >nul 2>nul
if not errorlevel 1 set "GCC_OK=1"
goto :eof

:install_gcc
echo [..] Installing WinLibs MinGW with winget...
where winget >nul 2>nul
if errorlevel 1 goto :eof
winget install --id BrechtSanders.WinLibs.POSIX.UCRT -e --silent --accept-package-agreements --accept-source-agreements
if exist "%LOCALAPPDATA%\Microsoft\WinGet\Links\gcc.exe" set "PATH=%LOCALAPPDATA%\Microsoft\WinGet\Links;!PATH!"
for /d %%D in ("%LOCALAPPDATA%\Microsoft\WinGet\Packages\BrechtSanders.WinLibs*") do (
  if exist "%%~D\mingw64\bin\gcc.exe" set "PATH=%%~D\mingw64\bin;!PATH!"
)
for /d %%D in ("%ProgramFiles%\WinLibs*") do (
  if exist "%%~D\mingw64\bin\gcc.exe" set "PATH=%%~D\mingw64\bin;!PATH!"
)
goto :eof

:find_rust
set "CARGO_OK="
where cargo >nul 2>nul
if errorlevel 1 if exist "%USERPROFILE%\.cargo\bin\cargo.exe" set "PATH=%USERPROFILE%\.cargo\bin;!PATH!"
where cargo >nul 2>nul
if not errorlevel 1 set "CARGO_OK=1"
goto :eof

:install_rust
echo [..] Installing Rust stable GNU toolchain...
curl.exe -L --fail --silent --show-error https://win.rustup.rs/x86_64 -o "%TOOLS%\rustup-init.exe"
if errorlevel 1 (set "FAILMSG=Could not download rustup-init.exe." & goto :eof)
"%TOOLS%\rustup-init.exe" -y --default-toolchain stable-x86_64-pc-windows-gnu --profile minimal
if exist "%USERPROFILE%\.cargo\bin\cargo.exe" set "PATH=%USERPROFILE%\.cargo\bin;!PATH!"
goto :eof

:find_pg
set "PGBIN="
where pg_ctl >nul 2>nul
if not errorlevel 1 for /f "delims=" %%P in ('where pg_ctl') do if not defined PGBIN set "PGBIN=%%~dpP"
if not defined PGBIN if exist "%TEMP%\dp-run\pgsql\bin\pg_ctl.exe" set "PGBIN=%TEMP%\dp-run\pgsql\bin\"
if not defined PGBIN if exist "%TOOLS%\pgsql\bin\pg_ctl.exe" set "PGBIN=%TOOLS%\pgsql\bin\"
if not defined PGBIN if exist "%ProgramFiles%\PostgreSQL\17\bin\pg_ctl.exe" set "PGBIN=%ProgramFiles%\PostgreSQL\17\bin\"
if not defined PGBIN if exist "%ProgramFiles%\PostgreSQL\16\bin\pg_ctl.exe" set "PGBIN=%ProgramFiles%\PostgreSQL\16\bin\"
goto :eof

:install_pg
echo [..] Downloading PostgreSQL 17 portable. This file is about 330 MB...
if not exist "%TOOLS%\pg17.zip" (
  curl.exe -L --fail --retry 3 -o "%TOOLS%\pg17.zip" "https://get.enterprisedb.com/postgresql/postgresql-17.7-1-windows-x64-binaries.zip"
  if errorlevel 1 (set "FAILMSG=Could not download PostgreSQL 17." & goto :eof)
)
echo [..] Extracting PostgreSQL 17...
tar.exe -xf "%TOOLS%\pg17.zip" -C "%TOOLS%"
if not exist "%TOOLS%\pgsql\bin\pg_ctl.exe" powershell -NoProfile -Command "Expand-Archive -LiteralPath '%TOOLS%\pg17.zip' -DestinationPath '%TOOLS%' -Force"
goto :eof

:fail
echo.
echo [ERROR] !FAILMSG!
echo.
if not defined DP_NOPAUSE pause
exit /b 1
