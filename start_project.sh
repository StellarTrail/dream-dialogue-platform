#!/bin/bash
# 梦想对话平台 - 一键启动脚本 (Linux/macOS)

echo ""
echo "========================================"
echo "  梦想对话平台 - 一键启动脚本"
echo "========================================"
echo ""

# 检查Python虚拟环境
if [ ! -d ".venv" ]; then
    echo "❌ 未找到Python虚拟环境，请先创建虚拟环境"
    echo "运行: python3 -m venv .venv"
    exit 1
fi

# 激活虚拟环境
echo "🔄 激活Python虚拟环境..."
source .venv/bin/activate

# 检查后端依赖
echo "🔄 检查后端依赖..."
python -c "import flask" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "❌ Flask未安装，正在安装后端依赖..."
    pip install -r backend/requirements.txt
    if [ $? -ne 0 ]; then
        echo "❌ 后端依赖安装失败"
        exit 1
    fi
fi

# 检查前端依赖
echo "🔄 检查前端依赖..."
if [ ! -d "frontend/node_modules" ]; then
    echo "❌ 前端依赖未安装，正在安装..."
    cd frontend
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 前端依赖安装失败"
        exit 1
    fi
    cd ..
fi

# 检查API密钥
echo "🔄 检查API密钥..."
if ! grep -q "ZHIPU_API_KEY" backend/.env; then
    echo "⚠️  警告: 未在.env文件中设置ZHIPU_API_KEY"
    echo "请确保在backend/.env文件中设置有效的智谱AI API密钥"
    echo ""
fi

# 启动服务
echo ""
echo "🚀 启动服务..."
echo "========================================"

# 启动后端服务（后台运行）
echo "🔄 启动后端API服务..."
source .venv/bin/activate && cd backend && python app.py > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "后端服务PID: $BACKEND_PID"
cd ..

# 等待后端服务启动
echo "⏳ 等待后端服务启动..."
sleep 3

# 启动前端服务（后台运行）
echo "🔄 启动前端开发服务..."
cd frontend && npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "前端服务PID: $FRONTEND_PID"
cd ..

# 等待前端服务启动
echo "⏳ 等待前端服务启动..."
sleep 5

echo ""
echo "✅ 所有服务已启动！"
echo ""
echo "🌐 前端服务: http://localhost:3000"
echo "🌐 后端API: http://localhost:5000"
echo ""
echo "按任意键打开浏览器访问应用..."
read -n 1

# 打开浏览器
if command -v xdg-open > /dev/null; then
    xdg-open http://localhost:3000
elif command -v open > /dev/null; then
    open http://localhost:3000
else
    echo "请手动打开浏览器访问 http://localhost:3000"
fi

echo ""
echo "✅ 应用已启动，请享受使用！"
echo "如需停止服务，请按 Ctrl+C"
echo ""

# 停止服务函数
stop_services() {
    echo "👋 正在停止服务..."
    
    # 停止后端服务
    if [ ! -z "$BACKEND_PID" ]; then
        echo "正在停止后端服务 (PID: $BACKEND_PID)..."
        kill $BACKEND_PID 2>/dev/null
        
        # 等待进程优雅退出
        sleep 2
        
        # 如果进程仍在运行，强制终止
        if kill -0 $BACKEND_PID 2>/dev/null; then
            echo "强制终止后端服务..."
            kill -9 $BACKEND_PID 2>/dev/null
        fi
    fi
    
    # 停止前端服务
    if [ ! -z "$FRONTEND_PID" ]; then
        echo "正在停止前端服务 (PID: $FRONTEND_PID)..."
        kill $FRONTEND_PID 2>/dev/null
        
        # 等待进程优雅退出
        sleep 2
        
        # 如果进程仍在运行，强制终止
        if kill -0 $FRONTEND_PID 2>/dev/null; then
            echo "强制终止前端服务..."
            kill -9 $FRONTEND_PID 2>/dev/null
        fi
    fi
    
    # 清理可能残留的进程
    pkill -f "python app.py" 2>/dev/null
    pkill -f "npm run dev" 2>/dev/null
    
    echo "✅ 所有服务已停止"
    exit 0
}

# 等待用户中断
trap "echo ''; stop_services" INT

# 保持脚本运行并监控进程
echo "🔄 服务正在运行中，按 Ctrl+C 停止服务..."
while true; do
    # 检查后端进程是否仍在运行
    if [ ! -z "$BACKEND_PID" ] && ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo "❌ 后端服务意外停止"
        stop_services
    fi
    
    # 检查前端进程是否仍在运行
    if [ ! -z "$FRONTEND_PID" ] && ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "❌ 前端服务意外停止"
        stop_services
    fi
    
    sleep 1
done