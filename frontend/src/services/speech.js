export class SpeechRecognitionService {
    constructor() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            throw new Error('您的浏览器不支持语音识别功能');
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // 配置识别参数
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'zh-CN';
        this.recognition.maxAlternatives = 1;
        
        this.isListening = false;
    }

    startListening() {
        return new Promise((resolve, reject) => {
            if (this.isListening) {
                reject(new Error('已经在录音中'));
                return;
            }

            this.recognition.onresult = (event) => {
                this.isListening = false;
                const transcript = event.results[0][0].transcript;
                console.log('语音识别结果:', transcript);
                resolve(transcript);
            };

            this.recognition.onerror = (event) => {
                this.isListening = false;
                console.error('语音识别错误:', event.error);
                reject(new Error(`语音识别错误: ${event.error}`));
            };

            this.recognition.onend = () => {
                this.isListening = false;
            };

            this.recognition.start();
            this.isListening = true;
        });
    }

    stopListening() {
        if (this.isListening) {
            this.recognition.stop();
            this.isListening = false;
        }
    }

    setLanguage(lang) {
        this.recognition.lang = lang;
    }
}

// 创建全局实例
export const speechRecognition = new SpeechRecognitionService();

// 兼容性导出，确保与Hook中的导入匹配
export default {
    startListening: () => speechRecognition.startListening(),
    stopListening: () => speechRecognition.stopListening()
};