import { getCharacterById, getAllCharacters, searchCharacters } from '../utils/characterProfiles';

class CharacterService {
  constructor() {
    this.storageKey = 'dream_dialogue_selected_character';
    this.recentCharactersKey = 'dream_dialogue_recent_characters';
  }

  // 获取所有角色
  getAllCharacters() {
    return getAllCharacters();
  }

  // 根据ID获取角色
  getCharacterById(id) {
    return getCharacterById(id);
  }

  // 搜索角色
  searchCharacters(query) {
    return searchCharacters(query);
  }

  // 获取默认角色（第一个角色）
  getDefaultCharacter() {
    const characters = this.getAllCharacters();
    return characters.length > 0 ? characters[0] : null;
  }

  // 保存选中的角色到本地存储
  saveSelectedCharacter(character) {
    if (character && character.id) {
      localStorage.setItem(this.storageKey, character.id);
      this.addToRecentCharacters(character.id);
    }
  }

  // 从本地存储获取选中的角色
  getSelectedCharacter() {
    const characterId = localStorage.getItem(this.storageKey);
    if (characterId) {
      return this.getCharacterById(characterId);
    }
    return this.getDefaultCharacter();
  }

  // 添加到最近使用的角色
  addToRecentCharacters(characterId) {
    const recentCharacters = this.getRecentCharacters();
    
    // 移除已存在的相同角色
    const filtered = recentCharacters.filter(id => id !== characterId);
    
    // 添加到开头
    filtered.unshift(characterId);
    
    // 限制最多保存5个
    const limited = filtered.slice(0, 5);
    
    localStorage.setItem(this.recentCharactersKey, JSON.stringify(limited));
  }

  // 获取最近使用的角色
  getRecentCharacters() {
    try {
      const recentIds = JSON.parse(localStorage.getItem(this.recentCharactersKey) || '[]');
      return recentIds
        .map(id => this.getCharacterById(id))
        .filter(character => character !== null);
    } catch (error) {
      console.error('Error parsing recent characters:', error);
      return [];
    }
  }

  // 验证角色是否有效
  validateCharacter(character) {
    if (!character || !character.id) {
      return false;
    }
    
    const validCharacter = this.getCharacterById(character.id);
    return validCharacter !== null;
  }

  // 获取角色的语音配置
  getCharacterVoiceConfig(character) {
    if (!character) return null;
    
    const voiceConfigs = {
      'en-US': {
        lang: 'en-US',
        rate: 1.0,
        pitch: 1.0,
        voiceName: 'Microsoft David Desktop - English (United States)'
      },
      'el-GR': {
        lang: 'el-GR',
        rate: 0.9,
        pitch: 1.1,
        voiceName: 'Microsoft Stefanos - Greek (Greece)'
      }
    };

    return voiceConfigs[character.voice] || voiceConfigs['en-US'];
  }

  // 获取角色的技能描述
  getCharacterSkillsDescription(character) {
    if (!character || !character.skills) return [];
    
    const skillDescriptions = {
      'magic_knowledge': '能够解答关于魔法世界的问题',
      'emotional_support': '理解并安慰他人的情绪',
      'adventure_storytelling': '分享精彩的冒险故事',
      'philosophical_discussion': '进行深入的哲学对话',
      'critical_thinking': '帮助培养批判性思维能力',
      'socratic_teaching': '使用苏格拉底式提问教学',
      'humorous_dialogue': '充满幽默感的对话风格',
      'moral_guidance': '提供道德和价值观指导',
      'action_storytelling': '讲述激动人心的动作故事'
    };

    return character.skills.map(skill => ({
      id: skill,
      name: skillDescriptions[skill] || skill.replace('_', ' '),
      icon: this.getSkillIcon(skill)
    }));
  }

  // 获取技能图标
  getSkillIcon(skill) {
    const iconMap = {
      'magic_knowledge': '✨',
      'emotional_support': '💝',
      'adventure_storytelling': '🗺️',
      'philosophical_discussion': '💭',
      'critical_thinking': '🔍',
      'socratic_teaching': '❓',
      'humorous_dialogue': '😂',
      'moral_guidance': '⚖️',
      'action_storytelling': '💥'
    };
    
    return iconMap[skill] || '🌟';
  }

  // 获取角色统计信息
  getCharacterStats(character) {
    if (!character) return null;
    
    const stats = {
      totalConversations: 0,
      averageResponseTime: 0,
      userRating: 0,
      lastInteraction: null
    };

    // 这里可以从后端API获取实际统计数据
    // 暂时返回模拟数据
    return {
      ...stats,
      totalConversations: Math.floor(Math.random() * 100) + 1,
      userRating: (Math.random() * 2 + 3).toFixed(1) // 3-5星评分
    };
  }

  // 导出角色配置（用于分享）
  exportCharacterConfig(character) {
    if (!character) return null;
    
    return {
      id: character.id,
      name: character.name,
      description: character.description,
      skills: character.skills,
      voice: character.voice,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
  }
}

// 创建单例实例
export const characterService = new CharacterService();

export default characterService;