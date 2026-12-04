@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js kurulu degil: https://nodejs.org & pause & exit /b 1)
start "" http://localhost:4173
node sunucu.mjs
pause
