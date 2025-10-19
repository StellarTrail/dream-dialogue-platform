import React, { useState, useEffect } from 'react';
import { useSpeechInteraction } from '../hooks/useSpeechInteraction';
import './VoiceControl.css';

const VoiceControl = ({ 
  onTranscript, 
  onSpeechStart, 
  onSpeechEnd,
  autoSpeak = false,
  characterVoice = null 
}) => {
  const {
    isListening,
    isSpeaking,
    transcript,
    error,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    clearError,
    clearTranscript,
    isSpeechRecognitionSupported,
    isSpeechSynthesisSupported
  } = useSpeechInteraction({
    onTranscript: onTranscript,
    onSpeechEnd: onSpeechEnd
  });

  const [voiceOptions, setVoiceOptions] = useState({
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    lang: 'zh-CN'
  });

  // 处理角色语音配置
  useEffect(() => {
    if (characterVoice) {
      setVoiceOptions(prev => ({
        ...prev,
        ...characterVoice
      }));
    }
  }, [characterVoice]);

  // 自动朗读转录文本
  useEffect(() => {
    if (autoSpeak && transcript && !isSpeaking) {
      handleSpeak(transcript);
    }
  }, [transcript, autoSpeak, isSpeaking]);

  const handleStartListening = async () => {
    try {
      if (onSpeechStart) {
        onSpeechStart();
      }
      await startListening();
    } catch (err) {
      console.error('语音识别启动失败:', err);
    }
  };

  const handleStopListening = () => {
    stopListening();
  };

  const handleSpeak = async (text) => {
    if (!text) return;
    
    try {
      await speak(text, voiceOptions);
    } catch (err) {
      console.error('语音合成失败:', err);
    }
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
  };

  const handleClear = () => {
    clearError();
    clearTranscript();
  };

  if (!isSpeechRecognitionSupported && !isSpeechSynthesisSupported) {
    return (
      <div className="voice-control unsupported">
        <div className="unsupported-message">
          <div className="warning-icon">⚠️</div>
          <p>您的浏览器不支持语音功能</p>
          <small>请使用最新版本的Chrome浏览器</small>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-control">
      {/* 错误提示 */}
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={clearError} className="close-btn">×</button>
        </div>
      )}

      {/* 语音识别控制 */}
      {isSpeechRecognitionSupported && (
        <div className="control-section">
          <h4>语音输入</h4>
          <div className="recognition-controls">
            <button
              className={`listen-btn ${isListening ? 'active' : ''}`}
              onClick={isListening ? handleStopListening : handleStartListening}
              disabled={isSpeaking}
            >
              <span className="btn-icon">
                {isListening ? '⏹️' : '🎤'}
              </span>
              <span className="btn-text">
                {isListening ? '停止录音' : '开始录音'}
              </span>
            </button>
            
            {transcript && (
              <div className="transcript-display">
                <label>识别结果:</label>
                <div className="transcript-text">{transcript}</div>
                <button 
                  onClick={handleClear}
                  className="clear-btn"
                  title="清除文本"
                >
                  清除
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 语音合成控制 */}
      {isSpeechSynthesisSupported && (
        <div className="control-section">
          <h4>语音输出</h4>
          <div className="synthesis-controls">
            <button
              className={`speak-btn ${isSpeaking ? 'active' : ''}`}
              onClick={() => handleSpeak(transcript || '请先输入文本')}
              disabled={isListening || !transcript}
            >
              <span className="btn-icon">
                {isSpeaking ? '⏸️' : '🔊'}
              </span>
              <span className="btn-text">
                {isSpeaking ? '朗读中...' : '朗读文本'}
              </span>
            </button>
            
            {isSpeaking && (
              <button
                onClick={handleStopSpeaking}
                className="stop-speak-btn"
              >
                停止
              </button>
            )}

            {/* 语音参数调节 */}
            <div className="voice-options">
              <div className="option-group">
                <label>语速:</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={voiceOptions.rate}
                  onChange={(e) => setVoiceOptions(prev => ({
                    ...prev,
                    rate: parseFloat(e.target.value)
                  }))}
                />
                <span>{voiceOptions.rate.toFixed(1)}x</span>
              </div>
              
              <div className="option-group">
                <label>音调:</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={voiceOptions.pitch}
                  onChange={(e) => setVoiceOptions(prev => ({
                    ...prev,
                    pitch: parseFloat(e.target.value)
                  }))}
                />
                <span>{voiceOptions.pitch.toFixed(1)}</span>
              </div>
              
              <div className="option-group">
                <label>音量:</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={voiceOptions.volume}
                  onChange={(e) => setVoiceOptions(prev => ({
                    ...prev,
                    volume: parseFloat(e.target.value)
                  }))}
                />
                <span>{Math.round(voiceOptions.volume * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 状态指示器 */}
      <div className="status-indicators">
        {isSpeechRecognitionSupported && (
          <div className={`status-indicator ${isListening ? 'active' : ''}`}>
            <span className="indicator-dot"></span>
            <span>录音中</span>
          </div>
        )}
        
        {isSpeechSynthesisSupported && (
          <div className={`status-indicator ${isSpeaking ? 'active' : ''}`}>
            <span className="indicator-dot"></span>
            <span>朗读中</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceControl;