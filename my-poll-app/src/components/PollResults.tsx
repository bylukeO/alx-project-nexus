// src/components/PollResults.tsx
import React from 'react';
import './Poll.css';

interface PollResultsProps {
  options: { text: string; votes: number }[];
}

const PollResults: React.FC<PollResultsProps> = ({ options }) => {
  const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <div className="poll-results">
      <h2>Results</h2>
      {options.map((option, index) => {
        const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
        return (
          <div key={index} className="results-bar-container">
            <span className="bar-label">{option.text}</span>
            <div className="bar-wrapper">
              <div
                className="bar"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
            <span className="vote-count">{option.votes} ({percentage.toFixed(1)}%)</span>
          </div>
        );
      })}
    </div>
  );
};

export default PollResults;