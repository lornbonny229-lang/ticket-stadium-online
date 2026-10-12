@echo off
echo ============================================
echo STADIUM TICKET BOOKING SYSTEM
echo One-Time Installation
echo ============================================
echo.
echo This will:
echo  1. Install Composer packages (may take 2-5 minutes)
echo  2. Run database migrations
echo  3. Seed demo data
echo.
echo Make sure MySQL is running in XAMPP!
echo.
pause

cd /d "d:\ticket stadium online\backend"
echo [1/3] Installing Composer packages...
composer install --ignore-platform-reqs --prefer-dist --no-interaction

if exist "vendor\autoload.php" (
    echo.
    echo SUCCESS: Packages installed!
    echo.
    echo [2/3] Running database migrations...
    php artisan migrate --force
    
    echo.
    echo [3/3] Seeding database...
    php artisan db:seed --force
    
    echo.
    echo ============================================
    echo INSTALLATION COMPLETE!
    echo ============================================
    echo.
    echo Login credentials:
    echo   Admin: admin@stadium.com / password
    echo   Customer: customer@stadium.com / password
    echo.
    echo Next: Double-click START-HERE.bat to launch servers
    echo.
) else (
    echo.
    echo ERROR: Composer installation failed!
    echo.
    echo Please try running this manually:
    echo cd "d:\ticket stadium online\backend"
    echo composer install --ignore-platform-reqs
    echo.
)

pause
