@echo off
echo ============================================
echo Stadium Ticket Booking System - Setup
echo ============================================
echo.

cd /d "d:\ticket stadium online\backend"

echo [1/5] Installing Composer Dependencies...
composer install --no-audit --ignore-platform-reqs --no-interaction
if errorlevel 1 (
    echo WARNING: Composer install had issues, trying update...
    composer update --no-audit --ignore-platform-reqs --no-interaction
)

echo.
echo [2/5] Checking vendor folder...
if exist "vendor\autoload.php" (
    echo SUCCESS: Composer packages installed!
) else (
    echo ERROR: Vendor folder not created. Please run manually:
    echo cd "d:\ticket stadium online\backend"
    echo composer install
    pause
    exit /b 1
)

echo.
echo [3/5] Running Database Migrations...
php artisan migrate --force
if errorlevel 1 (
    echo.
    echo ERROR: Migration failed. Make sure MySQL is running in XAMPP
    echo and database 'stadium_booking' exists.
    echo.
    pause
)

echo.
echo [4/5] Seeding Database...
php artisan db:seed --force

echo.
echo [5/5] Setup Complete!
echo.
echo ============================================
echo READY TO START SERVERS
echo ============================================
echo.
echo Opening 2 terminal windows:
echo   1. Backend Server (Laravel) - http://localhost:8000
echo   2. Frontend Server (React) - http://localhost:5173
echo.
pause

start "Stadium Backend - Laravel" cmd /k "cd /d d:\ticket stadium online\backend && echo Backend Server Starting... && php artisan serve"
timeout /t 5 /nobreak >nul
start "Stadium Frontend - React" cmd /k "cd /d d:\ticket stadium online\frontend && echo Frontend Server Starting... && npm run dev"

echo.
echo ============================================
echo SERVERS ARE STARTING!
echo ============================================
echo.
echo Backend API: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Login Credentials:
echo   Admin: admin@stadium.com / password
echo   Customer: customer@stadium.com / password
echo.
echo Keep both terminal windows open!
echo Close this window when done.
pause
