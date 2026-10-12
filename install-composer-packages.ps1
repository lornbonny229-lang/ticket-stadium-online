# Install Composer Packages for Stadium Ticket Booking System
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Installing Composer Packages" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Set-Location "d:\ticket stadium online\backend"

Write-Host "Clearing composer cache..." -ForegroundColor Yellow
composer clear-cache

Write-Host ""
Write-Host "Installing packages (this may take 2-5 minutes)..." -ForegroundColor Yellow
Write-Host ""

$env:COMPOSER_PROCESS_TIMEOUT = 600
composer install --ignore-platform-reqs --no-interaction --prefer-dist -vvv

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "Checking installation..." -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green

if (Test-Path "vendor\autoload.php") {
    Write-Host "SUCCESS: Composer packages installed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Now running migrations..." -ForegroundColor Yellow
    php artisan migrate --force
    Write-Host ""
    Write-Host "Seeding database..." -ForegroundColor Yellow
    php artisan db:seed --force
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "SETUP COMPLETE!" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can now login with:" -ForegroundColor Cyan
    Write-Host "Admin: admin@stadium.com / password" -ForegroundColor White
    Write-Host "Customer: customer@stadium.com / password" -ForegroundColor White
} else {
    Write-Host "ERROR: Composer installation failed" -ForegroundColor Red
    Write-Host "Please run manually:" -ForegroundColor Yellow
    Write-Host "cd 'd:\ticket stadium online\backend'" -ForegroundColor White
    Write-Host "composer install --ignore-platform-reqs" -ForegroundColor White
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
