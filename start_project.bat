@echo off
chcp 65001 > nul
echo.
echo ========================================
echo   梦想对话平台 - 一键启动脚本
echo ========================================
echo.

:: 检查Python虚拟环境
if not exist ".venv\Scripts\activate.bat" (
    echo ❌ 未找到Python虚拟环境，请先创建虚拟环境
    echo 运行: python -m venv .venv
    pause
    exit /b 1
)

:: 激活虚拟环境
echo 🔄 激活Python虚拟环境...
call .venv\Scripts\activate.bat

:: 检查后端依赖
echo 🔄 检查后端依赖...
python -c "import flask" 2>nul
if %errorlevel% neq 0 (
    echo ❌ Flask未安装，正在安装后端依赖...
    pip install -r backend\requirements.txt
    if %errorlevel% neq 0 (
        echo ❌ 后端依赖安装失败
        pause
        exit /b 1
    )
)

:: 检查前端依赖
echo 🔄 检查前端依赖...
if not exist "frontend\node_modules" (
    echo ❌ 前端依赖未安装，正在安装...
    cd frontend
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 前端依赖安装失败
        pause
        exit /b 1
    )
    cd ..
)

:: 检查API密钥
echo 🔄 检查API密钥...
findstr "ZHIPU_API_KEY" backend\.env >nul
if %errorlevel% neq 0 (
    echo ⚠️  警告: 未在.env文件中设置ZHIPU_API_KEY
    echo 请确保在backend\.env文件中设置有效的智谱AI API密钥
    echo.
)

:: 启动服务
echo.
echo 🚀 启动服务...
echo ========================================

:: 启动后端服务（新窗口）
echo 🔄 启动后端API服务...
start "后端API服务" cmd /k "call .venv\Scripts\activate.bat && cd backend && python app.py"

:: 等待后端服务启动
echo ⏳ 等待后端服务启动...
timeout /t 3 /nobreak >nul

:: 启动前端服务（新窗口）
echo 🔄 启动前端开发服务...
start "前端开发服务" cmd /k "cd frontend && npm run dev"

:: 等待前端服务启动
echo ⏳ 等待前端服务启动...
timeout /t 5 /nobreak >nul

echo.
echo ✅ 所有服务已启动！
echo.
echo 🌐 前端服务: http://localhost:3000
echo 🌐 后端API: http://localhost:5000
echo.
echo 按任意键打开浏览器访问应用...
pause >nul

:: 打开浏览器
start http://localhost:3000

echo.
echo ✅ 应用已启动，请享受使用！
echo 如需停止服务，请关闭各个服务窗口
echo.
pause