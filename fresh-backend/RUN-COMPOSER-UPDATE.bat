@echo off
cls
echo ========================================
echo UPDATING COMPOSER DEPENDENCIES
echo ========================================
echo.
echo This will install the DomPDF package...
echo Please wait, this may take 2-5 minutes.
echo.
echo ========================================
echo.

composer update

echo.
echo ========================================
if %ERRORLEVEL% EQU 0 (
    echo SUCCESS! Dependencies updated.
    echo.
    echo Clearing Laravel cache...
    php artisan config:clear
    php artisan cache:clear
    php artisan view:clear
    echo.
    echo ========================================
    echo DONE! 
    echo.
    echo Next: Restart your Laravel server
    echo   1. Press Ctrl+C to stop current server
    echo   2. Run: php artisan serve
    echo   3. Test PDF download from My Bookings
    echo ========================================
) else (
    echo.
    echo ERROR: Update failed!
    echo Please check the error messages above.
)

echo.
pause
