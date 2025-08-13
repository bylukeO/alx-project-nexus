import React from 'react';
import { useAppDispatch } from '../app/hooks';
import { vote } from '../features/poll/pollSlice'; // <-- use the correct action
import { postVote } from '../api';
import './Poll.css';

interface PollOptionsProps {
  options: { text: string; votes: number }[];
}

const PollOptions: React.FC<PollOptionsProps> = ({ options }) => {
  const dispatch = useAppDispatch();

  const handleVote = async (optionIndex: number) => {
    await postVote(optionIndex);
    dispatch(vote(optionIndex)); // <-- dispatch the correct action
  };

  return (
    <div className="poll-options">
      {options.map((option, index) => (
        <button
          key={index}
          className="vote-button"
          onClick={() => handleVote(index)}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
};

export default PollOptions;