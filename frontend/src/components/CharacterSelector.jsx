import React, { useState, useEffect } from 'react';
import { Search, User, Star } from 'lucide-react';
import { apiService } from '../services/api';
import './CharacterSelector.css';

const getSkillDisplayName = (skill) => {
    const skillNames = {
        'magic_knowledge': '魔法知识',
        'emotional_support': '情感支持',
        'adventure_storytelling': '冒险故事',
        'philosophical_discussion': '哲学讨论',
        'critical_thinking': '批判性思维',
        'socratic_teaching': '苏格拉底教学',
        'humorous_dialogue': '幽默对话',
        'moral_guidance': '道德指导',
        'action_storytelling': '动作故事'
    };
    return skillNames[skill] || skill;
};

// 默认角色数据，用于API调用失败时显示
const defaultCharacters = [
    {
        id: 'harry_potter',
        name: '哈利·波特',
        description: '来自霍格沃茨的年轻巫师，拥有丰富的魔法知识和冒险经历。',
        image: '/images/harry-potter.jpg',
        skills: ['magic_knowledge', 'emotional_support', 'adventure_storytelling'],
        voice: 'zh-CN'
    },
    {
        id: 'socrates',
        name: '苏格拉底',
        description: '古希腊哲学家，以苏格拉底式对话和批判性思维闻名。',
        image: '/images/socrates.jpg',
        skills: ['philosophical_discussion', 'critical_thinking', 'socratic_teaching'],
        voice: 'zh-CN'
    },
    {
        id: 'spiderman',
        name: '蜘蛛侠',
        description: '纽约市的友好邻居，拥有超强力量和幽默感。',
        image: '/images/spiderman.jpg',
        skills: ['humorous_dialogue', 'moral_guidance', 'action_storytelling'],
        voice: 'zh-CN'
    }
];

const CharacterSelector = ({ onSelectCharacter }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [characters, setCharacters] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [apiError, setApiError] = useState(false);

    useEffect(() => {
        const loadCharacters = async () => {
            try {
                const response = await apiService.getCharacters();
                setCharacters(response.data || response);
                setApiError(false);
            } catch (error) {
                console.error('加载角色列表失败:', error);
                // 如果API调用失败，使用默认角色数据
                setCharacters(defaultCharacters);
                setApiError(true);
            } finally {
                setIsLoading(false);
            }
        };

        loadCharacters();
    }, []);

    const filteredCharacters = searchTerm
        ? (characters || []).filter(character => {
            const searchLower = searchTerm.toLowerCase();
            const nameMatch = character.name.toLowerCase().includes(searchLower);
            const descMatch = character.description.toLowerCase().includes(searchLower);
            
            // 检查技能匹配 - 同时匹配英文技能名和中文显示名
            const skillsMatch = (character.skills || []).some(skill => {
                const skillLower = skill.toLowerCase();
                const skillDisplayName = getSkillDisplayName(skill).toLowerCase();
                return skillLower.includes(searchLower) || skillDisplayName.includes(searchLower);
            });
            
            return nameMatch || descMatch || skillsMatch;
        })
        : characters;

    const handleCharacterSelect = (character) => {
        onSelectCharacter(character);
    };

    if (isLoading) {
        return (
            <div className="character-selector loading">
                <div className="loading-spinner"></div>
                <p>加载角色中...</p>
            </div>
        );
    }

    return (
        <div className="character-selector">
            <div className="selector-header">
                <h1>选择你想要对话的角色</h1>
                <p>与虚拟角色进行深度对话，体验不同的视角和故事</p>
                {apiError && (
                    <div className="api-warning">
                        <p>⚠️ API连接失败，使用默认角色数据。对话功能可能受限。</p>
                    </div>
                )}
            </div>

            <div className="search-section">
                <div className="search-container">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="搜索角色名称或描述..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
            </div>

            <div className="characters-grid">
                {(filteredCharacters && filteredCharacters.length === 0) ? (
                    <div className="no-results">
                        <User size={48} />
                        <h3>未找到匹配的角色</h3>
                        <p>尝试使用不同的关键词搜索</p>
                    </div>
                ) : (
                    filteredCharacters && filteredCharacters.map(character => (
                        <CharacterCard
                            key={character.id}
                            character={character}
                            onSelect={handleCharacterSelect}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

const CharacterCard = ({ character, onSelect }) => {
    const [imageError, setImageError] = useState(false);

    const handleImageError = () => {
        setImageError(true);
    };

    return (
        <div
            className="character-card"
            onClick={() => onSelect(character)}
        >
            <div className="card-image">
                {!imageError ? (
                    <img
                        src={character.image}
                        alt={character.name}
                        onError={handleImageError}
                    />
                ) : (
                    <div className="image-placeholder">
                        <User size={40} />
                    </div>
                )}
            </div>
            
            <div className="card-content">
                <h3 className="character-name">{character.name}</h3>
                <p className="character-description">{character.description}</p>
                
                <div className="skills-section">
                    <div className="skills-header">
                        <Star size={16} />
                        <span>特殊技能</span>
                    </div>
                    <div className="skills-tags">
                        {(character.skills || []).map(skill => (
                            <span key={skill} className="skill-tag">
                                {getSkillDisplayName(skill)}
                            </span>
                        ))}
                    </div>
                </div>
                
                <button className="select-button">
                    开始对话
                </button>
            </div>
        </div>
    );
};

export default CharacterSelector;