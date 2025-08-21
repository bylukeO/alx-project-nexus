// src/components/PollResults.tsx
import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import { 
  refreshPoll,
  selectPoll,
  selectHasVoted,
  selectUserVote
} from '../features/poll/pollSlice';
import { PollOption } from '../api';
import './Poll.css';

interface PollResultsProps {
  options: PollOption[];
}

const PollResults: React.FC<PollResultsProps> = ({ options }) => {
  const dispatch = useAppDispatch();
  const poll = useAppSelector(selectPoll);
  const hasVoted = useAppSelector(selectHasVoted);
  const userVoteOptionId = useAppSelector(selectUserVote);
  
  const { id: pollId, totalVotes, lastUpdated } = poll;
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Auto-refresh poll results every 30 seconds
  useEffect(() => {
    if (!autoRefresh || !pollId) return;

    const interval = setInterval(() => {
      console.log('Auto-refreshing poll results...');
      dispatch(refreshPoll(pollId));
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [dispatch, pollId, autoRefresh]);

  // Manual refresh function
  const handleManualRefresh = () => {
    if (pollId) {
      console.log('Manual refresh triggered');
      dispatch(refreshPoll(pollId));
    }
  };

  // Toggle auto-refresh
  const toggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
  };

  if (!options || options.length === 0) {
    return (
      <div className="poll-results">
        <h2>Results</h2>
        <div className="no-results-message">
          <p>No results to display yet.</p>
        </div>
      </div>
    );
  }

  // Sort options by vote count (highest first) for better visualization
  const sortedOptions = [...options].sort((a, b) => b.votes - a.votes);
  const maxVotes = Math.max(...options.map(opt => opt.votes), 1);

  return (
    <div className="poll-results">
      <div className="results-header">
        <h2>Live Results</h2>
        <div className="results-controls">
          <button
            className="refresh-button"
            onClick={handleManualRefresh}
            title="Refresh results"
            aria-label="Manually refresh poll results"
          >
            🔄
          </button>
          <button
            className={`auto-refresh-toggle ${autoRefresh ? 'active' : ''}`}
            onClick={toggleAutoRefresh}
            title={`Auto-refresh is ${autoRefresh ? 'on' : 'off'}`}
            aria-label={`Toggle auto-refresh: currently ${autoRefresh ? 'enabled' : 'disabled'}`}
          >
            {autoRefresh ? '🔄' : '⏸️'}
          </button>
        </div>
      </div>

      <div className="results-summary">
        <div className="total-votes-display">
          <span className="votes-number">{totalVotes}</span>
          <span className="votes-label">total vote{totalVotes !== 1 ? 's' : ''}</span>
        </div>
        {lastUpdated && (
          <div className="last-updated">
            Last updated: {new Date(lastUpdated).toLocaleTimeString()}
          </div>
        )}
      </div>

      <div className="results-list">
        {sortedOptions.map((option, index) => {
          const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
          const isUserVote = hasVoted && userVoteOptionId === option.id;
          const isWinning = index === 0 && option.votes > 0 && totalVotes > 1;
          const barWidth = totalVotes > 0 ? (option.votes / maxVotes) * 100 : 0;
          
          return (
            <div 
              key={option.id} 
              className={`results-bar-container ${isUserVote ? 'user-voted' : ''} ${isWinning ? 'winning' : ''}`}
              role="group"
              aria-label={`${option.text}: ${option.votes} votes, ${percentage.toFixed(1)}%${isUserVote ? ' - your vote' : ''}${isWinning ? ' - leading' : ''}`}
            >
              <div className="result-info">
                <div className="option-details">
                  <span className="bar-label">
                    {option.text}
                    {isWinning && totalVotes > 1 && (
                      <span className="winning-indicator" title="Leading option">👑</span>
                    )}
                    {isUserVote && (
                      <span className="user-vote-indicator" title="Your vote">✓</span>
                    )}
                  </span>
                  <span className="vote-percentage">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
                
                <div className="bar-wrapper" aria-hidden="true">
                  <div
                    className={`bar ${isUserVote ? 'user-voted' : ''} ${isWinning ? 'winning' : ''}`}
                    style={{ width: `${barWidth}%` }}
                    title={`${percentage.toFixed(1)}% (${option.votes} votes)`}
                  />
                  {/* Subtle animation effect */}
                  <div className="bar-shine" style={{ width: `${barWidth}%` }} />
                </div>
                
                <span className="vote-count">
                  {option.votes} vote{option.votes !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Results Footer */}
      <div className="results-footer">
        {hasVoted && (
          <div className="participation-message">
            <p>✨ Thanks for participating! Results update automatically.</p>
          </div>
        )}
        
        {!hasVoted && totalVotes > 0 && (
          <div className="encourage-voting">
            <p>Join the conversation! Cast your vote above to see live updates.</p>
          </div>
        )}
        
        {totalVotes === 0 && (
          <div className="no-votes-message">
            <p>Be the first to vote! 🗳️</p>
          </div>
        )}
        
        <div className="refresh-info">
          <p>
            {autoRefresh ? (
              <>🔄 Auto-refreshing every 30 seconds</>
            ) : (
              <>⏸️ Auto-refresh paused</>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default React.memo(PollResults);