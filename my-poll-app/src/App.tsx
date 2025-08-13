// src/App.tsx
import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { fetchPoll } from './features/poll/pollSlice'; // <-- import the thunk
import Poll from './components/Poll';
import './index.css';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const pollStatus = useAppSelector(state => state.poll.status);
  const error = useAppSelector(state => state.poll.error);

  useEffect(() => {
    if (pollStatus === 'idle') {
      dispatch(fetchPoll());
    }
  }, [pollStatus, dispatch]);

  if (pollStatus === 'loading') {
    return <div className="loading-state">Loading...</div>;
  }

  if (pollStatus === 'failed') {
    return <div className="error-state">Error: {error}</div>;
  }

  return (
    <div className="app-container">
      <Poll />
    </div>
  );
};

export default App;