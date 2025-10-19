"""
梦想对话平台 - 一键启动脚本 (Python跨平台版本)
自动检查依赖、启动前后端服务
"""

import os
import sys
import platform
import subprocess
import time
import webbrowser
import threading
from pathlib import Path

# 添加backend目录到Python路径，以便导入startup_utils
backend_path = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_path))

try:
    from startup_utils import (
        setup_logging, log_error_and_exit, check_python_version,
        check_file_exists, check_directory_exists, run_command_with_logging,
        create_startup_info, print_startup_banner, print_service_info
    )
except ImportError:
    print("错误: 无法导入startup_utils模块，请确保backend/startup_utils.py存在")
    sys.exit(1)

# 设置日志记录
logger = setup_logging(log_file="logs/start_project.log")

def is_windows():
    """检查是否为Windows系统"""
    return platform.system() == "Windows"

def check_python_venv():
    """检查Python虚拟环境"""
    venv_path = ".venv"
    if is_windows():
        venv_activate = os.path.join(venv_path, "Scripts", "activate.bat")
        python_exe = os.path.join(venv_path, "Scripts", "python.exe")
    else:
        venv_activate = os.path.join(venv_path, "bin", "activate")
        python_exe = os.path.join(venv_path, "bin", "python")
    
    if not os.path.exists(venv_activate):
        print("❌ 未找到Python虚拟环境，请先创建虚拟环境")
        print(f"运行: python -m venv {venv_path}")
        return False, None, None
    
    return True, venv_activate, python_exe

def check_backend_deps(python_exe):
    """检查后端依赖"""
    try:
        # 检查多个关键依赖
        dependencies = ["flask", "requests", "flask_cors"]
        missing_deps = []
        
        for dep in dependencies:
            result = subprocess.run([python_exe, "-c", f"import {dep}"], 
                                  capture_output=True, text=True)
            if result.returncode != 0:
                missing_deps.append(dep)
        
        if missing_deps:
            print(f"❌ 缺少依赖: {', '.join(missing_deps)}，正在安装后端依赖...")
            install_result = subprocess.run([python_exe, "-m", "pip", "install", "-r", "backend/requirements.txt"])
            if install_result.returncode != 0:
                print("❌ 后端依赖安装失败")
                return False
        print("✅ 后端依赖检查通过")
        return True
    except Exception as e:
        print(f"❌ 检查后端依赖时出错: {e}")
        return False

def check_frontend_deps():
    """检查前端依赖"""
    if not os.path.exists("frontend/node_modules"):
        print("❌ 前端依赖未安装，正在安装...")
        try:
            if is_windows():
                install_result = subprocess.run(["cmd", "/c", "npm install"], cwd="frontend", check=True, shell=True)
            else:
                install_result = subprocess.run(["npm", "install"], cwd="frontend", check=True)
            if install_result.returncode != 0:
                print("❌ 前端依赖安装失败")
                return False
            print("✅ 前端依赖安装完成")
        except subprocess.CalledProcessError:
            print("❌ 前端依赖安装失败")
            return False
    else:
        # 检查关键依赖是否存在
        try:
            if is_windows():
                result = subprocess.run(["cmd", "/c", "npm list react react-dom axios"], 
                                      cwd="frontend", capture_output=True, text=True, shell=True)
            else:
                result = subprocess.run(["npm", "list", "react", "react-dom", "axios"], 
                                      cwd="frontend", capture_output=True, text=True)
            if result.returncode != 0:
                print("⚠️  前端依赖可能不完整，尝试重新安装...")
                if is_windows():
                    reinstall_result = subprocess.run(["cmd", "/c", "npm install"], cwd="frontend", shell=True)
                else:
                    reinstall_result = subprocess.run(["npm", "install"], cwd="frontend")
                if reinstall_result.returncode != 0:
                    print("❌ 前端依赖重新安装失败")
                    return False
            print("✅ 前端依赖检查通过")
        except Exception as e:
            print(f"❌ 检查前端依赖时出错: {e}")
            return False
    return True

