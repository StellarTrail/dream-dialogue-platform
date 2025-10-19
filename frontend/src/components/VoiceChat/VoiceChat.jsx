import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Send, ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { ttsService } from '../../services/tts';
import { apiService } from '../../services/api';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import './VoiceChat.css';

const VoiceChat = ({ character, onBack }) => {
    const [messages, setMessages] = useLocalStorage(`chat_${character.id}`, []);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isMuted, setIsMuted] = useLocalStorage('tts_muted', false);
    const messagesEndRef = useRef(null);
    const chatContainerRef = useRef(null);

    const {
        isListening,
        error: speechError,
        startListening,
        stopListening
    } = useSpeechRecognition({
        onResult: (transcript) => {
            setInputText(transcript);
            handleSendMessage(transcript);
        },
        onError: (error) => {
            console.error('语音识别错误:', error);
        }
    });

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    const handleSendMessage = async (text = inputText) => {
        if (!text.trim() || isLoading) return;

        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: text.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setIsLoading(true);

        try {
            const response = await apiService.chatWithCharacter(
                character.id,
                text.trim(),
                messages
            );

            const aiMessage = {
                id: Date.now() + 1,
                type: 'ai',
                content: response.response,
                timestamp: new Date(),
                character: character.name
            };

            setMessages(prev => [...prev, aiMessage]);

            // 语音播报
            if (!isMuted) {
                setIsSpeaking(true);
                await ttsService.speak(response.response, { lang: character.voice });
                setIsSpeaking(false);
            }
        } catch (error) {
            console.error('发送消息失败:', error);
            const errorMessage = {
                id: Date.now() + 1,
                type: 'error',
                content: '抱歉，发生了错误，请稍后重试。',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVoiceInput = async () => {
        if (isListening) {
            stopListening();
        } else {
            try {
                await startListening();
            } catch (error) {
                console.error('启动语音识别失败:', error);
            }
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const clearChat = () => {
        setMessages([]);
    };

    const toggleMute = () => {
        if (isSpeaking) {
            ttsService.stop();
            setIsSpeaking(false);
        }
        setIsMuted(!isMuted);
    };

    return (
        <div className="voice-chat">
            {/* 聊天头部 */}
            <div className="chat-header">
                <button onClick={onBack} className="back-button">
                    <ArrowLeft size={20} />
                    返回
                </button>
                
                <div className="character-info">
                    <h2>{character.name}</h2>
                    <p>{character.description}</p>
                </div>

                <div className="header-actions">
                    <button
                        onClick={toggleMute}
                        className={`icon-button ${isMuted ? 'muted' : ''}`}
                        title={isMuted ? '开启语音' : '关闭语音'}
                    >
                        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>
                    <button onClick={clearChat} className="text-button">
                        清空对话
                    </button>
                </div>
            </div>

            {/* 消息容器 */}
            <div className="messages-container" ref={chatContainerRef}>
                {messages.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">💬</div>
                        <h3>开始与 {character.name} 对话</h3>
                        <p>使用文字输入或点击麦克风按钮进行语音对话</p>
                    </div>
                ) : (
                    messages.map(message => (
                        <ChatMessage
                            key={message.id}
                            message={message}
                            character={character}
                        />
                    ))
                )}
                
                {isLoading && (
                    <div className="message ai loading">
                        <div className="thinking-indicator">
                            <span>{character.name} 正在思考</span>
                            <div className="typing-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    </div>
                )}
                
                <div ref={messagesEndRef} />
            </div>

            {/* 输入区域 */}
            <div className="input-area">
                {speechError && (
                    <div className="error-banner">
                        {speechError}
                    </div>
                )}
                
                <div className="input-container">
                    <div className="text-input-wrapper">
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="输入消息..."
                            rows="1"
                            className="text-input"
                            disabled={isLoading}
                        />
                    </div>

                    <div className="input-actions">
                        <button
                            onClick={handleVoiceInput}
                            className={`voice-button ${isListening ? 'listening' : ''}`}
                            disabled={isLoading}
                            type="button"
                        >
                            {isListening ? (
                                <MicOff size={20} />
                            ) : (
                                <Mic size={20} />
                            )}
                        </button>

                        <button
                            onClick={() => handleSendMessage()}
                            disabled={!inputText.trim() || isLoading}
                            className="send-button"
                            type="button"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>

                <div className="input-hints">
                    <span>按 Enter 发送，Shift + Enter 换行</span>
                    <span>•</span>
                    <span>点击麦克风进行语音输入</span>
                </div>
            </div>
        </div>
    );
};

const ChatMessage = ({ message, character }) => {
    const getMessageClass = () => {
        let className = `message ${message.type}`;
        if (message.type === 'ai') {
            className += ' ai-message';
        }
        return className;
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className={getMessageClass()}>
            <div className="message-avatar">
                {message.type === 'user' ? '👤' : '🤖'}
            </div>
            
            <div className="message-content">
                {message.type === 'ai' && (
                    <div className="message-sender">{character.name}</div>
                )}
                
                <div className="message-bubble">
                    {message.content}
                </div>
                
                <div className="message-time">
                    {formatTime(message.timestamp)}
                </div>
            </div>
        </div>
    );
};

export default VoiceChat;