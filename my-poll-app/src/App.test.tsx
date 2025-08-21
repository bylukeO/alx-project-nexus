// src/App.test.tsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import pollReducer from './features/poll/pollSlice';
import App from './App';

// Mock the API
jest.mock('./api', () => ({
  getPoll: jest.fn(() => 
    Promise.resolve({
      question: "Test question?",
      options: [
        { text: "Option 1", votes: 5 },
        { text: "Option 2", votes: 3 }
      ]
    })
  ),
  postVote: jest.fn(() => Promise.resolve({ success: true }))
}));

const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      poll: pollReducer,
    },
    preloadedState: initialState
  });
};

describe('App Component', () => {
  it('renders loading state initially', () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(screen.getByText(/loading poll data/i)).toBeInTheDocument();
  });

  it('renders poll after loading', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/test question/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('shows error state when poll fails to load', async () => {
    // Mock a failed API call
    const { getPoll } = require('./api');
    getPoll.mockRejectedValueOnce(new Error('Network error'));

    const store = createTestStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/unable to load poll/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/try again/i)).toBeInTheDocument();
  });

  it('renders app header and footer', () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(screen.getByText(/online poll system/i)).toBeInTheDocument();
    expect(screen.getByText(/share your opinion/i)).toBeInTheDocument();
    expect(screen.getByText(/built with react/i)).toBeInTheDocument();
  });
});