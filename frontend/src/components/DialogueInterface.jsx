import React, { useState, useEffect, useRef } from 'react';
import CharacterSelector from './CharacterSelector';
import CharacterProfile from './CharacterProfile';
import VoiceControl from './VoiceControl';
import VoiceChat from './VoiceChat/VoiceChat';
import { characterService } from '../services/characterService';
import './DialogueInterface.css';

const DialogueInterface = () => {
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isVoiceChatMode, setIsVoiceChatMode] = useState(false);
  const messagesEndRef = useRef(null);

  // 滚动到最新消息
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 加载最近使用的角色
  useEffect(() => {
    const recentCharacters = characterService.getRecentCharacters();
    if (recentCharacters.length > 0) {
      setSelectedCharacter(recentCharacters[0]);
    }
  }, []);

  // 处理角色选择
  const handleCharacterSelect = (character) => {
    setSelectedCharacter(character);
    characterService.selectCharacter(character.id);
    
    // 添加系统欢迎消息
    const welcomeMessage = {
      id: Date.now(),
      type: 'system',
      content: `你已选择与${character.name}对话，现在可以开始交流了！`,
      timestamp: new Date(),
      character: character
    };
    
    setMessages(prev => [...prev, welcomeMessage]);
  };

  // 处理语音识别结果
  const handleSpeechTranscript = (transcript) => {
    setInputText(transcript);
  };

  // 处理语音开始
  const handleSpeechStart = () => {
    // 可以添加语音开始的视觉反馈
  };

  // 处理语音结束
  const handleSpeechEnd = () => {
    // 可以添加语音结束的视觉反馈
  };

  // 发送消息
  const sendMessage = async (text) => {
    if (!text.trim() || !selectedCharacter) return;

    // 添加用户消息
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: text.trim(),
      timestamp: new Date(),
      character: null
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // 模拟AI回复（实际项目中这里会调用后端API）
    setTimeout(() => {
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: generateAIResponse(text, selectedCharacter),
        timestamp: new Date(),
        character: selectedCharacter
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  // 生成AI回复（模拟）
  const generateAIResponse = (userInput, character) => {
    const responses = {
      '哈利·波特': [
        `"${userInput}" 这让我想起了在霍格沃茨的经历...`, 
        `作为一个巫师，我认为${userInput}确实很重要。`, 
        `梅林的胡子！${userInput}这个话题很有趣。`
      ],
      '苏格拉底': [
        `关于"${userInput}"，我想问你：你真正理解它的含义吗？`, 
        `${userInput}？让我们用辩证法来探讨这个问题。`, 
        `我唯一知道的就是我一无所知，但${userInput}确实值得思考。`
      ],
      '蜘蛛侠': [
        `哇哦！${userInput}？这让我想起了在纽约荡秋千的日子！`, 
        `能力越大，责任越大。${userInput}也是这个道理。`, 
        `${userInput}？我的蜘蛛感应告诉我这很重要！`
      ]
    };

    const characterResponses = responses[character.name] || [
      `关于"${userInput}"，我认为这是一个值得探讨的话题。`
    ];

    return characterResponses[Math.floor(Math.random() * characterResponses.length)];
  };

  // 处理键盘输入
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputText);
    }
  };

  // 清空对话
  const clearConversation = () => {
    setMessages([]);
  };

  // 切换到语音聊天模式
  const switchToVoiceChat = () => {
    if (selectedCharacter) {
      setIsVoiceChatMode(true);
    }
  };

  // 返回主界面
  const handleBackFromVoiceChat = () => {
    setIsVoiceChatMode(false);
  };

  // 如果是语音聊天模式，显示VoiceChat组件
  if (isVoiceChatMode && selectedCharacter) {
    return (
      <VoiceChat 
        character={selectedCharacter} 
        onBack={handleBackFromVoiceChat}
      />
    );
  }

  return (
    <div className="dialogue-interface">
      {/* 侧边栏 - 角色选择 */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>角色选择</h2>
          <div className="header-actions">
            <button 
              onClick={clearConversation}
              className="clear-btn"
              disabled={messages.length === 0}
            >
              清空对话
            </button>
            {selectedCharacter && (
              <button 
                onClick={switchToVoiceChat}
                className="voice-chat-btn"
              >
                语音聊天模式
              </button>
            )}
          </div>
        </div>
        
        <CharacterSelector 
          onCharacterSelect={handleCharacterSelect}
          selectedCharacter={selectedCharacter}
        />
        
        {selectedCharacter && (
          <CharacterProfile character={selectedCharacter} />
        )}
      </div>

      {/* 主对话区域 */}
      <div className="main-content">
        {/* 对话消息区域 */}
        <div className="messages-container">
          <div className="messages-list">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">💬</div>
                <h3>开始对话</h3>
                <p>选择一个角色，然后通过语音或文本开始对话</p>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`message ${message.type}`}>
                  <div className="message-avatar">
                    {message.type === 'user' ? (
                      <span className="user-avatar">👤</span>
                    ) : message.character ? (
                      <img 
                        src={message.character.image} 
                        alt={message.character.name}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                    ) : (
                      <span className="system-avatar">🤖</span>
                    )}
                    <span className="fallback-avatar">👤</span>
                  </div>
                  
                  <div className="message-content">
                    <div className="message-header">
                      <span className="message-sender">
                        {message.type === 'user' ? '你' : 
                         message.type === 'system' ? '系统' : 
                         message.character?.name || 'AI助手'}
                      </span>
                      <span className="message-time">
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    
                    <div className="message-text">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {isTyping && selectedCharacter && (
              <div className="message ai typing">
                <div className="message-avatar">
                  <img 
                    src={selectedCharacter.image} 
                    alt={selectedCharacter.name}
                  />
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span>正在思考...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* 输入区域 */}
        <div className="input-area">
          <div className="text-input-container">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                selectedCharacter 
                  ? `对${selectedCharacter.name}说些什么... (按Enter发送，Shift+Enter换行)`
                  : '请先选择一个角色开始对话'
              }
              disabled={!selectedCharacter || isTyping}
              rows={3}
            />
            
            <button
              onClick={() => sendMessage(inputText)}
              disabled={!inputText.trim() || !selectedCharacter || isTyping}
              className="send-btn"
            >
              发送
            </button>
          </div>

          {/* 语音控制区域 */}
          <VoiceControl
            onTranscript={handleSpeechTranscript}
            onSpeechStart={handleSpeechStart}
            onSpeechEnd={handleSpeechEnd}
            autoSpeak={false}
            characterVoice={selectedCharacter?.voice}
          />
        </div>
      </div>
    </div>
  );
};

export default DialogueInterface;