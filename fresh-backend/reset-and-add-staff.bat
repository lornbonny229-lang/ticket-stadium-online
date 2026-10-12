@echo off
echo ============================================
echo   RESETTING MIGRATION AND ADDING STAFF
echo ============================================
echo.

cd /d "%~dp0"

echo Step 1: Rolling back the failed migration...
php artisan migrate:rollback --step=1 --force

echo.
echo Step 2: Running migration to add staff role...
php artisan migrate --force

echo.
echo Step 3: Adding staff user...
php add_staff_user.php

echo.
echo ============================================
echo   DONE!
echo ============================================
echo.
echo Staff user login credentials:
echo Email: staff@stadium.com
echo Password: password
echo.
pause
