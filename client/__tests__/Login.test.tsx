import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LoginScreen from '../src/app/login';
import { apiRequest } from '../src/lib/api';
import { useAuth } from '../src/context/AuthContext';
import { router } from 'expo-router';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));

jest.mock('expo-router', () => ({
  router: {
    replace: jest.fn(),
  },
}));

jest.mock('../src/lib/api', () => ({
  apiRequest: jest.fn(),
}));

jest.mock('../src/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

describe('Login', () => {

  const mockLogin = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();

    jest.spyOn(console, 'log').mockImplementation(() => {});

    jest.mocked(useAuth).mockReturnValue({
      loggedIn: false,
      login: mockLogin,
      logout: jest.fn(),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('displays the login form', async () => {
    const { getByText, getByPlaceholderText } =
      await render(<LoginScreen />);

    expect(getByText('Welcome back!')).toBeTruthy();
    expect(getByPlaceholderText('Email')).toBeTruthy();
    expect(getByPlaceholderText('Password')).toBeTruthy();
    expect(getByText('Log In')).toBeTruthy();
  });

  test('successfully logs in with valid credentials', async () => {
    jest.mocked(apiRequest).mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    const { getByText, getByPlaceholderText } =
      await render(<LoginScreen />);

    await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    await fireEvent.changeText(getByPlaceholderText('Password'), 'password123');

    await fireEvent.press(getByText('Log In'));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
        }),
      });

      expect(mockLogin).toHaveBeenCalledWith(
        'access-token',
        'refresh-token'
      );
    });
  });

  test('handles invalid login credentials', async () => {
    const error = new Error('Invalid credentials');

    jest.mocked(apiRequest).mockRejectedValue(error);

    const { getByText, getByPlaceholderText } =
      await render(<LoginScreen />);

    await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    await fireEvent.changeText(getByPlaceholderText('Password'), 'wrongpassword');

    await fireEvent.press(getByText('Log In'));

    await waitFor(() => {
      expect(console.log).toHaveBeenCalledWith('LOGIN ERROR:', error);
    });

    expect(mockLogin).not.toHaveBeenCalled();
  });

  test('returns to the welcome screen', async () => {
    const { getByText } = await render(<LoginScreen />);

    await fireEvent.press(getByText('Back'));

    expect(router.replace).toHaveBeenCalledWith('/welcome');
  });

});
