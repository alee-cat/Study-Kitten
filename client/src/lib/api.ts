import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api';

let authFailureHandler: (() => void) | null = null;

export function setAuthFailureHandler(handler: () => void) {
  authFailureHandler = handler;
}

async function refreshAccessToken() {
  const refreshToken = await AsyncStorage.getItem('refreshToken');

  if (!refreshToken) {
    return null;
  }

  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refreshToken }),
  });

if (!response.ok) {
  await AsyncStorage.removeItem('accessToken');
  await AsyncStorage.removeItem('refreshToken');
  authFailureHandler?.();
  return null;
}

  const data = await response.json();

  await AsyncStorage.setItem('accessToken', data.accessToken);

  return data.accessToken;
}

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  let accessToken = await AsyncStorage.getItem('accessToken');

  let response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : {}),
      ...(options.headers || {}),
    },
  });

  if (response.status === 401) {
    accessToken = await refreshAccessToken();

    if (accessToken) {
      response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          ...(options.headers || {}),
        },
      });
    }
  }

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Request failed');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}