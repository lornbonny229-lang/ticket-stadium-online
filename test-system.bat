@echo off
echo ========================================
echo TESTING STADIUM TICKET BOOKING SYSTEM
echo ========================================
echo.

echo [1] Testing Database...
cd /d "d:\ticket stadium online\fresh-backend"
php -r "$db = new PDO('sqlite:database/database.sqlite'); echo 'Users: ' . $db->query('SELECT COUNT(*) FROM users')->fetchColumn() . PHP_EOL; $users = $db->query('SELECT email, role FROM users')->fetchAll(PDO::FETCH_ASSOC); foreach($users as $u) { echo '  - ' . $u['email'] . ' (' . $u['role'] . ')' . PHP_EOL; }"
echo.

echo [2] Testing Backend API...
php artisan route:list --path=auth
echo.

echo [3] Clearing Laravel Cache...
php artisan config:clear
php artisan cache:clear
echo Cache cleared!
echo.

echo [4] Testing Login API...
curl -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"email\":\"admin@stadium.com\",\"password\":\"password\"}" 2>nul
echo.
echo.

echo ========================================
echo Test complete! Check output above.
echo ========================================
pause
