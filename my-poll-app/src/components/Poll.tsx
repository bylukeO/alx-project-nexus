// src/components/Poll.tsx
import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import { 
  fetchPoll,
  resetPoll,
  clearError,
  selectPoll,
  selectPollStatus
} from '../features/poll/pollSlice';
import PollOptions from './PollOptions';
import PollResults from './PollResults';
import './Poll.css';

interface PollProps {
  pollId?: string; // Optional poll ID for specific polls
}

const Poll: React.FC<PollProps> = ({ pollId }) => {
  const dispatch = useAppDispatch();
  const poll = useAppSelector(selectPoll);
  const status = useAppSelector(selectPollStatus);
  
  const { id, question, options, error } = poll;
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  // Initialize poll data
  useEffect(() => {
    if (status === 'idle') {
      console.log('Initializing poll...', pollId ? `Poll ID: ${pollId}` : 'Default poll');
      dispatch(fetchPoll(pollId));
    }
  }, [dispatch, status, pollId]);

  // Reset retry count on successful load
  useEffect(() => {
    if (status === 'succeeded') {
      setRetryCount(0);
    }
  }, [status]);

  const handleRetry = () => {
    console.log(`Retrying poll fetch... Attempt ${retryCount + 1}/${maxRetries}`);
    dispatch(clearError());
    dispatch(fetchPoll(pollId));
    setRetryCount(prev => prev + 1);
  };

  const handleReset = () => {
    console.log('Resetting poll state...');
    dispatch(resetPoll());
    setRetryCount(0);
    // Will trigger useEffect to fetch again
  };

  // Loading state
  if (status === 'loading') {
    return (
      <div className="poll-container">
        <div className="poll-loading">
          <div className="loading-content">
            <div className="spinner large"></div>
            <h2>Loading Poll...</h2>
            <p>Please wait while we fetch the latest poll data.</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (status === 'failed') {
    return (
      <div className="poll-container">
        <div className="poll-error">
          <div className="error-content">
            <div className="error-icon">⚠️</div>
            <h2>Unable to Load Poll</h2>
            <div className="error-details">
              <p><strong>Error:</strong> {error || 'Something went wrong while loading the poll.'}</p>
              {retryCount > 0 && (
                <p><em>Attempt {retryCount} of {maxRetries}</em></p>
              )}
            </div>
            
            <div className="error-actions">
              {retryCount < maxRetries ? (
                <button 
                  onClick={handleRetry}
                  className="retry-button primary"
                  disabled={false}
                >
                  Try Again
                </button>
              ) : (
                <div className="max-retries-reached">
                  <p>Maximum retry attempts reached.</p>
                  <button 
                    onClick={handleReset}
                    className="retry-button secondary"
                  >
                    Reset & Start Over
                  </button>
                </div>
              )}
            </div>
            
            <div className="error-help">
              <details>
                <summary>Troubleshooting Tips</summary>
                <ul>
                  <li>Check your internet connection</li>
                  <li>Try refreshing the page</li>
                  <li>The server might be temporarily unavailable</li>
                  <li>Contact support if the problem persists</li>
                </ul>
              </details>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success state - render the poll
  if (status === 'succeeded' && question && options?.length > 0) {
    return (
      <div className="poll-container">
        <div className="poll-header">
          <h1 className="poll-question">{question}</h1>
          {id && (
            <div className="poll-metadata">
              <span className="poll-id">Poll ID: {id}</span>
            </div>
          )}
        </div>
        
        <div className="poll-content">
          <div className="poll-voting-section">
            <PollOptions options={options} />
          </div>
          
          <div className="poll-results-section">
            <PollResults options={options} />
          </div>
        </div>
        
        <div className="poll-footer">
          <div className="poll-actions">
            <button 
              onClick={() => dispatch(fetchPoll(pollId))}
              className="refresh-poll-button"
              title="Refresh poll data"
            >
              🔄 Refresh Poll
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback state (shouldn't normally reach here)
  return (
    <div className="poll-container">
      <div className="poll-empty">
        <div className="empty-content">
          <div className="empty-icon">📊</div>
          <h2>No Poll Data</h2>
          <p>No poll data is currently available.</p>
          <button 
            onClick={() => dispatch(fetchPoll(pollId))}
            className="retry-button primary"
          >
            Load Poll
          </button>
        </div>
      </div>
    </div>
  );
};

export default Poll;