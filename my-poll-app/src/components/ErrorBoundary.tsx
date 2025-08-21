// src/components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  eventId?: string;
}

class ErrorBoundary extends Component<Props, State> {
  private retryTimeoutId: number | null = null;

  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error details
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Generate a unique event ID for this error
    const eventId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.setState({
      error,
      errorInfo,
      eventId,
    });

    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In a real app, you might want to log this to an error reporting service
    this.logErrorToService(error, errorInfo, eventId);
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  private logErrorToService = (error: Error, errorInfo: ErrorInfo, eventId: string) => {
    // In production, you would send this to your error tracking service
    // like Sentry, Bugsnag, or your own logging endpoint
    const errorData = {
      eventId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: localStorage.getItem('userId') || 'anonymous',
    };

    // Example: Send to your logging service
    if (process.env.NODE_ENV === 'production') {
      fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorData),
      }).catch((logError) => {
        console.error('Failed to log error to service:', logError);
      });
    }

    // Log to console in development
    console.group(`🚨 Error Report (${eventId})`);
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Full Report:', errorData);
    console.groupEnd();
  };

  private handleRetry = () => {
    // Clear the error state and attempt to re-render
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
    
    // Add a small delay to prevent immediate re-error
    this.retryTimeoutId = window.setTimeout(() => {
      // Force a re-render by updating state
      this.forceUpdate();
    }, 100);
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private copyErrorDetails = () => {
    const { error, errorInfo, eventId } = this.state;
    const errorDetails = {
      eventId,
      error: {
        message: error?.message,
        stack: error?.stack,
      },
      componentStack: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
    };

    navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2))
      .then(() => {
        alert('Error details copied to clipboard');
      })
      .catch(() => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = JSON.stringify(errorDetails, null, 2);
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('Error details copied to clipboard');
      });
  };

  render() {
    if (this.state.hasError) {
      // If a custom fallback is provided, use it
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      const { error, eventId } = this.state;
      const isDevelopment = process.env.NODE_ENV === 'development';

      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <div className="error-icon">💥</div>
            <h1>Oops! Something went wrong</h1>
            <p className="error-description">
              We're sorry, but something unexpected happened. Our team has been notified and is working to fix the issue.
            </p>
            
            {eventId && (
              <div className="error-id">
                <strong>Error ID:</strong> <code>{eventId}</code>
              </div>
            )}

            <div className="error-actions">
              <button 
                onClick={this.handleRetry}
                className="error-button primary"
              >
                Try Again
              </button>
              <button 
                onClick={this.handleReload}
                className="error-button secondary"
              >
                Reload Page
              </button>
              <button 
                onClick={this.handleGoHome}
                className="error-button secondary"
              >
                Go Home
              </button>
            </div>

            {isDevelopment && error && (
              <details className="error-details">
                <summary>Error Details (Development Only)</summary>
                <div className="error-technical">
                  <h3>Error Message:</h3>
                  <pre>{error.message}</pre>
                  
                  <h3>Stack Trace:</h3>
                  <pre>{error.stack}</pre>
                  
                  {this.state.errorInfo && (
                    <>
                      <h3>Component Stack:</h3>
                      <pre>{this.state.errorInfo.componentStack}</pre>
                    </>
                  )}
                  
                  <button 
                    onClick={this.copyErrorDetails}
                    className="error-button copy"
                  >
                    Copy Error Details
                  </button>
                </div>
              </details>
            )}

            <div className="error-help">
              <h3>What can you do?</h3>
              <ul>
                <li>Try refreshing the page</li>
                <li>Check your internet connection</li>
                <li>Clear your browser cache</li>
                <li>Contact support if the problem persists</li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;