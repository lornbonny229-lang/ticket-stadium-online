@echo off
cd /d "c:\Users\USER\Desktop\ticket stadium online\fresh-backend"
composer update endroid/qr-code barryvdh/laravel-dompdf --no-interaction --no-scripts --ignore-platform-req=php > install-qr3.log 2>&1
echo ExitCode=%ERRORLEVEL% >> install-qr3.log
