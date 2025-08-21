// src/api.ts
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "https://alx-project-nexus-vcfl.onrender.com/api";

export interface PollData {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface VoteRequest {
  pollId: string;
  optionId: string;
}

export interface VoteResponse {
  success: boolean;
  message?: string;
  poll?: PollData;
}

export interface ApiErrorData {
  message: string;
  status?: number;
  code?: string;
}

// Custom error class
class ApiError extends Error {
  status?: number;
  code?: string;
  
  constructor({ message, status, code }: ApiErrorData) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// Generic API request handler
const apiRequest = async <T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    ...options,
  };

  try {
    console.log(`Making API request to: ${url}`);
    
    const response = await fetch(url, defaultOptions);
    
    // Handle different HTTP status codes
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        // If JSON parsing fails, use the default error message
      }
      
      throw new ApiError({
        message: errorMessage,
        status: response.status,
        code: response.status.toString()
      });
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new ApiError({
        message: 'Invalid response format - expected JSON',
        status: response.status
      });
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    return data;
  } catch (error) {
    console.error(`API Request failed for ${url}:`, error);
    
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError({
        message: 'Network error - please check your connection',
        status: 0,
        code: 'NETWORK_ERROR'
      });
    }
    
    throw new ApiError({
      message: error instanceof Error ? error.message : 'Unknown error occurred',
      status: 500,
      code: 'UNKNOWN_ERROR'
    });
  }
};

// Get all polls (if the API supports multiple polls)
export const getPolls = async (): Promise<PollData[]> => {
  return apiRequest<PollData[]>('/polls');
};

// Get a specific poll by ID
export const getPoll = async (pollId?: string): Promise<PollData> => {
  // If no pollId provided, get the first/default poll
  if (!pollId) {
    const polls = await getPolls();
    if (polls.length === 0) {
      throw new ApiError({
        message: 'No polls available',
        status: 404,
        code: 'NO_POLLS_FOUND'
      });
    }
    return polls[0];
  }
  
  return apiRequest<PollData>(`/polls/${pollId}`);
};

// Create a new poll (if the API supports poll creation)
export const createPoll = async (pollData: {
  question: string;
  options: string[];
}): Promise<PollData> => {
  return apiRequest<PollData>('/polls', {
    method: 'POST',
    body: JSON.stringify(pollData),
  });
};

// Submit a vote
export const submitVote = async (voteData: {
  pollId: string;
  optionId: string;
}): Promise<VoteResponse> => {
  return apiRequest<VoteResponse>('/votes', {
    method: 'POST',
    body: JSON.stringify(voteData),
  });
};

// Alternative vote endpoint structure (adapt based on your API)
export const submitVoteAlternative = async (
  pollId: string, 
  optionId: string
): Promise<VoteResponse> => {
  return apiRequest<VoteResponse>(`/polls/${pollId}/vote`, {
    method: 'POST',
    body: JSON.stringify({ optionId }),
  });
};

// Get poll results (if separate from poll data)
export const getPollResults = async (pollId: string): Promise<PollData> => {
  return apiRequest<PollData>(`/polls/${pollId}/results`);
};

// Health check endpoint
export const checkApiHealth = async (): Promise<{ status: string; timestamp: string }> => {
  return apiRequest<{ status: string; timestamp: string }>('/health');
};

// Utility function to transform API data to match our Redux state structure
export const transformPollData = (apiPoll: any): PollData => {
  return {
    id: apiPoll.id || apiPoll._id || '1',
    question: apiPoll.question || apiPoll.title || 'Poll Question',
    options: (apiPoll.options || []).map((option: any, index: number) => ({
      id: option.id || option._id || index.toString(),
      text: option.text || option.title || option.name || `Option ${index + 1}`,
      votes: option.votes || option.voteCount || 0,
    })),
    totalVotes: apiPoll.totalVotes,
    createdAt: apiPoll.createdAt,
    updatedAt: apiPoll.updatedAt,
  };
};

// Export the API error class for use in Redux
export { ApiError };

// Environment-based configuration
export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '10000'),
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  DEBUG: process.env.REACT_APP_DEBUG_API === 'true',
  ENABLE_HEALTH_CHECK: process.env.REACT_APP_ENABLE_API_HEALTH_CHECK !== 'false',
};