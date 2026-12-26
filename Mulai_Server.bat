@echo off
title LingoZero - Server Lokal (http://localhost:8765)
echo Menjalankan LingoZero di http://localhost:8765 ...
start "" "http://localhost:8765"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8765
pause
