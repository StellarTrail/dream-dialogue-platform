from flask import Flask, request, jsonify
from flask_cors import CORS
import logging
from datetime import datetime
import requests
import os
import json
from dotenv import load_dotenv

# 加载.env文件
load_dotenv()

# 导入GLM配置
from glm_config import (
    GLM_API_URL, GLM_MODEL_NAME, GLM_TEMPERATURE, GLM_MAX_TOKENS, GLM_TIMEOUT,
    ZHIPU_API_KEY, CHARACTER_PROFILES, SERVICE_NAME, DEBUG_MODE, HOST, PORT
)

# 导入角色技能增强函数
from glm_config import (
    enhance_harry_potter_response, 
    enhance_socrates_response, 
    enhance_spiderman_response
)

# 导入配置
from config import config

# 配置日志
import os
os.makedirs('logs', exist_ok=True)

logging.basicConfig(
    level=config.LOG_LEVEL,
    format=config.LOG_FORMAT,
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(config.LOG_FILE, encoding='utf-8')
    ]
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

class GLMAIChatService:
    def __init__(self):
        # 验证API密钥配置
        if not ZHIPU_API_KEY or ZHIPU_API_KEY == 'your_actual_glm_api_key_here':
            raise ValueError("GLM API密钥未正确配置，请检查.env文件中的ZHIPU_API_KEY")
        
        self.api_key = ZHIPU_API_KEY
        self.api_url = GLM_API_URL
        self.model_name = GLM_MODEL_NAME
        self.temperature = GLM_TEMPERATURE
        self.max_tokens = GLM_MAX_TOKENS
        self.timeout = GLM_TIMEOUT
        self.character_profiles = CHARACTER_PROFILES
        
        # 验证角色配置
        if not self.character_profiles:
            raise ValueError("角色配置为空，请检查glm_config.py中的CHARACTER_PROFILES")
    
    def validate_api_key(self):
        """验证API密钥是否有效"""
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            # 发送一个简单的测试请求验证API密钥
            test_data = {
                "model": self.model_name,
                "messages": [{"role": "user", "content": "Hello"}],
                "max_tokens": 5
            }
            
            response = requests.post(self.api_url, headers=headers, json=test_data, timeout=10)
            
            if response.status_code == 401:
                return False, "API密钥无效"
            elif response.status_code == 200:
                return True, "API密钥有效"
            else:
                return True, f"API密钥验证通过，但服务返回状态码: {response.status_code}"
                
        except requests.exceptions.RequestException as e:
            return False, f"API密钥验证失败: {e}"
    
    def call_glm_api(self, messages, temperature=None, max_tokens=None):
        """调用GLM API"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        # 使用传入的参数或默认配置
        temp = temperature if temperature is not None else self.temperature
        tokens = max_tokens if max_tokens is not None else self.max_tokens
        
        # 验证输入参数
        if not isinstance(messages, list) or len(messages) == 0:
            raise ValueError("消息列表不能为空")
        
        if temp < 0 or temp > 2:
            raise ValueError("温度参数必须在0-2之间")
        
        if tokens <= 0 or tokens > 4000:
            raise ValueError("最大token数必须在1-4000之间")
        
        data = {
            "model": self.model_name,
            "messages": messages,
            "temperature": temp,
            "max_tokens": tokens,
            "stream": False
        }
        
        try:
            response = requests.post(self.api_url, headers=headers, json=data, timeout=self.timeout)
            response.raise_for_status()
            result = response.json()
            
            if 'choices' in result and len(result['choices']) > 0:
                return result['choices'][0]['message']['content']
            else:
                logger.error(f"GLM API返回异常: {result}")
                return "抱歉，我暂时无法回应。"
                
        except requests.exceptions.HTTPError as e:
            logger.error(f"GLM API HTTP错误: {e}")
            if response.status_code == 401:
                return "API密钥无效，请检查配置。"
            elif response.status_code == 429:
                return "请求过于频繁，请稍后重试。"
            else:
                return "服务暂时不可用，请稍后重试。"
        except requests.exceptions.Timeout:
            logger.error("GLM API请求超时")
            return "请求超时，请稍后重试。"
        except requests.exceptions.RequestException as e:
            logger.error(f"调用GLM API失败: {e}")
            return "网络连接出现问题，请稍后重试。"
        except Exception as e:
            logger.error(f"处理GLM API响应失败: {e}")
            return "处理响应时出现错误。"
    
    def generate_response(self, character_id, user_input, history):
        """生成角色回复"""
        # 验证输入参数
        if not character_id or not isinstance(character_id, str):
            return "角色ID无效。"
        
        if not user_input or not isinstance(user_input, str) or len(user_input.strip()) == 0:
            return "请输入有效的内容。"
        
        if len(user_input) > 1000:
            return "输入内容过长，请控制在1000字符以内。"
        
        if not isinstance(history, list):
            history = []
        
        character = self.character_profiles.get(character_id)
        if not character:
            return "角色不存在。"
        
        # 构建消息历史
        messages = [
            {"role": "system", "content": character["system_prompt"]}
        ]
        
        # 添加对话历史（最近3轮）
        for msg in history[-6:]:  # 最近3轮对话
            if isinstance(msg, dict) and 'type' in msg and 'content' in msg:
                if msg['type'] == 'user':
                    messages.append({"role": "user", "content": msg['content']})
                elif msg['type'] == 'ai':
                    messages.append({"role": "assistant", "content": msg['content']})
        
        # 添加当前用户输入
        messages.append({"role": "user", "content": user_input})
        
        # 调用GLM API
        response = self.call_glm_api(messages)
        
        # 应用角色技能增强
        enhanced_response = self.apply_character_skills(character, response, user_input)
        
        return enhanced_response
    
    def apply_character_skills(self, character, response, user_input):
        """应用角色特殊技能（后处理）"""
        character_id = None
        for char_id, profile in self.character_profiles.items():
            if profile == character:
                character_id = char_id
                break
        
        if character_id:
            # 根据角色ID应用相应的技能增强
            if character_id == "harry_potter":
                return enhance_harry_potter_response(response, user_input)
            elif character_id == "socrates":
                return enhance_socrates_response(response, user_input)
            elif character_id == "spiderman":
                return enhance_spiderman_response(response, user_input)
        
        return response

# 初始化GLM AI服务
try:
    ai_service = GLMAIChatService()
    logger.info("GLM AI服务初始化成功")
    
    # 验证API密钥
    is_valid, message = ai_service.validate_api_key()
    if is_valid:
        logger.info(f"API密钥验证成功: {message}")
    else:
        logger.warning(f"API密钥验证警告: {message}")
        
except Exception as e:
    logger.error(f"GLM AI服务初始化失败: {e}")
    ai_service = None

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查端点"""
    status_info = {
        "status": "healthy" if ai_service else "unhealthy",
        "service": SERVICE_NAME,
        "timestamp": datetime.now().isoformat(),
        "ai_service_available": ai_service is not None
    }
    
    if ai_service:
        is_valid, message = ai_service.validate_api_key()
        status_info["api_key_valid"] = is_valid
        status_info["api_key_message"] = message
    
    return jsonify(status_info)

