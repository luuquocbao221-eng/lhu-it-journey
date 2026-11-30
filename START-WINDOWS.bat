@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   LHU IT Journey (2026-2030) - Khoi dong Website
echo   GIU CUA SO DEN NAY MO TRONG KHI DUNG WEB!
echo ========================================================

if not exist "package.json" (
    echo [LOI] Ban dang mo truc tiep trong file ZIP!
    echo Hay GIAI NEN ^(Extract All^) thu muc ra ngoai roi chay lai.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/2] Dang cai dat thu vien lan dau ^(mat khoang 30-60 giay^)...
    call npm.cmd install
    if errorlevel 1 (
        echo [LOI] Khong chay duoc npm. Hay kiem tra may da cai Node.js chua!
        pause
        exit /b 1
    )
)

echo [2/2] Dang khoi dong may chu tai http://localhost:3000 ...
start /b cmd /c "timeout /t 4 /nobreak >nul & start http://localhost:3000"
call npm.cmd run dev
pause
