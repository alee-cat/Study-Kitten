import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { setAuthFailureHandler } from '../src/lib/api';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('../src/lib/api', () => ({
  setAuthFailureHandler: jest.fn(),
}));

describe('AuthContext', () => {

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test('starts logged out when no tokens exist', async () => {
    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.loggedIn).toBe(false);
  });

  test('logs in and stores authentication tokens', async () => {
    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      await result.current.login('access-token', 'refresh-token');
    });

    expect(result.current.loggedIn).toBe(true);
    expect(await AsyncStorage.getItem('accessToken')).toBe('access-token');
    expect(await AsyncStorage.getItem('refreshToken')).toBe('refresh-token');
  });

  test('logs out and removes authentication tokens', async () => {
    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      await result.current.login('access-token', 'refresh-token');
    });

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.loggedIn).toBe(false);
    expect(await AsyncStorage.getItem('accessToken')).toBeNull();
    expect(await AsyncStorage.getItem('refreshToken')).toBeNull();
  });

  test('restores an existing session', async () => {
    await AsyncStorage.setItem('accessToken', 'access-token');
    await AsyncStorage.setItem('refreshToken', 'refresh-token');

    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(() => {
      expect(result.current.loggedIn).toBe(true);
    });
  });

  test('removes tokens from an incomplete session', async () => {
    await AsyncStorage.setItem('accessToken', 'access-token');

    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(async () => {
      expect(await AsyncStorage.getItem('accessToken')).toBeNull();
      expect(await AsyncStorage.getItem('refreshToken')).toBeNull();
      expect(result.current.loggedIn).toBe(false);
    });
  });

  test('logs out after an authentication failure', async () => {
    const { result } = await renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await act(async () => {
      await result.current.login('access-token', 'refresh-token');
    });

    const handler = jest.mocked(setAuthFailureHandler).mock.calls[0][0];

    await act(() => {
      handler();
    });

    expect(result.current.loggedIn).toBe(false);
  });

});
