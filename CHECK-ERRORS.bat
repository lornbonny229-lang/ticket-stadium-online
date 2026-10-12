@echo off
echo ==========================================
echo CHECKING FOR ERRORS
echo ==========================================
echo.

echo [1] Checking if servers are running...
netstat -ano | findstr "8000 5173" | findstr "LISTENING"
echo.

echo [2] Testing Backend API...
curl -s http://localhost:8000/api/auth/login -X POST -H "Content-Type: application/json" -d "{\"email\":\"admin@stadium.com\",\"password\":\"password\"}" 
echo.
echo.

echo [3] Testing Frontend...
curl -s http://localhost:5173 | findstr "root"
echo.

echo [4] Checking for npm errors...
cd /d "d:\ticket stadium online\frontend"
npm list --depth=0 2>&1 | findstr "UNMET"
echo.

echo ==========================================
echo Check complete!
echo ==========================================
echo.
echo If you see an interface error:
echo 1. Open browser DevTools (F12)
echo 2. Check Console tab for red errors
echo 3. Check Network tab for failed requests
echo 4. Send me the error message
echo.
pause
