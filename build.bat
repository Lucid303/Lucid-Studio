@echo off
where node >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org first, then run this again. & pause & exit /b)
call npm install
call npm run dist
echo.
echo Done. Your app is in the dist folder as Lucid-Studio-v*.exe - copy it anywhere, no install needed.
pause
