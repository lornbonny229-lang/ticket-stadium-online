@echo off
cls
echo ========================================
echo HOMEPAGE CMS SETUP
echo ========================================
echo.

cd /d "d:\ticket stadium online\fresh-backend"

echo Step 1: Running migrations...
echo.
php artisan migrate --force

echo.
echo Step 2: Creating upload directories...
if not exist "public\uploads\homepage" mkdir "public\uploads\homepage"
if not exist "public\uploads\homepage\items" mkdir "public\uploads\homepage\items"

echo.
echo Step 3: Clearing cache...
php artisan config:clear
php artisan route:clear
php artisan cache:clear

echo.
echo ========================================
echo SETUP COMPLETE!
echo.
echo Backend is ready!
echo.
echo Next steps:
echo 1. I'll create the admin frontend pages
echo 2. Admin can manage ALL homepage content
echo 3. Images, text, buttons - everything!
echo ========================================
echo.
pause
