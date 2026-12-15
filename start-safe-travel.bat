@echo off
REM Starts the Safe Travel backend (port 5000) and website (port 3000)
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo Node.js was not found. Install Node.js 18 or newer, then run this again.
    pause
    exit /b 1
)

if not exist "backend\node_modules" (
    echo Installing backend packages...
    pushd backend
    call npm install
    popd
)
if not exist "frontend\node_modules" (
    echo Installing website packages...
    pushd frontend
    call npm install
    popd
)

start "Safe Travel - Backend" /D "%~dp0backend" cmd /k "npm run dev"
echo Starting the backend...
timeout /t 5 /nobreak >nul
start "Safe Travel - Website" /D "%~dp0frontend" cmd /k "npm run dev -- --strictPort"
