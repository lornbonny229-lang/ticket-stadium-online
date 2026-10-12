@echo off
echo ============================================
echo   ADDING STAFF ROLE TO DATABASE
echo ============================================
echo.

cd /d "%~dp0"

echo Step 1: Running migration to add staff role...
php artisan migrate --force

echo.
echo Step 2: Adding staff user...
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
