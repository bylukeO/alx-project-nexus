import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getPoll } from '../../api';

interface PollOption {
  text: string;
  votes: number;
}

interface PollState {
  question: string;
  options: PollOption[];
  status: 'idle' | 'loading' | 'failed' | 'succeeded';
  error?: string;
}

const initialState: PollState = {
  question: '',
  options: [],
  status: 'idle',
  error: undefined,
};

export const fetchPoll = createAsyncThunk(
  'poll/fetchPoll',
  async () => {
    const data = await getPoll();
    // Adjust this mapping based on your API response structure
    return {
      question: data.question || "What's your favorite frontend framework?",
      options: data.options || [
        { text: 'React', votes: 0 },
        { text: 'Vue', votes: 0 },
        { text: 'Angular', votes: 0 },
      ],
    };
  }
);

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    vote(state, action: PayloadAction<number>) {
      state.options[action.payload].votes += 1;
    },
    setPoll(state, action: PayloadAction<{ question: string; options: string[] }>) {
      state.question = action.payload.question;
      state.options = action.payload.options.map(text => ({ text, votes: 0 }));
    },
    setStatus(state, action: PayloadAction<'idle' | 'loading' | 'failed' | 'succeeded'>) {
      state.status = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchPoll.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(fetchPoll.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.question = action.payload.question;
        state.options = action.payload.options;
      })
      .addCase(fetchPoll.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { vote, setPoll, setStatus } = pollSlice.actions;
export default pollSlice.reducer;
