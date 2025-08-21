// src/components/PollOptions.tsx
import React, { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { 
  submitPollVote, 
  optimisticVote, 
  revertOptimisticVote,
  resetVoteStatus,
  clearError,
  selectPoll,
  selectVoteStatus,
  selectHasVoted,
  selectUserVote
} from '../features/poll/pollSlice';
import { PollOption } from '../api';
import './Poll.css';

interface PollOptionsProps {
  options: PollOption[];
}

const PollOptions: React.FC<PollOptionsProps> = ({ options }) => {
  const dispatch = useAppDispatch();
  const poll = useAppSelector(selectPoll);
  const voteStatus = useAppSelector(selectVoteStatus);
  const hasVoted = useAppSelector(selectHasVoted);
  const userVoteOptionId = useAppSelector(selectUserVote);
  
  const { id: pollId, error } = poll;
  
  const handleVote = useCallback(async (optionId: string) => {
    if (hasVoted || voteStatus === 'loading' || !pollId) {
      console.log('Vote blocked:', { hasVoted, voteStatus, pollId });
      return;
    }
    
    console.log('Handling vote for option:', optionId);
    
    // Clear any previous errors
    if (error) {
      dispatch(clearError());
    }
    
    // Apply optimistic update for immediate feedback
    dispatch(optimisticVote(optionId));
    
    try {
      // Submit vote to server
      await dispatch(submitPollVote({ pollId, optionId })).unwrap();
      console.log('Vote submitted successfully');
    } catch (submitError) {
      console.error('Vote submission failed:', submitError);
      // Revert the optimistic update
      dispatch(revertOptimisticVote());
    }
  }, [dispatch, hasVoted, voteStatus, pollId, error]);

  const handleRetry = useCallback(() => {
    dispatch(resetVoteStatus());
    dispatch(clearError());
  }, [dispatch]);

  // Auto-clear success messages after 3 seconds
  useEffect(() => {
    if (voteStatus === 'succeeded') {
      const timer = setTimeout(() => {
        dispatch(resetVoteStatus());
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [voteStatus, dispatch]);

  const isVoting = voteStatus === 'loading';
  const voteFailed = voteStatus === 'failed';
  const voteSucceeded = voteStatus === 'succeeded';

  if (!options || options.length === 0) {
    return (
      <div className="poll-options">
        <div className="no-options-message">
          <p>No voting options available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="poll-options">
      <div className="options-list">
        {options.map((option) => {
          const isSelected = hasVoted && userVoteOptionId === option.id;
          const isDisabled = hasVoted || isVoting;
          const isCurrentlyVoting = isVoting && userVoteOptionId === option.id;
          
          return (
            <button
              key={option.id}
              className={`vote-button ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
              onClick={() => handleVote(option.id)}
              disabled={isDisabled}
              aria-label={`Vote for ${option.text}${isSelected ? ' (your vote)' : ''}`}
              aria-pressed={isSelected}
            >
              <span className="option-text">{option.text}</span>
              <div className="button-indicators">
                {isSelected && !isCurrentlyVoting && (
                  <span className="checkmark" aria-label="Your vote">✓</span>
                )}
                {isCurrentlyVoting && (
                  <span className="loading-spinner" aria-label="Submitting vote">⟳</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Vote Status Messages */}
      <div className="vote-status-messages">
        {voteFailed && error && (
          <div className="error-message" role="alert">
            <div className="message-content">
              <p>
                <strong>Vote Failed:</strong> {error}
              </p>
              <div className="message-actions">
                <button 
                  className="retry-button"
                  onClick={handleRetry}
                  aria-label="Reset and try voting again"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}
        
        {voteSucceeded && hasVoted && (
          <div className="success-message" role="status">
            <div className="message-content">
              <p>
                <strong>✓ Vote Recorded!</strong> Thank you for participating.
              </p>
            </div>
          </div>
        )}
        
        {isVoting && (
          <div className="voting-message" role="status">
            <div className="message-content">
              <p>
                <span className="loading-spinner">⟳</span>
                Submitting your vote...
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* Voting Instructions */}
      {!hasVoted && !isVoting && (
        <div className="voting-instructions">
          <p>Select an option above to cast your vote.</p>
        </div>
      )}
      
      {hasVoted && !isVoting && (
        <div className="voted-notice">
          <p>You have already voted in this poll.</p>
        </div>
      )}
    </div>
  );
};

export default React.memo(PollOptions);