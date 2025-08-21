import { 
  getPoll, 
  submitVote, 
  checkApiHealth, 
  transformPollData,
  ApiError,
  API_CONFIG 
} from '../api';

// Mock fetch for testing
global.fetch = jest.fn();

const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe('API Integration', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  describe('getPoll', () => {
    it('should fetch poll data successfully', async () => {
      const mockPollData = {
        id: '1',
        question: 'Test Question?',
        options: [
          { id: '1', text: 'Option 1', votes: 5 },
          { id: '2', text: 'Option 2', votes: 3 }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockPollData,
      } as Response);

      const result = await getPoll('1');

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_CONFIG.BASE_URL}/polls/1`,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          }),
        })
      );

      expect(result).toEqual(mockPollData);
    });

    it('should handle 404 error when poll not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ message: 'Poll not found' }),
      } as Response);

      await expect(getPoll('999')).rejects.toThrow(ApiError);
      await expect(getPoll('999')).rejects.toThrow('Poll not found');
    });

    it('should handle network error', async () => {
      mockFetch.mockRejectedValueOnce(new TypeError('Network error'));

      await expect(getPoll('1')).rejects.toThrow(ApiError);
      await expect(getPoll('1')).rejects.toThrow('Network error - please check your connection');
    });

    it('should handle malformed JSON response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html' }),
        json: async () => { throw new Error('Invalid JSON'); },
      } as unknown as Response);

      await expect(getPoll('1')).rejects.toThrow(ApiError);
      await expect(getPoll('1')).rejects.toThrow('Invalid response format - expected JSON');
    });

    it('should fetch default poll when no ID provided', async () => {
      const mockPolls = [
        {
          id: '1',
          question: 'Default Poll?',
          options: [
            { id: '1', text: 'Yes', votes: 10 },
            { id: '2', text: 'No', votes: 5 }
          ]
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockPolls,
      } as Response);

      const result = await getPoll();

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_CONFIG.BASE_URL}/polls`,
        expect.any(Object)
      );

      expect(result).toEqual(mockPolls[0]);
    });

    it('should handle empty polls array', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => [],
      } as Response);

      await expect(getPoll()).rejects.toThrow(ApiError);
      await expect(getPoll()).rejects.toThrow('No polls available');
    });
  });

  describe('submitVote', () => {
    it('should submit vote successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Vote recorded',
        poll: {
          id: '1',
          question: 'Test?',
          options: [
            { id: '1', text: 'Option 1', votes: 6 },
            { id: '2', text: 'Option 2', votes: 3 }
          ]
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockResponse,
      } as Response);

      const result = await submitVote({ pollId: '1', optionId: '1' });

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_CONFIG.BASE_URL}/votes`,
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ pollId: '1', optionId: '1' }),
        })
      );

      expect(result).toEqual(mockResponse);
    });

    it('should handle vote submission failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ message: 'Invalid vote data' }),
      } as Response);

      await expect(submitVote({ pollId: '1', optionId: 'invalid' }))
        .rejects.toThrow(ApiError);
      await expect(submitVote({ pollId: '1', optionId: 'invalid' }))
        .rejects.toThrow('Invalid vote data');
    });

    it('should retry with alternative endpoint on primary failure', async () => {
      // First call fails
      mockFetch.mockRejectedValueOnce(new Error('Primary endpoint failed'));
      
      // Second call (alternative endpoint) succeeds
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ success: true }),
      } as Response);

      const result = await submitVote({ pollId: '1', optionId: '1' });

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(mockFetch).toHaveBeenNthCalledWith(2,
        `${API_CONFIG.BASE_URL}/polls/1/vote`,
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ optionId: '1' }),
        })
      );

      expect(result).toEqual({ success: true });
    });
  });

  describe('checkApiHealth', () => {
    it('should check API health successfully', async () => {
      const mockHealthData = {
        status: 'healthy',
        timestamp: new Date().toISOString()
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockHealthData,
      } as Response);

      const result = await checkApiHealth();

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_CONFIG.BASE_URL}/health`,
        expect.any(Object)
      );

      expect(result).toEqual(mockHealthData);
    });

    it('should handle health check failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 503,
        statusText: 'Service Unavailable',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ message: 'Service down' }),
      } as Response);

      await expect(checkApiHealth()).rejects.toThrow(ApiError);
      await expect(checkApiHealth()).rejects.toThrow('Service down');
    });
  });

  describe('transformPollData', () => {
    it('should transform API poll data correctly', () => {
      const apiData = {
        _id: 'mongo-id-123',
        title: 'Poll Title',
        choices: [
          { _id: 'choice-1', name: 'Choice 1', voteCount: 10 },
          { _id: 'choice-2', name: 'Choice 2', voteCount: 5 }
        ],
        createdAt: '2024-01-01T00:00:00Z'
      };

      const result = transformPollData(apiData);

      expect(result).toEqual({
        id: 'mongo-id-123',
        question: 'Poll Title',
        options: [
          { id: 'choice-1', text: 'Choice 1', votes: 10 },
          { id: 'choice-2', text: 'Choice 2', votes: 5 }
        ],
        totalVotes: undefined,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: undefined,
      });
    });

    it('should handle missing data gracefully', () => {
      const apiData = {};

      const result = transformPollData(apiData);

      expect(result).toEqual({
        id: '1',
        question: 'Poll Question',
        options: [],
        totalVotes: undefined,
        createdAt: undefined,
        updatedAt: undefined,
      });
    });

    it('should handle various option formats', () => {
      const apiData = {
        id: '1',
        question: 'Test',
        options: [
          { text: 'Option 1', votes: 5 },
          { title: 'Option 2', voteCount: 3 },
          { name: 'Option 3' }, // No votes
          'Option 4' // String format
        ]
      };

      const result = transformPollData(apiData);

      expect(result.options).toEqual([
        { id: '0', text: 'Option 1', votes: 5 },
        { id: '1', text: 'Option 2', votes: 3 },
        { id: '2', text: 'Option 3', votes: 0 },
        { id: '3', text: 'Option 4', votes: 0 }
      ]);
    });
  });

  describe('ApiError', () => {
    it('should create ApiError with all properties', () => {
      const error = new ApiError({
        message: 'Test error',
        status: 400,
        code: 'BAD_REQUEST'
      });

      expect(error.name).toBe('ApiError');
      expect(error.message).toBe('Test error');
      expect(error.status).toBe(400);
      expect(error.code).toBe('BAD_REQUEST');
      expect(error instanceof Error).toBe(true);
    });

    it('should create ApiError with minimal properties', () => {
      const error = new ApiError({ message: 'Simple error' });

      expect(error.name).toBe('ApiError');
      expect(error.message).toBe('Simple error');
      expect(error.status).toBeUndefined();
      expect(error.code).toBeUndefined();
    });
  });

  describe('API Configuration', () => {
    it('should use environment variables for configuration', () => {
      expect(API_CONFIG.BASE_URL).toBeDefined();
      expect(API_CONFIG.TIMEOUT).toBeGreaterThan(0);
      expect(API_CONFIG.RETRY_ATTEMPTS).toBeGreaterThan(0);
      expect(API_CONFIG.RETRY_DELAY).toBeGreaterThan(0);
    });

    it('should have reasonable default values', () => {
      expect(API_CONFIG.TIMEOUT).toBeLessThanOrEqual(30000); // Max 30 seconds
      expect(API_CONFIG.RETRY_ATTEMPTS).toBeLessThanOrEqual(5); // Max 5 retries
      expect(API_CONFIG.RETRY_DELAY).toBeGreaterThanOrEqual(500); // Min 500ms delay
    });
  });
});