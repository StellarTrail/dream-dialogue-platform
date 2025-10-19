import { useState, useCallback, useEffect, useRef } from 'react';
import { speechRecognition } from '../services/speech';
import { ttsService } from '../services/tts';

/**
 * 语音交互Hook
 * 提供语音识别和语音合成的统一接口
 */
export const useSpeechInteraction = (options = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  
  const recognitionRef = useRef(null);
  const ttsRef = useRef(null);

  // 初始化语音识别
  useEffect(() => {
    try {
      recognitionRef.current = speechRecognition;
      ttsRef.current = ttsService;
      
      // 设置默认语言
      if (options.defaultLanguage) {
        recognitionRef.current.setLanguage(options.defaultLanguage);
      }
    } catch (err) {
      setError(err.message);
    }
  }, [options.defaultLanguage]);

  // 开始语音识别
  const startListening = useCallback(async () => {
    if (!recognitionRef.current) {
      setError('语音识别服务未初始化');
      return;
    }

    try {
      setIsListening(true);
      setError(null);
      setTranscript('');
      
      const result = await recognitionRef.current.startListening();
      setTranscript(result);
      
      // 触发回调
      if (options.onTranscript) {
        options.onTranscript(result);
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsListening(false);
    }
  }, [options.onTranscript]);

  // 停止语音识别
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stopListening();
      setIsListening(false);
    }
  }, [isListening]);

  // 语音合成
  const speak = useCallback(async (text, voiceOptions = {}) => {
    if (!ttsRef.current) {
      setError('语音合成服务未初始化');
      return;
    }

    try {
      setIsSpeaking(true);
      setError(null);
      
      await ttsRef.current.speak(text, voiceOptions);
      
      // 触发回调
      if (options.onSpeechEnd) {
        options.onSpeechEnd();
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsSpeaking(false);
    }
  }, [options.onSpeechEnd]);

  // 停止语音合成
  const stopSpeaking = useCallback(() => {
    if (ttsRef.current) {
      ttsRef.current.stop();
      setIsSpeaking(false);
    }
  }, []);

  // 暂停语音合成
  const pauseSpeaking = useCallback(() => {
    if (ttsRef.current) {
      ttsRef.current.pause();
    }
  }, []);

  // 恢复语音合成
  const resumeSpeaking = useCallback(() => {
    if (ttsRef.current) {
      ttsRef.current.resume();
    }
  }, []);

  // 获取可用语音列表
  const getVoices = useCallback(async () => {
    if (!ttsRef.current) {
      return [];
    }
    
    try {
      return await ttsRef.current.getVoices();
    } catch (err) {
      setError(err.message);
      return [];
    }
  }, []);

  // 设置语音识别语言
  const setLanguage = useCallback((lang) => {
    if (recognitionRef.current) {
      recognitionRef.current.setLanguage(lang);
    }
  }, []);

  // 清除错误
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 清除转录文本
  const clearTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    // 状态
    isListening,
    isSpeaking,
    transcript,
    error,
    
    // 语音识别方法
    startListening,
    stopListening,
    
    // 语音合成方法
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    
    // 工具方法
    getVoices,
    setLanguage,
    clearError,
    clearTranscript,
    
    // 支持性检查
    isSpeechRecognitionSupported: !!recognitionRef.current,
    isSpeechSynthesisSupported: !!ttsRef.current
  };
};

/**
 * 简化的语音识别Hook
 * 专注于语音转文本功能
 */
export const useSpeechToText = (options = {}) => {
  const speech = useSpeechInteraction({
    ...options,
    onTranscript: options.onResult
  });

  return {
    transcript: speech.transcript,
    isListening: speech.isListening,
    error: speech.error,
    startListening: speech.startListening,
    stopListening: speech.stopListening,
    setLanguage: speech.setLanguage,
    clearTranscript: speech.clearTranscript,
    clearError: speech.clearError,
    isSupported: speech.isSpeechRecognitionSupported
  };
};

/**
 * 简化的文本转语音Hook
 * 专注于文本转语音功能
 */
export const useTextToSpeech = (options = {}) => {
  const speech = useSpeechInteraction({
    ...options,
    onSpeechEnd: options.onEnd
  });

  return {
    isSpeaking: speech.isSpeaking,
    error: speech.error,
    speak: speech.speak,
    stopSpeaking: speech.stopSpeaking,
    pauseSpeaking: speech.pauseSpeaking,
    resumeSpeaking: speech.resumeSpeaking,
    getVoices: speech.getVoices,
    clearError: speech.clearError,
    isSupported: speech.isSpeechSynthesisSupported
  };
};

export default useSpeechInteraction;