// src/features/poll/pollSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  getPoll, 
  submitVote, 
  submitVoteAlternative,
  transformPollData,
  PollData, 
  PollOption,
  ApiError 
} from '../../api';

export interface PollState {
  id: string;
  question: string;
  options: PollOption[];
  status: 'idle' | 'loading' | 'failed' | 'succeeded';
  voteStatus: 'idle' | 'loading' | 'failed' | 'succeeded';
  error?: string;
  totalVotes: number;
  hasVoted: boolean;
  userVoteOptionId?: string;
  lastUpdated?: string;
}

const initialState: PollState = {
  id: '',
  question: '',
  options: [],
  status: 'idle',
  voteStatus: 'idle',
  error: undefined,
  totalVotes: 0,
  hasVoted: false,
  userVoteOptionId: undefined,
  lastUpdated: undefined,
};

// Async thunk for fetching poll data
export const fetchPoll = createAsyncThunk<
  PollData,
  string | undefined,
  { rejectValue: string }
>(
  'poll/fetchPoll',
  async (pollId, { rejectWithValue }) => {
    try {
      console.log('Fetching poll data...', pollId ? `Poll ID: ${pollId}` : 'Default poll');
      const rawData = await getPoll(pollId);
      const transformedData = transformPollData(rawData);
      console.log('Poll data fetched successfully:', transformedData);
      return transformedData;
    } catch (error) {
      console.error('Failed to fetch poll:', error);
      const errorMessage = error instanceof ApiError 
        ? error.message 
        : 'Failed to fetch poll data';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for submitting votes
export const submitPollVote = createAsyncThunk<
  PollData,
  { pollId: string; optionId: string },
  { rejectValue: string }
>(
  'poll/submitVote',
  async ({ pollId, optionId }, { rejectWithValue }) => {
    try {
      console.log('Submitting vote...', { pollId, optionId });
      
      // Try the primary vote endpoint first
      let response;
      try {
        response = await submitVote({ pollId, optionId });
      } catch (primaryError) {
        console.log('Primary vote endpoint failed, trying alternative...');
        // Try alternative endpoint structure
        response = await submitVoteAlternative(pollId, optionId);
      }
      
      console.log('Vote submitted successfully:', response);
      
      // If the response includes updated poll data, use it
      if (response.poll) {
        return transformPollData(response.poll);
      }
      
      // Otherwise, fetch the updated poll data
      const updatedPoll = await getPoll(pollId);
      return transformPollData(updatedPoll);
      
    } catch (error) {
      console.error('Failed to submit vote:', error);
      const errorMessage = error instanceof ApiError 
        ? error.message 
        : 'Failed to submit vote';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for refreshing poll data
export const refreshPoll = createAsyncThunk<
  PollData,
  string,
  { rejectValue: string }
>(
  'poll/refreshPoll',
  async (pollId, { rejectWithValue }) => {
    try {
      console.log('Refreshing poll data...', pollId);
      const rawData = await getPoll(pollId);
      const transformedData = transformPollData(rawData);
      console.log('Poll data refreshed successfully:', transformedData);
      return transformedData;
    } catch (error) {
      console.error('Failed to refresh poll:', error);
      const errorMessage = error instanceof ApiError 
        ? error.message 
        : 'Failed to refresh poll data';
      return rejectWithValue(errorMessage);
    }
  }
);

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    // Reset vote status
    resetVoteStatus: (state) => {
      state.voteStatus = 'idle';
      state.error = undefined;
    },
    
    // Clear all errors
    clearError: (state) => {
      state.error = undefined;
    },
    
    // Reset poll state
    resetPoll: (state) => {
      return { ...initialState };
    },
    
    // Optimistic vote update (for better UX)
    optimisticVote: (state, action: PayloadAction<string>) => {
      const optionId = action.payload;
      const option = state.options.find(opt => opt.id === optionId);
      
      if (option && !state.hasVoted) {
        option.votes += 1;
        state.totalVotes += 1;
        state.hasVoted = true;
        state.userVoteOptionId = optionId;
        state.lastUpdated = new Date().toISOString();
      }
    },
    
    // Revert optimistic vote (if API call fails)
    revertOptimisticVote: (state) => {
      if (state.hasVoted && state.userVoteOptionId) {
        const option = state.options.find(opt => opt.id === state.userVoteOptionId);
        if (option && option.votes > 0) {
          option.votes -= 1;
          state.totalVotes = Math.max(0, state.totalVotes - 1);
        }
        state.hasVoted = false;
        state.userVoteOptionId = undefined;
      }
    },
    
    // Update vote count from server
    updateVoteCounts: (state, action: PayloadAction<PollOption[]>) => {
      state.options = action.payload;
      state.totalVotes = action.payload.reduce((sum, option) => sum + option.votes, 0);
      state.lastUpdated = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle fetchPoll
      .addCase(fetchPoll.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(fetchPoll.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.id = action.payload.id;
        state.question = action.payload.question;
        state.options = action.payload.options;
        state.totalVotes = action.payload.options.reduce((sum, option) => sum + option.votes, 0);
        state.error = undefined;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchPoll.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch poll';
      })
      
      // Handle submitPollVote
      .addCase(submitPollVote.pending, (state) => {
        state.voteStatus = 'loading';
        state.error = undefined;
      })
      .addCase(submitPollVote.fulfilled, (state, action) => {
        state.voteStatus = 'succeeded';
        // Update with fresh data from server
        state.options = action.payload.options;
        state.totalVotes = action.payload.options.reduce((sum, option) => sum + option.votes, 0);
        state.hasVoted = true;
        state.lastUpdated = new Date().toISOString();
        state.error = undefined;
      })
      .addCase(submitPollVote.rejected, (state, action) => {
        state.voteStatus = 'failed';
        state.error = action.payload || 'Failed to submit vote';
        // Note: optimistic update revert is handled in the component
      })
      
      // Handle refreshPoll
      .addCase(refreshPoll.fulfilled, (state, action) => {
        // Only update if we're not currently voting
        if (state.voteStatus !== 'loading') {
          state.options = action.payload.options;
          state.totalVotes = action.payload.options.reduce((sum, option) => sum + option.votes, 0);
          state.lastUpdated = new Date().toISOString();
        }
      })
      .addCase(refreshPoll.rejected, (state, action) => {
        // Don't update error state for refresh failures (silent refresh)
        console.warn('Poll refresh failed:', action.payload);
      });
  },
});

export const { 
  resetVoteStatus, 
  clearError, 
  resetPoll, 
  optimisticVote, 
  revertOptimisticVote,
  updateVoteCounts 
} = pollSlice.actions;

export default pollSlice.reducer;

// Selectors
export const selectPoll = (state: { poll: PollState }) => state.poll;
export const selectPollOptions = (state: { poll: PollState }) => state.poll.options;
export const selectPollStatus = (state: { poll: PollState }) => state.poll.status;
export const selectVoteStatus = (state: { poll: PollState }) => state.poll.voteStatus;
export const selectHasVoted = (state: { poll: PollState }) => state.poll.hasVoted;
export const selectUserVote = (state: { poll: PollState }) => state.poll.userVoteOptionId;