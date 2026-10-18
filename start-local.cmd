@echo off
REM Double-click to build and run the Fetchd prototype locally, then open http://localhost:4173/#/welcome
cd /d "%~dp0"
node scripts\gen-inventory.mjs || goto :fail
node scripts\build.mjs || goto :fail
start "" "http://localhost:4173/#/welcome"
echo.
echo Fetchd prototype is running at http://localhost:4173/#/welcome
echo Close this window (or press Ctrl+C) to stop it.
node scripts\serve.mjs 4173
goto :eof
:fail
echo Build failed. Is Node.js installed? Run: node --version
pause
