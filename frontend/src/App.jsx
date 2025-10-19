import React, { useState, useEffect } from 'react'; 
import CharacterSelector from './components/CharacterSelector'; 
import VoiceChat from './components/VoiceChat/VoiceChat'; 
import { apiService } from './services/api'; 
import './App.css'; 

// 错误边界组件
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('组件渲染错误:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-content">
            <h2>页面加载出现问题</h2>
            <p>抱歉，页面渲染时出现了错误。请刷新页面重试。</p>
            <button onClick={() => window.location.reload()} className="retry-button">
              刷新页面
            </button>
            <details style={{ marginTop: '10px', fontSize: '12px' }}>
              <summary>错误详情</summary>
              <pre>{this.state.error?.toString()}</pre>
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() { 
    const [selectedCharacter, setSelectedCharacter] = useState(null); 
    const [isOnline, setIsOnline] = useState(true); 
    const [loading, setLoading] = useState(true);

    // 检查服务状态 
    useEffect(() => { 
        const checkServiceStatus = async () => { 
            try {
                const isHealthy = await apiService.checkHealth(); 
                setIsOnline(isHealthy); 
            } catch (error) {
                console.error('服务状态检查失败:', error);
                setIsOnline(false);
            } finally {
                setLoading(false);
            }
        }; 

        checkServiceStatus(); 
        const interval = setInterval(checkServiceStatus, 30000); // 每30秒检查一次 

        return () => clearInterval(interval); 
    }, []); 

    const handleSelectCharacter = (character) => { 
        setSelectedCharacter(character); 
    }; 

    const handleBackToSelection = () => { 
        setSelectedCharacter(null); 
    }; 

    if (loading) {
        return (
            <div className="app-loading">
                <div className="loading-spinner"></div>
                <p>正在加载应用...</p>
            </div>
        );
    }

    return ( 
        <ErrorBoundary>
            <div className="App"> 
                {!isOnline && ( 
                    <div className="offline-banner"> 
                        <div className="offline-content"> 
                            <span className="offline-icon">⚠️</span> 
                            <span>AI服务暂时不可用，部分功能可能受限</span> 
                        </div> 
                    </div> 
                )} 

                <header className="app-header"> 
                    <div className="header-content"> 
                        <h1>🎭 AI角色扮演聊天室</h1> 
                        <p>与虚拟角色进行深度对话，体验不同的视角和故事</p> 
                    </div> 
                </header> 

                <main className="app-main"> 
                    {!selectedCharacter ? ( 
                        <CharacterSelector onSelectCharacter={handleSelectCharacter} /> 
                    ) : ( 
                        <VoiceChat 
                            character={selectedCharacter} 
                            onBack={handleBackToSelection} 
                        /> 
                    )} 
                </main> 

                <footer className="app-footer"> 
                    <div className="footer-content"> 
                        <p>✨ 使用免费AI技术驱动 - 体验沉浸式角色对话 ✨</p> 
                        <div className="footer-links"> 
                            <span>技术支持: React + Flask + 本地AI模型</span> 
                            <span>•</span> 
                            <span>语音技术: Web Speech API</span> 
                            <span>•</span> 
                            <span>完全免费使用</span> 
                        </div> 
                    </div> 
                </footer> 
            </div> 
        </ErrorBoundary>
    ); 
} 

export default App;