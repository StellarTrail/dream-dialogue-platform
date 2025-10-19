#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AI角色对话平台 - 生产环境启动脚本
启动后端API服务和前端静态文件服务器
"""

import os
import sys
import subprocess
import time
import signal
import threading
from threading import Thread
import requests
from pathlib import Path

# 添加当前目录到Python路径，以便导入startup_utils
current_dir = Path(__file__).parent
sys.path.insert(0, str(current_dir))

try:
    from backend.startup_utils import (
        setup_logging, log_error_and_exit, check_file_exists, check_directory_exists,
        run_command_with_logging, create_startup_info, print_startup_banner, print_service_info
    )
except ImportError:
    print("错误: 无法导入startup_utils模块，请确保backend/startup_utils.py存在")
    sys.exit(1)

# 设置日志记录
logger = setup_logging(log_file="logs/run_production.log")

def check_dependencies():
    """检查依赖是否安装"""
    try:
        import flask
        print("✅ Flask 依赖已安装")
    except ImportError:
        print("❌ Flask 未安装，请运行: pip install -r backend/requirements.txt")
        return False
    
    # 检查前端构建文件是否存在
    frontend_build_path = os.path.join('frontend', 'dist')
    if not os.path.exists(frontend_build_path):
        print("❌ 前端构建文件不存在，请先运行: npm run build")
        return False
    
    print("✅ 前端构建文件存在")
    return True

def wait_for_service(url, service_name, timeout=30):
    """等待服务启动"""
    print(f"等待{service_name}服务启动...")
    start_time = time.time()
    
    while time.time() - start_time < timeout:
        try:
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                print(f"✅ {service_name}服务已启动")
                return True
        except requests.exceptions.RequestException:
            pass
        
        time.sleep(1)
    
    print(f"❌ {service_name}服务启动超时")
    return False

def start_backend_server():
    """启动后端API服务器"""
    print("🚀 启动后端API服务器...")
    try:
        # 使用Popen而不是run，避免阻塞
        process = subprocess.Popen([
            sys.executable, 
            os.path.join('backend', 'app.py')
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # 等待后端服务启动
        if wait_for_service("http://localhost:5000/api/health", "后端API"):
            print("✅ 后端API服务启动成功")
            return process
        else:
            print("❌ 后端API服务启动失败")
            process.terminate()
            return None
            
    except Exception as e:
        print(f"❌ 后端服务器启动失败: {e}")
        return None

def start_static_server():
    """启动静态文件服务器"""
    print("🚀 启动静态文件服务器...")
    try:
        # 使用Popen而不是run，避免阻塞
        process = subprocess.Popen([
            sys.executable, 
            os.path.join('backend', 'serve_static.py')
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # 等待静态服务启动
        if wait_for_service("http://localhost:5001", "静态文件"):
            print("✅ 静态文件服务器启动成功")
            return process
        else:
            print("❌ 静态文件服务器启动失败")
            process.terminate()
            return None
            
    except Exception as e:
        print(f"❌ 静态文件服务器启动失败: {e}")
        return None

def main():
    """主函数"""
    # 记录启动信息
    startup_info = create_startup_info()
    logger.info(f"生产环境启动信息: {startup_info}")
    
    # 打印启动横幅
    print_startup_banner(logger, "AI角色对话平台 - 生产环境")
    
    # 检查依赖
    if not check_dependencies():
        log_error_and_exit(logger, "依赖检查失败，请确保已安装Flask并构建前端")
    
    # 启动后端服务
    backend_process = start_backend_server()
    if not backend_process:
        log_error_and_exit(logger, "后端服务启动失败")
    
    # 启动前端服务
    static_process = start_static_server()
    if not static_process:
        logger.error("前端服务启动失败，正在关闭后端服务...")
        if backend_process and backend_process.poll() is None:
            backend_process.terminate()
            backend_process.wait()
        log_error_and_exit(logger, "前端服务启动失败")
    
    # 打印服务信息
    services = {
        "前端静态服务器": ("http://localhost:5001", "生产环境前端"),
        "后端API服务器": ("http://localhost:5000", "Flask API服务")
    }
    print_service_info(logger, services)
    
    try:
        # 持续监控进程状态
        while True:
            time.sleep(1)
            
            # 检查后端进程
            if backend_process.poll() is not None:
                logger.error(f"后端服务意外退出，退出码: {backend_process.poll()}")
                break
                
            # 检查前端进程
            if static_process.poll() is not None:
                logger.error(f"前端服务意外退出，退出码: {static_process.poll()}")
                break
                
    except KeyboardInterrupt:
        logger.info("\n正在停止服务...")
    finally:
        # 优雅关闭服务
        if static_process and static_process.poll() is None:
            logger.info("正在关闭前端服务...")
            static_process.terminate()
            try:
                static_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                static_process.kill()
                
        if backend_process and backend_process.poll() is None:
            logger.info("正在关闭后端服务...")
            backend_process.terminate()
            try:
                backend_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                backend_process.kill()
                
        logger.info("✅ 服务已停止")

if __name__ == '__main__':
    main()