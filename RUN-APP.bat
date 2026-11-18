@echo off
title Stadium Ticket App - Setup and Run
color 0A
cls

echo ============================================
echo   STADIUM TICKET APP - SETUP AND RUN
echo ============================================
echo.

REM ---- Check PHP ----
php --version >nul 2>&1
if errorlevel 1 (
    color 0C
    echo [ERROR] PHP is not found in PATH.
    echo.
    echo Common fixes:
    echo  - XAMPP:   Add C:\xampp\php to Windows PATH
    echo  - Laragon: Should work automatically
    echo  - WampServer: Add C:\wamp64\bin\php\phpX.X.X to PATH
    echo.
    pause
    exit /b 1
)
echo [OK] PHP found
php --version 2>&1 | findstr /R "PHP [0-9]"
echo.

REM ---- Check Node ----
node --version >nul 2>&1
if errorlevel 1 (
    color 0C
    echo [ERROR] Node.js is not found. Install from https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js found - %NODE_ENV%
node --version
echo.

REM ---- Create MySQL database ----
mysql -u root -e "CREATE DATABASE IF NOT EXISTS stadium_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" >nul 2>&1
if not errorlevel 1 (
    echo [OK] MySQL database 'stadium_booking' is ready
) else (
    echo [WARN] Could not auto-create database.
    echo        If MySQL needs a password, open phpMyAdmin and create:
    echo        database name: stadium_booking
    echo        charset: utf8mb4  collation: utf8mb4_unicode_ci
)
echo.

echo ============================================
echo   SETTING UP BACKEND
echo ============================================
echo.

cd /d "%~dp0fresh-backend"

echo [1/5] Clearing caches...
php artisan config:clear >nul 2>&1
php artisan cache:clear  >nul 2>&1
php artisan view:clear   >nul 2>&1
echo [OK] Caches cleared

echo [2/5] Running migrations...
php artisan migrate --force
if errorlevel 1 (
    color 0C
    echo.
    echo [ERROR] Migration failed!
    echo.
    echo Troubleshooting:
    echo  1. Is MySQL running? Open XAMPP/Laragon and start MySQL
    echo  2. Does the database exist? Create 'stadium_booking' in phpMyAdmin
    echo  3. Wrong password? Run SET-MYSQL-PASSWORD.bat first
    echo  4. Check fresh-backend\.env for DB settings
    echo.
    pause
    exit /b 1
)
echo [OK] Migrations complete

echo [3/5] Seeding database...
php artisan db:seed --force >nul 2>&1
if errorlevel 1 (
    echo [WARN] Seeding had errors (data may already exist) - continuing...
) else (
    echo [OK] Database seeded with sample data
)

echo [4/5] Creating storage link...
php artisan storage:link >nul 2>&1
echo [OK] Storage ready

echo [5/5] Checking frontend dependencies...
if not exist "%~dp0frontend\node_modules\" (
    echo Installing npm packages (first run - may take a few minutes)...
    cd /d "%~dp0frontend"
    npm install
    cd /d "%~dp0fresh-backend"
    echo [OK] Dependencies installed
) else (
    echo [OK] node_modules already exists
)

echo.
echo ============================================
echo   STARTING SERVERS
echo ============================================
echo.

REM Start backend
start "Laravel Backend :8000" cmd /k "cd /d "%~dp0fresh-backend" && color 0B && echo Backend running on http://localhost:8000 && echo Press CTRL+C to stop && echo. && php artisan serve --port=8000"

REM Small delay so backend starts first
timeout /t 2 /nobreak >nul

REM Start frontend
start "Vite Frontend :5173" cmd /k "cd /d "%~dp0frontend" && color 0E && echo Frontend running on http://localhost:5173 && echo Press CTRL+C to stop && echo. && npm run dev"

echo.
echo ============================================
echo  APP IS STARTING - Opening browser...
echo ============================================
echo.
echo   Customer Site:  http://localhost:5173
echo   Admin Panel:    http://localhost:5173/admin
echo.
echo   Admin Login:    admin@stadium.com / password
echo   Staff Login:    staff@stadium.com / password
echo   Customer:       customer@stadium.com / password
echo.
echo Two server windows have opened.
echo Keep them running while using the app.
echo.

timeout /t 3 /nobreak >nul
start http://localhost:5173

echo Done! You can close this window.
pause
