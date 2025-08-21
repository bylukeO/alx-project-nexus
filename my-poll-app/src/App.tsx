// src/App.tsx
import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { selectPollStatus } from './features/poll/pollSlice';
import { checkApiHealth } from './api';
import Poll from './components/Poll';
import './index.css';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const pollStatus = useAppSelector(selectPollStatus);
  
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [showApiStatus, setShowApiStatus] = useState(true);

  // Check API health on app load
  useEffect(() => {
    const checkApi = async () => {
      try {
        console.log('Checking API health...');
        await checkApiHealth();
        setApiStatus('online');
        console.log('API is online');
        
        // Hide status after 3 seconds if everything is working
        setTimeout(() => setShowApiStatus(false), 3000);
      } catch (error) {
        console.error('API health check failed:', error);
        setApiStatus('offline');
        // Keep showing status if API is offline
      }
    };

    checkApi();
  }, []);

  // Periodic API health checks (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        await checkApiHealth();
        if (apiStatus !== 'online') {
          setApiStatus('online');
          setShowApiStatus(true);
          setTimeout(() => setShowApiStatus(false), 3000);
        }
      } catch (error) {
        console.warn('Periodic API health check failed:', error);
        setApiStatus('offline');
        setShowApiStatus(true);
      }
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [apiStatus]);

  const dismissApiStatus = () => {
    setShowApiStatus(false);
  };

  return (
    <div className="app-container">
      {/* API Status Banner */}
      {showApiStatus && (
        <div className={`api-status-banner ${apiStatus}`}>
          <div className="status-content">
            {apiStatus === 'checking' && (
              <>
                <span className="status-icon">🔄</span>
                <span>Connecting to server...</span>
              </>
            )}
            {apiStatus === 'online' && (
              <>
                <span className="status-icon">✅</span>
                <span>Connected to server</span>
              </>
            )}
            {apiStatus === 'offline' && (
              <>
                <span className="status-icon">❌</span>
                <span>Server unavailable - some features may not work</span>
              </>
            )}
            <button 
              className="dismiss-button"
              onClick={dismissApiStatus}
              aria-label="Dismiss status message"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* App Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>Online Poll System</h1>
          <p>Share your opinion and see live results!</p>
          <div className="header-meta">
            <span className="api-indicator">
              <span className={`status-dot ${apiStatus}`}></span>
              API: {apiStatus === 'online' ? 'Connected' : apiStatus === 'offline' ? 'Disconnected' : 'Connecting...'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {apiStatus === 'offline' && (
          <div className="offline-warning">
            <div className="warning-content">
              <span className="warning-icon">⚠️</span>
              <div className="warning-text">
                <h3>Limited Connectivity</h3>
                <p>The application is running in offline mode. Some features may be unavailable.</p>
              </div>
            </div>
          </div>
        )}
        
        <Poll />
      </main>

      {/* App Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-info">
            <p>&copy; 2025 Online Poll System</p>
            <p>Built with React, Redux Toolkit & TypeScript</p>
          </div>
          
          <div className="footer-links">
            <a 
              href="https://alx-project-nexus-vcfl.onrender.com/api/docs/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="api-docs-link"
            >
              📖 API Documentation
            </a>
          </div>
          
          <div className="footer-status">
            <div className="build-info">
              <span>Build: {process.env.NODE_ENV}</span>
              {process.env.REACT_APP_VERSION && (
                <span>v{process.env.REACT_APP_VERSION}</span>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;