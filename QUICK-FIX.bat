@echo off
echo ============================================
echo QUICK FIX - Restart Everything Clean
echo ============================================
echo.

echo [1] Killing all old server processes...
taskkill /F /IM "php.exe" 2>nul
taskkill /F /IM "node.exe" 2>nul
timeout /t 2 /nobreak >nul

echo [2] Clearing Laravel cache...
cd /d "d:\ticket stadium online\fresh-backend"
php artisan config:clear >nul 2>&1
php artisan cache:clear >nul 2>&1
php artisan route:clear >nul 2>&1
echo Cache cleared!

echo [3] Starting Backend (Port 8000)...
start "Backend" cmd /k "cd /d d:\ticket stadium online\fresh-backend && php artisan serve"
timeout /t 3 /nobreak >nul

echo [4] Starting Frontend (Port 5173)...
cd /d "d:\ticket stadium online\frontend"
start "Frontend" cmd /k "cd /d d:\ticket stadium online\frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ============================================
echo Servers started!
echo ============================================
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:8000/api
echo.
echo Login with:
echo   Email: admin@stadium.com
echo   Password: password
echo.
echo Press any key to open browser...
pause >nul
start http://localhost:5173
