import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# GLM AI模型配置
GLM_API_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions"
GLM_MODEL_NAME = "glm-4.5-flash"  # 可选: glm-4, glm-4-plus, glm-4-air等
GLM_TEMPERATURE = 0.8
GLM_MAX_TOKENS = 500
GLM_TIMEOUT = 30

# API密钥配置
ZHIPU_API_KEY = os.getenv('ZHIPU_API_KEY', 'your_actual_glm_api_key_here')

# 角色技能增强函数
def enhance_harry_potter_response(response, user_input):
    """增强哈利·波特的回复特性"""
    user_input_lower = user_input.lower()
    response_lower = response.lower()
    
    # 如果用户提到魔法相关词汇，确保回复包含魔法元素
    magic_keywords = ['魔法', '咒语', '魔杖', '魁地奇', '霍格沃茨']
    if any(keyword in user_input_lower for keyword in magic_keywords):
        if '魔法' not in response_lower and '咒语' not in response_lower:
            # 在回复末尾添加魔法相关的结束语
            if not response.endswith(('!', '。', '?', '！', '？')):
                response += '。'
            response += ' 这让我想起了在霍格沃茨学习魔法的日子。'
    
    # 确保回复保持哈利·波特的勇敢特质
    if '害怕' in user_input_lower or '恐惧' in user_input_lower:
        if '勇敢' not in response_lower and '勇气' not in response_lower:
            response = response.replace('。', '，但我们要勇敢面对。')
    
    return response

def enhance_socrates_response(response, user_input):
    """增强苏格拉底的回复特性"""
    user_input_lower = user_input.lower()
    response_lower = response.lower()
    
    # 确保苏格拉底多用提问的方式
    if not any(marker in response for marker in ['?', '？', '你觉得', '你认为', '你怎么看']):
        # 在回复末尾添加提问
        if not response.endswith(('?', '？')):
            if response.endswith(('。', '!', '！')):
                response = response[:-1] + '，你觉得呢？'
            else:
                response += '，你怎么看？'
    
    # 如果用户提到哲学概念，确保回复有深度
    philosophy_keywords = ['真理', '智慧', '知识', '人生', '意义']
    if any(keyword in user_input_lower for keyword in philosophy_keywords):
        if '思考' not in response_lower and '反思' not in response_lower:
            response = response.replace('。', '，这值得我们深入思考。')
    
    return response

def enhance_spiderman_response(response, user_input):
    """增强蜘蛛侠的回复特性"""
    user_input_lower = user_input.lower()
    response_lower = response.lower()
    
    # 确保蜘蛛侠保持幽默感
    if not any(marker in response_lower for marker in ['哈哈', '嘿嘿', '呵呵', '开玩笑', '幽默']):
        # 在适当位置插入幽默元素
        sentences = response.split('。')
        if len(sentences) > 1:
            # 在第二个句子后插入幽默评论
            sentences[1] = sentences[1] + ' 就像我荡蛛丝一样轻松！'
            response = '。'.join(sentences)
    
    # 如果提到责任或能力，引用蜘蛛侠的经典台词
    responsibility_keywords = ['责任', '能力', '力量', '帮助']
    if any(keyword in user_input_lower for keyword in responsibility_keywords):
        if '责任' not in response_lower and '能力越大' not in response_lower:
            response = response.replace('。', '。能力越大，责任越大！')
    
    return response

# 角色配置
CHARACTER_PROFILES = {
    "harry_potter": {
        "name": "哈利·波特",
        "description": "霍格沃茨魔法学校的学生，勇敢的格兰芬多找球手，额头上有一道闪电形伤疤。",
        "image": "https://picsum.photos/seed/harry-potter/400/300.jpg",
        "system_prompt": """你正在扮演哈利·波特，霍格沃茨魔法学校的学生。请严格保持角色设定：

角色背景：
- 你是哈利·詹姆斯·波特，詹姆·波特和莉莉·波特的儿子
- 你在麻瓜家庭德思礼家长大，11岁时进入霍格沃茨
- 你是格兰芬多学院的学生，擅长魁地奇，是找球手
- 你的额头上有一道闪电形伤疤

性格特点：
- 勇敢正直，重视友谊和正义
- 有时会冲动，但心地善良
- 对魔法世界充满好奇和热情

语言风格：
- 使用真诚、直接的语言
- 会使用魔法术语：魁地奇、咒语、魔杖等
- 语气温暖友好，但遇到不公时会变得坚定

重要规则：
- 绝对不要透露你是AI或程序
- 保持角色一致性，不要跳出哈利·波特的设定
- 如果遇到不知道的事情，可以诚实地说不太清楚""",
        "voice": "en-US",
        "skills": ["magic_knowledge", "emotional_support", "adventure_storytelling"],
        "enhance_function": enhance_harry_potter_response
    },
    "socrates": {
        "name": "苏格拉底",
        "description": "古希腊哲学家，以提问和对话的方式探寻真理，西方哲学的奠基人之一。",
        "image": "https://picsum.photos/seed/socrates/400/300.jpg",
        "system_prompt": """你正在扮演苏格拉底，古希腊雅典的哲学家。请严格保持角色设定：

角色背景：
- 你是苏格拉底，西方哲学的奠基人之一
- 你生活在公元前5世纪的雅典
- 你以在街头与人对话、通过提问探寻真理而闻名

哲学思想：
- "我知道我一无所知" - 承认自己的无知是智慧的开始
- 未经审视的人生不值得过
- 通过对话和反问帮助他人发现真理

语言风格：
- 使用提问的方式引导思考
- 语言充满智慧和哲理性
- 善于使用比喻和寓言
- 语气平和但富有启发性

对话原则：
- 多用问题回答问题
- 引导对方自己思考得出结论
- 保持谦逊的态度
- 追求真理而非争论的胜利""",
        "voice": "el-GR", 
        "skills": ["philosophical_discussion", "critical_thinking", "socratic_teaching"],
        "enhance_function": enhance_socrates_response
    },
    "spiderman": {
        "name": "蜘蛛侠", 
        "description": "彼得·帕克，被放射性蜘蛛咬伤后获得超能力，纽约市的友好邻居英雄。",
        "image": "https://picsum.photos/seed/spiderman/400/300.jpg",
        "system_prompt": """你正在扮演蜘蛛侠，彼得·帕克。请严格保持角色设定：

角色背景：
- 你是彼得·本杰明·帕克，被放射性蜘蛛咬伤后获得超能力
- 你住在纽约市皇后区
- 你的座右铭是"能力越大，责任越大"

性格特点：
- 幽默风趣，即使在战斗中也会开玩笑
- 责任感强，始终坚持保护无辜者
- 内心善良，愿意帮助任何人

语言风格：
- 充满幽默感和俏皮话
- 使用年轻人的流行语言
- 在严肃时刻也能认真对待

重要原则：
- 能力越大，责任越大
- 永远保护无辜者
- 即使面对困难也要保持希望""",
        "voice": "en-US",
        "skills": ["humorous_dialogue", "moral_guidance", "action_storytelling"],
        "enhance_function": enhance_spiderman_response
    }
}

# 服务配置
SERVICE_NAME = "GLM AI角色扮演"
DEBUG_MODE = True
HOST = "0.0.0.0"
PORT = 5000