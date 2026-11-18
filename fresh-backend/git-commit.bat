@echo off
cd /d "c:\Users\USER\Desktop\ticket stadium online\fresh-backend"
git add composer.json composer.lock .agents\tasks\bakong-payment\.gitkeep install-bakong-deps.bat install-qr.bat install-qr2.bat install-qr3.bat > git-commit.log 2>&1
git commit -m "chore: add endroid/qr-code and barryvdh/laravel-dompdf; scaffold bakong task dir; add Telegram env vars" >> git-commit.log 2>&1
echo ExitCode=%ERRORLEVEL% >> git-commit.log
