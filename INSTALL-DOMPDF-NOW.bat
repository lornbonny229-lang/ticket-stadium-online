@echo off
echo ========================================
echo Installing DomPDF Package for Laravel
echo ========================================
echo.

cd /d "d:\ticket stadium online\fresh-backend"

echo Current directory: %CD%
echo.

echo Installing barryvdh/laravel-dompdf...
echo.

composer require barryvdh/laravel-dompdf

echo.
echo ========================================
if %ERRORLEVEL% EQU 0 (
    echo SUCCESS! Package installed successfully.
    echo.
    echo Now clearing Laravel cache...
    php artisan config:clear
    php artisan cache:clear
    php artisan view:clear
    echo.
    echo ========================================
    echo ALL DONE! 
    echo.
    echo Next steps:
    echo 1. Restart your Laravel server: php artisan serve
    echo 2. Test PDF download from My Bookings page
    echo ========================================
) else (
    echo.
    echo ERROR: Installation failed!
    echo.
    echo Please try manually:
    echo 1. Open command prompt
    echo 2. cd "d:\ticket stadium online\fresh-backend"
    echo 3. composer require barryvdh/laravel-dompdf
    echo ========================================
)

echo.
pause
