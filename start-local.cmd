@echo off
REM Double-click to build and run the Fetchd prototype locally, then open http://localhost:4173/#/welcome
cd /d "%~dp0"
node scripts\gen-inventory.mjs || goto :fail
node scriptsuild.mjs || goto :fail
start "" "http://localhost:4173/#/welcome"
node scripts\serve.mjs 4173
goto :eof
:fail
echo Build failed. Is Node.js installed? Run: node --version
pause
