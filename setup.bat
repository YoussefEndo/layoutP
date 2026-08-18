@echo off
setlocal EnableDelayedExpansion
title LayoutFlow - Setup
cd /d "%~dp0"

echo ==================================================
echo    LayoutFlow  -  One-time setup
echo    Installs, configures and starts the app
echo ==================================================
echo.

REM ============ [1/5] Check Node.js ============
echo [1/5] Checking Node.js...
node -v >nul 2>&1
if errorlevel 1 (
    echo.
    echo   [ERROR] Node.js not found!
    echo   Install Node.js 20.9 or newer from https://nodejs.org
    echo   then run this script again.
    echo.
    pause
    exit /b 1
)
for /f "delims=." %%a in ('node -v') do set "NODE_MAJOR=%%a"
set "NODE_MAJOR=!NODE_MAJOR:~1!"
for /f "delims=" %%v in ('node -v') do echo   Found: %%v
if !NODE_MAJOR! LSS 20 (
    echo.
    echo   [ERROR] Node.js !NODE_MAJOR! is too old - Node 20.9 or newer is required.
    echo   Install the latest LTS from https://nodejs.org then re-run this script.
    echo.
    pause
    exit /b 1
)
echo.

REM ============ [2/5] Install dependencies ============
echo [2/5] Installing dependencies (this can take a few minutes)...
call npm install
if errorlevel 1 (
    echo.
    echo   [ERROR] npm install failed. Check your internet connection and try again.
    echo.
    pause
    exit /b 1
)
echo.

REM ============ [3/5] Create .env ============
echo [3/5] Checking .env file...
if exist ".env" (
    echo   .env already exists - keeping your settings.
) else (
    echo   Creating .env with a random JWT secret...
    for /f "delims=" %%s in ('powershell -NoProfile -Command "$c=[char[]]'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; -join (Get-Random -Count 48 -InputObject $c)"') do set "JWT=%%s"
    if "!JWT!"=="" (
        echo.
        echo   [ERROR] Could not generate a JWT secret (PowerShell unavailable?).
        echo   Create a .env file manually - see .env.example for the format.
        echo.
        pause
        exit /b 1
    )
    (
        echo DATABASE_URL="sqlserver://localhost;database=LayoutFlow;integratedSecurity=true;trustServerCertificate=true;encrypt=true;instanceName=SQLEXPRESS;"
        echo JWT_SECRET="!JWT!"
    ) > ".env"
    echo   .env created.
    echo   Note: defaults target SQL Server Express with Windows
    echo   authentication. If your SQL Server setup differs, edit
    echo   .env and run this script again.
)
echo.

REM ============ [4/5] Create database schema ============
echo [4/5] Creating the database and tables (prisma db push)...
call npx prisma db push
if errorlevel 1 (
    echo.
    echo   [ERROR] Could not create the database.
    echo   - Is SQL Server Express installed and running?
    echo   - Check the DATABASE_URL inside .env
    echo.
    pause
    exit /b 1
)
echo.

REM ============ [5/5] Seed the database ============
echo [5/5] Seeding database (roles, permissions, admin user)...
call npm run seed
if errorlevel 1 (
    echo.
    echo   [ERROR] Seeding failed.
    echo.
    pause
    exit /b 1
)

REM ============ Start the app ============
echo.
echo ==================================================
echo    Setup complete!
echo    Open  http://localhost:3000  in your browser
echo    Login: admin@layoutflow.com  /  admin1234
echo    (press Ctrl+C to stop the server)
echo ==================================================
echo.
call npm run dev
pause
