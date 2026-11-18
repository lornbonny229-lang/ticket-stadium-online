@echo off
title Set MySQL Password
color 0E
cls

echo ============================================
echo   SET MYSQL PASSWORD
echo ============================================
echo.
echo This updates the DB_PASSWORD in fresh-backend\.env
echo Leave blank if MySQL has no password (default XAMPP).
echo.

set /p MYSQL_PASS=Enter your MySQL password (press Enter if none): 

REM Update the .env file password line
powershell -Command "(Get-Content '%~dp0fresh-backend\.env') -replace '^DB_PASSWORD=.*', 'DB_PASSWORD=%MYSQL_PASS%' | Set-Content '%~dp0fresh-backend\.env'"

echo.
echo [OK] Password updated in fresh-backend\.env
echo.
echo Now run RUN-APP.bat to start the application.
echo.
pause
