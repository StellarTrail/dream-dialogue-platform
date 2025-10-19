// 应用常量配置

export const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api',
  TIMEOUT: 10000,
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000
}

export const CHARACTERS = {
  DEFAULT: [
    {
      id: 'harry_potter',
      name: '哈利·波特',
      description: '霍格沃茨魔法学校的著名学生',
      skills: ['magic_knowledge', 'emotional_support', 'adventure_storytelling'],
      avatar: '🧙‍♂️'
    },
    {
      id: 'sherlock_holmes',
      name: '夏洛克·福尔摩斯',
      description: '世界上最著名的侦探',
      skills: ['logical_reasoning', 'crime_solving', 'deductive_thinking'],
      avatar: '🕵️‍♂️'
    },
    {
      id: 'einstein',
      name: '阿尔伯特·爱因斯坦',
      description: '20世纪最伟大的物理学家',
      skills: ['scientific_knowledge', 'creative_thinking', 'problem_solving'],
      avatar: '👨‍🔬'
    }
  ]
}

export const STORAGE_KEYS = {
  CHAT_HISTORY: 'dream_dialogue_chat_history',
  SELECTED_CHARACTER: 'dream_dialogue_selected_character',
  USER_PREFERENCES: 'dream_dialogue_user_preferences'
}

export const SPEECH_CONFIG = {
  LANGUAGE: 'zh-CN',
  RATE: 1.0,
  PITCH: 1.0,
  VOLUME: 1.0
}

export const UI_CONFIG = {
  THEME: {
    LIGHT: 'light',
    DARK: 'dark'
  },
  LAYOUT: {
    MOBILE_BREAKPOINT: 768,
    TABLET_BREAKPOINT: 1024
  }
}

export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查网络连接',
  API_ERROR: '服务器错误，请稍后重试',
  SPEECH_NOT_SUPPORTED: '您的浏览器不支持语音识别功能',
  MICROPHONE_ERROR: '麦克风访问被拒绝，请检查权限设置'
}

export default {
  API_CONFIG,
  CHARACTERS,
  STORAGE_KEYS,
  SPEECH_CONFIG,
  UI_CONFIG,
  ERROR_MESSAGES
}