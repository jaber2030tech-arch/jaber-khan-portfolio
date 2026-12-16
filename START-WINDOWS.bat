@echo off
title Jaber Khan Portfolio
cd /d %~dp0
echo Checking Node.js...
node -v >nul 2>&1
if errorlevel 1 (
  echo Node.js is not installed. Please install the LTS version from https://nodejs.org
  pause
  exit /b
)
if not exist node_modules (
  echo Installing packages for the first time. Please wait...
  call npm install
)
echo.
echo Starting website at http://localhost:5173
echo Admin dashboard: http://localhost:5173/admin
echo First admin password: admin123
echo Press Ctrl+C to stop.
echo.
start http://localhost:5173
call npm run dev
pause
