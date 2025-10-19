@echo off
chcp 65001 > nul
echo 🎯 启动 Dream Dialogue Platform 生产环境
echo ==================================================

REM 检查Python环境
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python 未安装或不在 PATH 中
    pause
    exit /b 1
)

echo ✅ Python 环境检查通过

REM 检查依赖
echo 📦 检查依赖...
python -c "import flask" >nul 2>&1
if errorlevel 1 (
    echo ❌ Flask 未安装，正在安装依赖...
    pip install -r backend\requirements.txt
    if errorlevel 1 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

echo ✅ 依赖检查通过

REM 检查前端构建文件
if not exist "frontend\dist\index.html" (
    echo ❌ 前端构建文件不存在，请先运行: npm run build
    pause
    exit /b 1
)

echo ✅ 前端构建文件存在

echo ==================================================
echo 🚀 启动后端API服务器...
start "后端API服务" cmd /k "cd /d %~dp0 && python backend\app.py"

REM 记录进程ID以便后续管理
timeout /t 2 /nobreak >nul
for /f "tokens=2" %%i in ('tasklist /fi "windowtitle eq 后端API服务" /fo table /nh ^| findstr python.exe') do (
    set "BACKEND_PID=%%i"
)
if defined BACKEND_PID echo 后端服务PID: %BACKEND_PID%

echo 🚀 启动前端静态服务...
start "前端静态服务" cmd /k "cd /d %~dp0 && python backend\serve_static.py"

REM 记录进程ID以便后续管理
timeout /t 2 /nobreak >nul
for /f "tokens=2" %%i in ('tasklist /fi "windowtitle eq 前端静态服务" /fo table /nh ^| findstr python.exe') do (
    set "STATIC_PID=%%i"
)
if defined STATIC_PID echo 静态服务PID: %STATIC_PID%

echo ==================================================
echo ✅ 所有服务已启动
echo 🌐 后端API服务: http://localhost:5000
echo 🌐 前端静态服务: http://localhost:5001
echo 📱 访问地址: http://localhost:5001
echo ==================================================
echo.
echo 按 Ctrl+C 停止服务...
echo.

REM 等待用户输入，但允许Ctrl+C中断
:WAIT_LOOP
choice /c cn /t 1 /d c >nul
if errorlevel 2 (
    echo 👋 正在停止服务...
    
    call :stop_services
    echo ✅ 所有服务已停止
    exit /b 0

goto :eof

:stop_services
echo 正在停止服务...

REM 尝试通过窗口标题停止后端服务
taskkill /fi "windowtitle eq 后端API服务*" /f >nul 2>&1

REM 尝试通过窗口标题停止前端服务
taskkill /fi "windowtitle eq 前端静态服务*" /f >nul 2>&1

REM 如果有记录的PID，也尝试停止
if defined BACKEND_PID (
    taskkill /pid %BACKEND_PID% /f >nul 2>&1
)

if defined STATIC_PID (
    taskkill /pid %STATIC_PID% /f >nul 2>&1
)

echo ✅ 服务已停止
goto :eof
)
goto WAIT_LOOP