@app.route('/api/characters', methods=['GET'])
def get_characters():
    """获取所有角色"""
    if not ai_service:
        return jsonify({"error": "AI服务未初始化"}), 503
    
    characters_list = []
    for char_id, profile in ai_service.character_profiles.items():
        characters_list.append({
            "id": char_id,
            "name": profile["name"],
            "description": profile.get("description", ""),
            "image": profile.get("image", ""),
            "skills": profile.get("skills", []),
            "voice": profile.get("voice", "zh-CN")
        })
    return jsonify(characters_list)

@app.route('/api/chat', methods=['POST'])
def chat():
    """处理对话请求"""
    if not ai_service:
        return jsonify({"error": "AI服务未初始化"}), 503
    
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "请求体不能为空"}), 400
        
        character_id = data.get('character_id')
        user_input = data.get('message')
        history = data.get('history', [])
        
        if not character_id or not user_input:
            return jsonify({"error": "缺少必要参数: character_id 或 message"}), 400
        
        logger.info(f"GLM对话请求 - 角色: {character_id}, 消息长度: {len(user_input)}")
        
        # 生成回复
        response = ai_service.generate_response(character_id, user_input, history)
        
        logger.info(f"GLM生成回复长度: {len(response)}")
        
        return jsonify({
            "response": response,
            "timestamp": datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"处理对话请求时出错: {e}")
        return jsonify({"error": "内部服务器错误"}), 500

if __name__ == '__main__':
    logger.info(f"启动{SERVICE_NAME}")
    logger.info(f"运行模式: {'开发' if config.DEBUG else '生产'}")
    logger.info(f"日志级别: {logging.getLevelName(config.LOG_LEVEL)}")
    logger.info(f"服务地址: http://{config.HOST}:{config.PORT}")
    app.run(host=config.HOST, port=config.PORT, debug=config.DEBUG)
