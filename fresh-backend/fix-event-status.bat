@echo off
cd /d "%~dp0"
echo Updating event statuses...
php fix-event-status.php
echo.
pause
