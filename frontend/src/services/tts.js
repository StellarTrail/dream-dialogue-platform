export class TextToSpeechService {
    constructor() {
        if (!('speechSynthesis' in window)) {
            throw new Error('您的浏览器不支持语音合成功能');
        }
        this.synthesis = window.speechSynthesis;
        this.isSpeaking = false;
    }

    speak(text, options = {}) {
        return new Promise((resolve, reject) => {
            if (this.isSpeaking) {
                this.stop();
            }

            const utterance = new SpeechSynthesisUtterance(text);
            
            // 设置语音参数
            utterance.rate = options.rate || 1.0;
            utterance.pitch = options.pitch || 1.0;
            utterance.volume = options.volume || 1.0;
            utterance.lang = options.lang || 'zh-CN';
            
            if (options.voice) {
                utterance.voice = options.voice;
            }

            utterance.onend = () => {
                this.isSpeaking = false;
                resolve();
            };

            utterance.onerror = (event) => {
                this.isSpeaking = false;
                reject(new Error(`语音合成错误: ${event.error}`));
            };

            this.synthesis.speak(utterance);
            this.isSpeaking = true;
        });
    }

    stop() {
        if (this.isSpeaking) {
            this.synthesis.cancel();
            this.isSpeaking = false;
        }
    }

    getVoices() {
        return new Promise((resolve) => {
            const voices = this.synthesis.getVoices();
            if (voices.length > 0) {
                resolve(voices);
            } else {
                this.synthesis.onvoiceschanged = () => {
                    resolve(this.synthesis.getVoices());
                };
            }
        });
    }

    pause() {
        if (this.isSpeaking) {
            this.synthesis.pause();
        }
    }

    resume() {
        if (this.isSpeaking) {
            this.synthesis.resume();
        }
    }
}

// 创建全局实例
export const ttsService = new TextToSpeechService();