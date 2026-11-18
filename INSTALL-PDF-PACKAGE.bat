@echo off
echo ==========================================
echo Installing PDF Package for Ticket System
echo ==========================================
echo.

cd "d:\ticket stadium online\fresh-backend"

echo Installing Laravel DomPDF package...
echo This may take a few minutes...
echo.

composer require barryvdh/laravel-dompdf

echo.
echo ==========================================
if %ERRORLEVEL% EQU 0 (
    echo ✓ Installation completed successfully!
    echo.
    echo You can now:
    echo 1. Download PDF tickets from My Bookings page
    echo 2. View tickets in browser
    echo 3. Print professional ticket documents
) else (
    echo ✗ Installation failed!
    echo.
    echo Try running manually:
    echo cd "d:\ticket stadium online\fresh-backend"
    echo composer require barryvdh/laravel-dompdf
)
echo ==========================================
echo.
pause
