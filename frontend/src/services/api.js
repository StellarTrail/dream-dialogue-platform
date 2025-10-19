import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api'

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 增加超时时间以适应对话请求
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    console.log('发送请求:', config.method?.toUpperCase(), config.url)
    
    // 为对话请求添加时间戳
    if (config.url === '/chat') {
      console.log('对话内容:', config.data?.message)
    }
    
    return config
  },
  (error) => {
    console.error('请求拦截器错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    console.log(`请求成功: ${response.config.url}, 状态码: ${response.status}`)
    return response
  },
  (error) => {
    console.error('API请求错误:', error.response?.status, error.message)
    
    // 统一错误处理
    if (error.response) {
      // 服务器返回错误状态码
      const status = error.response.status
      let errorMessage = `服务器错误: ${status}`
      
      switch (status) {
        case 400:
          errorMessage = '请求参数错误，请检查输入内容'
          break
        case 401:
          errorMessage = 'API密钥无效，请检查配置'
          break
        case 403:
          errorMessage = '访问被拒绝'
          break
        case 404:
          errorMessage = '请求的资源不存在'
          break
        case 429:
          errorMessage = '请求过于频繁，请稍后重试'
          break
        case 500:
          errorMessage = '服务器内部错误'
          break
        case 503:
          errorMessage = '服务暂时不可用'
          break
        default:
          errorMessage = error.response.data?.message || '未知错误'
      }
      
      error.message = errorMessage
    } else if (error.request) {
      // 请求已发送但无响应
      error.message = '网络连接错误，请检查服务器状态'
    } else if (error.code === 'ECONNABORTED') {
      // 请求超时
      error.message = '请求超时，请检查网络连接或稍后重试'
    } else {
      // 请求配置错误
      error.message = '请求配置错误'
    }
    
    return Promise.reject(error)
  }
)

// API方法
export const apiService = {
  // 健康检查
  checkHealth: async () => {
    try {
      const response = await apiClient.get('/health')
      const data = response.data
      
      // 检查服务状态和API密钥有效性
      return data.status === 'healthy' && data.ai_service_available
    } catch (error) {
      console.error('健康检查失败:', error.message)
      return false
    }
  },
  
  // 获取角色列表
  getCharacters: async () => {
    try {
      const response = await apiClient.get('/characters')
      return response.data
    } catch (error) {
      console.error('获取角色列表失败:', error.message)
      throw error
    }
  },
  
  // 获取角色详情（目前后端未实现，提供兼容性方法）
  getCharacterDetail: async (characterId) => {
    try {
      // 先获取所有角色，然后过滤出指定角色
      const characters = await apiService.getCharacters()
      const character = characters.find(char => char.id === characterId)
      
      if (!character) {
        throw new Error(`角色ID ${characterId} 不存在`)
      }
      
      return character
    } catch (error) {
      console.error('获取角色详情失败:', error.message)
      throw error
    }
  },
  
  // 与角色对话（支持对话历史）
  chatWithCharacter: async (characterId, message, history = []) => {
    // 验证输入参数
    if (!characterId || !message || typeof message !== 'string') {
      throw new Error('角色ID和消息内容不能为空')
    }
    
    if (message.length > 1000) {
      throw new Error('消息内容过长，请控制在1000字符以内')
    }
    
    try {
      const response = await apiClient.post('/chat', {
        character_id: characterId,
        message: message,
        history: Array.isArray(history) ? history.slice(-6) : [] // 只发送最近3轮对话
      })
      
      return response.data
    } catch (error) {
      console.error('对话请求失败:', error.message)
      throw error
    }
  },
  
  // 获取对话历史（按会话ID）- 目前后端未实现，提供占位方法
  getChatHistory: async (sessionId) => {
    console.warn('获取对话历史功能暂未实现')
    return []
  },
  
  // 保存对话历史 - 目前后端未实现，提供占位方法
  saveChatHistory: async (sessionId, messages) => {
    console.warn('保存对话历史功能暂未实现')
    return { success: true }
  },
  
  // 语音转文本 - 目前后端未实现，提供占位方法
  speechToText: async (audioBlob) => {
    console.warn('语音转文本功能暂未实现')
    throw new Error('语音转文本功能暂未实现')
  },
  
  // 文本转语音 - 目前后端未实现，提供占位方法
  textToSpeech: async (text, voiceConfig = {}) => {
    console.warn('文本转语音功能暂未实现')
    throw new Error('文本转语音功能暂未实现')
  },
  
  // 清除对话历史 - 目前后端未实现，提供占位方法
  clearChatHistory: async (sessionId) => {
    console.warn('清除对话历史功能暂未实现')
    return { success: true }
  },
}

// 兼容性方法（保持向后兼容）
apiService.healthCheck = apiService.checkHealth
apiService.sendMessage = apiService.chatWithCharacter

export default apiService