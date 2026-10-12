@echo off
echo Starting Backend Server...
cd /d "d:\ticket stadium online\fresh-backend"
start "Backend Server" cmd /k "php artisan serve"

timeout /t 2 /nobreak >nul

echo Starting Frontend Server...
cd /d "d:\ticket stadium online\frontend"
start "Frontend Server" cmd /k "npm run dev"

echo.
echo Servers started!
echo Backend:  http://localhost:8000/api
echo Frontend: http://localhost:5173
echo.
echo Login: admin@stadium.com / password
