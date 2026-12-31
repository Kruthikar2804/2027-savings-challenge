@echo off
setlocal
title 2027 Savings Challenge - Dev Server

cd /d "%~dp0"

echo.
echo ============================================
echo    2027 Savings Challenge - Auto Launcher
echo ============================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Installing dependencies...
  call npm.cmd install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
) else (
  echo [1/3] Dependencies already installed.
)

if not exist ".env.local" (
  echo.
  echo [NOTE] .env.local not found yet.
  echo        Copy .env.example to .env.local and add your Supabase
  echo        VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
  echo        to enable sign-in and database sync.
  echo.
)

echo [2/3] Opening browser at http://localhost:5173 ...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5173"

echo [3/3] Starting Vite dev server... (Press Ctrl+C to stop)
echo.
call npm.cmd run dev -- --port 5173

endlocal
