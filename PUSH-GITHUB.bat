@echo off
chcp 65001 >nul
cd /d "C:\Users\luuqu\.gemini\antigravity\scratch\lhu-it-journey"
set "PATH=C:\Users\luuqu\.gemini\antigravity\scratch\mingit\cmd;%PATH%"

echo ========================================================
echo   Dang day ma nguon len GitHub:
echo   https://github.com/luuquocbao221-eng/lhu-it-journey
echo ========================================================
echo.
echo Neu cua so "Connect to GitHub" hien len, hay bam nut xanh
echo "Sign in with your browser" de xac nhan!
echo.

git push -u origin main

if errorlevel 1 (
    echo.
    echo [!] Chua day thanh cong. Kiem tra da dang nhap GitHub tren trinh duyet chua!
) else (
    echo.
    echo [THANH CONG 100%%] Da day toan bo code len GitHub!
    start "" "https://github.com/luuquocbao221-eng/lhu-it-journey"
)
pause
