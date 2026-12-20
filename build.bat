@echo off
where node >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org first, then run this again. & pause & exit /b)
call npm install
call npm run dist
echo.
echo Done. Your app is dist\Lucid-Studio-v1.12.2.exe - copy it anywhere, no install needed.
pause
