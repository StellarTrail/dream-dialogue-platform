# 后端配置类
import logging

class Config:
    DEBUG = False
    TESTING = False
    HOST = "0.0.0.0"
    PORT = 5000
    STATIC_PORT = 5001  # 静态文件服务端口
    
    # 日志配置
    LOG_LEVEL = logging.INFO
    LOG_FORMAT = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    LOG_FILE = 'logs/app.log'
    MAX_LOG_SIZE = 10 * 1024 * 1024  # 10MB
    LOG_BACKUP_COUNT = 5
    
    # 数据库配置（后续扩展）
    DATABASE_URL = "sqlite:///dream_dialogue.db"
    
    # AI服务配置（后续扩展）
    AI_SERVICE_ENDPOINT = "http://localhost:8000/api/ai"
    
    # 语音服务配置
    SPEECH_RECOGNITION_TIMEOUT = 30
    MAX_AUDIO_DURATION = 60

class ProductionConfig(Config):
    DEBUG = False
    TESTING = False
    LOG_LEVEL = logging.WARNING
    LOG_FILE = 'logs/production.log'
    # 生产环境数据库配置
    DATABASE_URL = "sqlite:///dream_dialogue_prod.db"

class DevelopmentConfig(Config):
    DEBUG = True
    TESTING = False
    LOG_LEVEL = logging.DEBUG
    LOG_FILE = 'logs/development.log'
    # 开发环境数据库配置
    DATABASE_URL = "sqlite:///dream_dialogue_dev.db"

# 默认使用开发环境配置
config = DevelopmentConfig()
