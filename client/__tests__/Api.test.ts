import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  API_URL,
  apiRequest,
  setAuthFailureHandler,
} from '../src/lib/api';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('API Requests', () => {

  const mockFetch = jest.fn();
  const mockAuthFailure = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    mockFetch.mockReset();

    global.fetch = mockFetch;
    setAuthFailureHandler(mockAuthFailure);
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('makes a request without an authentication token', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    });

    const result = await apiRequest('/health');

    expect(mockFetch).toHaveBeenCalledWith(
      `${API_URL}/health`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    expect(result).toEqual({ success: true });
  });

  test('includes the stored access token in requests', async () => {
    await AsyncStorage.setItem('accessToken', 'access-token');

    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });

    await apiRequest('/courses');

    expect(mockFetch).toHaveBeenCalledWith(
      `${API_URL}/courses`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer access-token',
        },
      }
    );
  });

  test('refreshes an expired access token and retries the request', async () => {
    await AsyncStorage.setItem('accessToken', 'expired-token');
    await AsyncStorage.setItem('refreshToken', 'refresh-token');

    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          accessToken: 'new-access-token',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      });

    const result = await apiRequest('/courses');

    expect(mockFetch).toHaveBeenCalledTimes(3);

    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      `${API_URL}/auth/refresh`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: 'refresh-token',
        }),
      }
    );

    expect(mockFetch).toHaveBeenNthCalledWith(
      3,
      `${API_URL}/courses`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer new-access-token',
        },
      }
    );

    expect(await AsyncStorage.getItem('accessToken'))
      .toBe('new-access-token');

    expect(result).toEqual([]);
  });

  test('clears authentication tokens when refreshing fails', async () => {
    await AsyncStorage.setItem('accessToken', 'expired-token');
    await AsyncStorage.setItem('refreshToken', 'invalid-token');

    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized',
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
      });

    await expect(apiRequest('/courses'))
      .rejects.toThrow('Unauthorized');

    expect(await AsyncStorage.getItem('accessToken')).toBeNull();
    expect(await AsyncStorage.getItem('refreshToken')).toBeNull();
    expect(mockAuthFailure).toHaveBeenCalledTimes(1);
  });

  test('throws an error when a request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'Server error',
    });

    await expect(apiRequest('/courses'))
      .rejects.toThrow('Server error');
  });

  test('returns null for a successful request with no content', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 204,
    });

    const result = await apiRequest('/courses/123', {
      method: 'DELETE',
    });

    expect(result).toBeNull();
  });

});