def check_api_key():
    """检查API密钥"""
    env_file = "backend/.env"
    if os.path.exists(env_file):
        try:
            with open(env_file, 'r', encoding='utf-8') as f:
                content = f.read()
                if "ZHIPU_API_KEY" in content and "your_actual_glm_api_key_here" not in content:
                    print("✅ API密钥配置检查通过")
                    return True
                elif "ZHIPU_API_KEY" in content and "your_actual_glm_api_key_here" in content:
                    print("⚠️  警告: API密钥仍为默认值，请设置有效的智谱AI API密钥")
                    return False
                else:
                    print("⚠️  警告: 未在.env文件中设置ZHIPU_API_KEY")
                    return False
        except UnicodeDecodeError:
            try:
                with open(env_file, 'r', encoding='gbk') as f:
                    content = f.read()
                    if "ZHIPU_API_KEY" in content and "your_actual_glm_api_key_here" not in content:
                        print("✅ API密钥配置检查通过")
                        return True
                    elif "ZHIPU_API_KEY" in content and "your_actual_glm_api_key_here" in content:
                        print("⚠️  警告: API密钥仍为默认值，请设置有效的智谱AI API密钥")
                        return False
                    else:
                        print("⚠️  警告: 未在.env文件中设置ZHIPU_API_KEY")
                        return False
            except Exception as e:
                print(f"❌ 读取.env文件时出错: {e}")
                return False
    else:
        print("⚠️  警告: .env文件不存在，请创建并设置ZHIPU_API_KEY")
        return False

def start_backend(python_exe):
    """启动后端服务"""
    print("🔄 启动后端API服务...")
    if is_windows():
        # Windows下在新窗口中启动
        subprocess.Popen(["cmd", "/k", f"cd backend && {python_exe} app.py"])
    else:
        # Linux/Mac下在后台启动
        subprocess.Popen([python_exe, "app.py"], cwd="backend")
    print("✅ 后端服务启动命令已执行")

def start_frontend():
    """启动前端服务"""
    print("🔄 启动前端开发服务...")
    if is_windows():
        # Windows下在新窗口中启动
        subprocess.Popen(["cmd", "/k", "cd frontend && npm run dev"])
    else:
        # Linux/Mac下在后台启动
        subprocess.Popen(["npm", "run", "dev"], cwd="frontend")
    print("✅ 前端服务启动命令已执行")

def open_browser():
    """打开浏览器"""
    print("🌐 正在打开浏览器...")
    time.sleep(3)  # 等待服务启动
    webbrowser.open("http://localhost:3000")

def main():
    """主函数"""
    # 记录启动信息
    startup_info = create_startup_info()
    logger.info(f"启动信息: {startup_info}")
    
    # 打印启动横幅
    print_startup_banner(logger, "梦想对话平台 - 一键启动脚本")
    
    # 检查Python虚拟环境
    venv_ok, venv_activate, python_exe = check_python_venv()
    if not venv_ok:
        log_error_and_exit(logger, "虚拟环境检查失败")
    
    # 检查后端依赖
    if not check_backend_deps(python_exe):
        log_error_and_exit(logger, "后端依赖检查失败")
    
    # 检查前端依赖
    if not check_frontend_deps():
        log_error_and_exit(logger, "前端依赖检查失败")
    
    # 检查API密钥
    api_key_ok = check_api_key()
    if not api_key_ok:
        logger.warning("API密钥配置不正确，AI功能可能无法正常工作")
        logger.warning("请确保在backend/.env文件中设置有效的智谱AI API密钥")
        choice = input("是否继续启动? (y/n): ").lower()
        if choice not in ['y', 'yes', '是']:
            log_error_and_exit(logger, "用户取消启动")
    
    logger.info("所有检查通过，正在启动服务...")
    
    print("")
    print("🚀 启动服务...")
    print("========================================")
    
    # 启动后端服务
    start_backend(python_exe)
    
    # 等待后端服务启动
    print("⏳ 等待后端服务启动...")
    time.sleep(3)
    
    # 启动前端服务
    start_frontend()
    
    # 等待前端服务启动
    print("⏳ 等待前端服务启动...")
    time.sleep(5)
    
    # 打印服务信息
    services = {
        "前端开发服务器": ("http://localhost:3000", "前端开发环境"),
        "后端API服务器": ("http://localhost:5000", "Flask API服务")
    }
    print_service_info(logger, services)
    
    # 询问是否打开浏览器
    try:
        choice = input("是否打开浏览器? (y/n): ").lower()
        if choice in ['y', 'yes', '是', '']:
            # 在新线程中打开浏览器，避免阻塞
            browser_thread = threading.Thread(target=open_browser)
            browser_thread.daemon = True
            browser_thread.start()
    except KeyboardInterrupt:
        logger.info("用户中断操作")
    
    print("")
    print("✅ 应用已启动，请享受使用！")
    print("如需停止服务，请关闭各个服务窗口或按Ctrl+C")
    print("")
    
    try:
        input("按Enter键退出...")
    except KeyboardInterrupt:
        logger.info("用户退出")

if __name__ == "__main__":
    main()