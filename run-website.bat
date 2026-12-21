@echo off
cd /d "%~dp0"
echo Starting local server for Akshar Studio at http://localhost:8000 ...
echo Website: http://localhost:8000/
echo Admin Panel: http://localhost:8000/admin.html (Set your private PIN on first visit)
echo Keep this window open while viewing. Press Ctrl+C to stop.
start "" cmd /c "timeout /t 1 /nobreak >nul & start http://localhost:8000"
python -m http.server 8000
pause
