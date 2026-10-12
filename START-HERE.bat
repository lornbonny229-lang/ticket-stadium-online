@echo off
echo ============================================
echo Stadium Ticket Booking System
echo ============================================
echo.
echo This will start BOTH servers:
echo   Backend (Laravel): http://localhost:8000
echo   Frontend (React): http://localhost:5173
echo.
echo Make sure XAMPP MySQL is running!
echo.
pause

start "Backend Server" cmd /k "cd /d d:\ticket stadium online\backend && php artisan serve"
timeout /t 3 /nobreak >nul
start "Frontend Server" cmd /k "cd /d d:\ticket stadium online\frontend && npm run dev"

echo.
echo ============================================
echo SERVERS STARTED!
echo ============================================
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Login with:
echo   Admin: admin@stadium.com / password
echo   Customer: customer@stadium.com / password
echo.
echo Keep both terminal windows open!
echo.
pause
