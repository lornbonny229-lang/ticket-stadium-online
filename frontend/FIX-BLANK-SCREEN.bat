@echo off
echo ============================================
echo FIX BLANK SCREEN - Testing Components
echo ============================================
echo.

echo Step 1: Backup current App.jsx
cd /d "d:\ticket stadium online\frontend\src"
copy App.jsx App.jsx.backup >nul 2>&1

echo Step 2: Use minimal test App
copy App.test.jsx App.jsx >nul 2>&1

echo Step 3: Restart frontend
cd /d "d:\ticket stadium online"
taskkill /F /IM "node.exe" >nul 2>&1
timeout /t 2 /nobreak >nul

cd /d "d:\ticket stadium online\frontend"
start "Frontend Test" cmd /k "npm run dev"

echo.
echo ============================================
echo Test started!
echo ============================================
echo.
echo Open: http://localhost:5173
echo.
echo If you see "React is Working!":
echo   - React works, issue is in components
echo   - Press any key to restore original App
echo.
echo If still blank:
echo   - Check browser console (F12)
echo   - Look for error messages
echo.
pause

echo.
echo Restoring original App.jsx...
cd /d "d:\ticket stadium online\frontend\src"
copy App.jsx.backup App.jsx >nul 2>&1
del App.jsx.backup >nul 2>&1

echo Done! Restart servers to use original app.
pause
