@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is required. Install Node.js LTS and retry.& pause & exit /b 1)
start "AI Video Editing Office server" /B node server.mjs
timeout /t 2 /nobreak >nul
start "AI Video Editing Office" http://127.0.0.1:4173
pause
