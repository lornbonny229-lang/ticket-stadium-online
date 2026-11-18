@echo off
cd /d "c:\Users\USER\Desktop\ticket stadium online\fresh-backend"
composer update endroid/qr-code --no-interaction --no-scripts > install-qr.log 2>&1
echo %ERRORLEVEL% > install-qr-exit.txt
