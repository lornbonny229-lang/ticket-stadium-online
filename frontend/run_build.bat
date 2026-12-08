@echo off
cd /d "c:\Users\USER\Desktop\ticket stadium online\frontend"
npm run build > build_result.txt 2>&1
echo EXIT_CODE=%ERRORLEVEL% >> build_result.txt
