@echo off
cd /d "c:\Users\USER\Desktop\ticket stadium online\fresh-backend"
echo Installing endroid/qr-code...
composer require endroid/qr-code --no-interaction
echo.
echo Installing barryvdh/laravel-dompdf...
composer require barryvdh/laravel-dompdf --no-interaction
echo.
echo Done.
