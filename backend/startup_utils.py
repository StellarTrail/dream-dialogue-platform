#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
统一的日志记录和错误处理模块
供所有启动脚本使用
"""

import os
import sys
import logging
import datetime
from pathlib import Path


def setup_logging(log_file=None, level=logging.INFO):
    """
    设置统一的日志记录
    
    Args:
        log_file: 日志文件路径，如果为None则只输出到控制台
        level: 日志级别
    
    Returns:
        logger: 配置好的日志记录器
    """
    # 创建logs目录（如果不存在）
    logs_dir = Path("logs")
    logs_dir.mkdir(exist_ok=True)
    
    # 如果没有指定日志文件，使用默认名称
    if log_file is None:
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        log_file = logs_dir / f"startup_{timestamp}.log"
    else:
        log_file = Path(log_file)
        if not log_file.parent.exists():
            log_file.parent.mkdir(exist_ok=True)
    
    # 配置日志格式
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    # 创建日志记录器
    logger = logging.getLogger('startup')
    logger.setLevel(level)
    
    # 清除现有处理器
    logger.handlers.clear()
    
    # 控制台处理器
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(level)
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)
    
    # 文件处理器
    file_handler = logging.FileHandler(log_file, encoding='utf-8')
    file_handler.setLevel(level)
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)
    
    return logger


def log_error_and_exit(logger, message, exit_code=1):
    """
    记录错误并退出程序
    
    Args:
        logger: 日志记录器
        message: 错误消息
        exit_code: 退出码
    """
    logger.error(message)
    logger.error(f"程序将以退出码 {exit_code} 退出")
    sys.exit(exit_code)


def check_python_version(min_version=(3, 8)):
    """
    检查Python版本是否满足要求
    
    Args:
        min_version: 最小版本要求，默认为(3, 8)
    
    Returns:
        bool: 版本是否满足要求
    """
    current_version = sys.version_info[:2]
    if current_version < min_version:
        return False
    return True


def check_file_exists(file_path, description="文件"):
    """
    检查文件是否存在
    
    Args:
        file_path: 文件路径
        description: 文件描述，用于错误消息
    
    Returns:
        bool: 文件是否存在
    """
    if not os.path.exists(file_path):
        return False
    return True


def check_directory_exists(dir_path, description="目录"):
    """
    检查目录是否存在
    
    Args:
        dir_path: 目录路径
        description: 目录描述，用于错误消息
    
    Returns:
        bool: 目录是否存在
    """
    if not os.path.isdir(dir_path):
        return False
    return True


def run_command_with_logging(logger, command, cwd=None, shell=True):
    """
    运行命令并记录日志
    
    Args:
        logger: 日志记录器
        command: 要执行的命令
        cwd: 工作目录
        shell: 是否使用shell执行
    
    Returns:
        tuple: (success, return_code, output)
    """
    import subprocess
    
    logger.info(f"执行命令: {command}")
    if cwd:
        logger.info(f"工作目录: {cwd}")
    
    try:
        result = subprocess.run(
            command,
            cwd=cwd,
            shell=shell,
            capture_output=True,
            text=True,
            encoding='utf-8'
        )
        
        if result.stdout:
            logger.info(f"命令输出: {result.stdout}")
        
        if result.stderr:
            logger.warning(f"命令错误输出: {result.stderr}")
        
        success = result.returncode == 0
        logger.info(f"命令执行完成，返回码: {result.returncode}")
        
        return success, result.returncode, result.stdout
        
    except Exception as e:
        logger.error(f"执行命令时发生异常: {e}")
        return False, -1, str(e)


def create_startup_info():
    """
    创建启动信息
    
    Returns:
        dict: 包含启动信息的字典
    """
    return {
        "timestamp": datetime.datetime.now().isoformat(),
        "python_version": sys.version,
        "platform": sys.platform,
        "working_directory": os.getcwd(),
        "command_line_args": sys.argv
    }


def print_startup_banner(logger, title="AI角色对话平台"):
    """
    打印启动横幅
    
    Args:
        logger: 日志记录器
        title: 标题
    """
    banner = f"""
    ╔══════════════════════════════════════════════════════════════╗
    ║                                                              ║
    ║                        {title}                        ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝
    """
    logger.info(banner)


def print_service_info(logger, services):
    """
    打印服务信息
    
    Args:
        logger: 日志记录器
        services: 服务信息字典，格式为 {服务名: (URL, 描述)}
    """
    logger.info("\n🎉 服务启动成功!")
    logger.info("📋 服务信息:")
    
    for name, (url, desc) in services.items():
        logger.info(f"  🌐 {name}: {url} - {desc}")
    
    logger.info("\n按 Ctrl+C 停止服务")


if __name__ == "__main__":
    # 测试日志功能
    logger = setup_logging()
    print_startup_banner(logger)
    logger.info("日志模块测试完成")