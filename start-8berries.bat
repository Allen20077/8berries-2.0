
@echo off
setlocal
title 8Berries 2.0 Launcher

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

echo =====================================
echo        8BERRIES 2.0
echo =====================================

if not exist "%BACKEND%\app\main.py" (
    echo ERROR: Backend main.py not found.
    pause
    exit /b 1
)

if not exist "%FRONTEND%\package.json" (
    echo ERROR: Frontend package.json not found.
    pause
    exit /b 1
)

echo Starting FastAPI Backend...

start "8Berries Backend" /D "%BACKEND%" cmd /k "call .venv\Scripts\activate.bat && python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

timeout /t 5 /nobreak >nul

echo Starting React Frontend...

start "8Berries Frontend" /D "%FRONTEND%" cmd /k "npm run dev -- --host 0.0.0.0"

echo Waiting for Vite...

timeout /t 8 /nobreak >nul

echo Opening 8Berries in Chrome...

start "" chrome.exe "http://localhost:5173/"

echo.
echo =====================================
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo =====================================

pause
