// src/components/Poll.tsx
import React from 'react';
import { useAppSelector } from '../app/hooks';
import PollOptions from './PollOptions';
import PollResults from './PollResults';
import './Poll.css';

const Poll: React.FC = () => {
  const { question, options } = useAppSelector(state => state.poll);

  return (
    <div className="poll-container">
      <h1 className="poll-question">{question}</h1>
      <PollOptions options={options} />
      <PollResults options={options} />
    </div>
  );
};

export default Poll;