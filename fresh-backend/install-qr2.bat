@echo off
cd /d "c:\Users\USER\Desktop\ticket stadium online\fresh-backend"
composer update endroid/qr-code --no-interaction --no-audit --ignore-platform-req=php > install-qr2.log 2>&1
echo ExitCode=%ERRORLEVEL% >> install-qr2.log
