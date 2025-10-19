"""
生产环境静态文件服务
用于提供前端构建后的静态文件
"""

from flask import Flask, send_from_directory
import os
import logging
from config import ProductionConfig

app = Flask(__name__, static_folder=None)

# 设置生产环境配置
app.config.from_object(ProductionConfig)

# 配置日志
logging.basicConfig(
    level=app.config.get('LOG_LEVEL', logging.INFO),
    format=app.config.get('LOG_FORMAT', '%(asctime)s - %(name)s - %(levelname)s - %(message)s'),
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(app.config.get('LOG_FILE', 'logs/static.log'), encoding='utf-8')
    ]
)
logger = logging.getLogger(__name__)

# 前端构建文件路径
FRONTEND_BUILD_PATH = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist')

@app.route('/')
def serve_index():
    """提供首页"""
    logger.debug("提供首页文件")
    return send_from_directory(FRONTEND_BUILD_PATH, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    """提供静态文件"""
    logger.debug(f"提供静态文件: {path}")
    if path.startswith('assets/'):
        return send_from_directory(FRONTEND_BUILD_PATH, path)
    else:
        return send_from_directory(FRONTEND_BUILD_PATH, 'index.html')

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    logger.debug("静态文件服务健康检查")
    return {"status": "healthy", "environment": "production"}

if __name__ == '__main__':
    logger.info("🚀 启动生产环境静态文件服务器...")
    logger.info(f"📁 静态文件目录: {FRONTEND_BUILD_PATH}")
    logger.info(f"🌐 服务地址: http://{app.config['HOST']}:{app.config['STATIC_PORT']}")
    
    # 检查静态文件是否存在
    if not os.path.exists(FRONTEND_BUILD_PATH):
        logger.error("❌ 错误: 前端构建文件不存在，请先运行 'npm run build'")
        exit(1)
    
    # 添加启动延迟，避免端口冲突
    import time
    time.sleep(2)
    
    app.run(
        host=app.config['HOST'],
        port=app.config['STATIC_PORT'],
        debug=app.config['DEBUG']
    )