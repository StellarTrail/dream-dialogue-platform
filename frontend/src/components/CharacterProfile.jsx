import React from 'react';
import './CharacterProfile.css';

const CharacterProfile = ({ character }) => {
  if (!character) {
    return (
      <div className="character-profile">
        <div className="no-character-selected">
          <div className="placeholder-icon">👤</div>
          <h3>选择角色开始对话</h3>
          <p>请从左侧选择您想要对话的角色</p>
        </div>
      </div>
    );
  }

  const getSkillDisplayName = (skill) => {
    const skillMap = {
      'magic_knowledge': '魔法知识',
      'emotional_support': '情感支持',
      'adventure_storytelling': '冒险故事',
      'philosophical_discussion': '哲学讨论',
      'critical_thinking': '批判性思维',
      'socratic_teaching': '苏格拉底式教学',
      'humorous_dialogue': '幽默对话',
      'moral_guidance': '道德指导',
      'action_storytelling': '动作故事'
    };
    return skillMap[skill] || skill.replace('_', ' ');
  };

  return (
    <div className="character-profile">
      <div className="profile-header">
        <div className="avatar-section">
          <img 
            src={character.image} 
            alt={character.name}
            className="character-avatar-large"
            onError={(e) => {
              e.target.src = '/characters/default-avatar.jpg';
            }}
          />
          <div className="character-badge">
            <span className="badge-text">角色</span>
          </div>
        </div>
        
        <div className="character-info">
          <h1 className="character-name">{character.name}</h1>
          <p className="character-description">{character.description}</p>
          
          <div className="character-meta">
            <div className="meta-item">
              <span className="meta-label">语音:</span>
              <span className="meta-value">{character.voice}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="skills-section">
          <h3 className="section-title">特殊能力</h3>
          <div className="skills-grid">
            {character.skills.map((skill, index) => (
              <div key={index} className="skill-card">
                <div className="skill-icon">
                  {getSkillIcon(skill)}
                </div>
                <span className="skill-name">{getSkillDisplayName(skill)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="character-prompt">
          <h3 className="section-title">角色设定</h3>
          <div className="prompt-content">
            {character.prompt.split('\n').map((line, index) => (
              <p key={index} className="prompt-line">
                {line.trim()}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const getSkillIcon = (skill) => {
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
};

export default CharacterProfile;