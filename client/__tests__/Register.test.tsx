import { render, fireEvent, waitFor } from '@testing-library/react-native';
import RegisterScreen from '../src/app/register';
import { apiRequest } from '../src/lib/api';
import { useAuth } from '../src/context/AuthContext';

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

describe('Registration', () => {

  const mockLogin = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();

    jest.mocked(useAuth).mockReturnValue({
      loggedIn: false,
      login: mockLogin,
      logout: jest.fn(),
    });
  });

  test('requires all registration fields', async () => {
    const { getByText } = await render(<RegisterScreen />);

    await fireEvent.press(getByText('Create Account'));

    expect(getByText('Please complete all fields.')).toBeTruthy();
    expect(apiRequest).not.toHaveBeenCalled();
  });

  test('requires a password of at least eight characters', async () => {
    const { getByText, getByPlaceholderText } =
      await render(<RegisterScreen />);

    await fireEvent.changeText(getByPlaceholderText('Display Name'), 'Test User');
    await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    await fireEvent.changeText(getByPlaceholderText('Password'), 'short');
    await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'short');

    await fireEvent.press(getByText('Create Account'));

    expect(getByText('Password must be at least 8 characters.')).toBeTruthy();
    expect(apiRequest).not.toHaveBeenCalled();
  });

  test('requires matching passwords', async () => {
    const { getByText, getByPlaceholderText } =
      await render(<RegisterScreen />);

    await fireEvent.changeText(getByPlaceholderText('Display Name'), 'Test User');
    await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    await fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
    await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'different123');

    await fireEvent.press(getByText('Create Account'));

    expect(getByText('Passwords do not match.')).toBeTruthy();
    expect(apiRequest).not.toHaveBeenCalled();
  });

  test('registers a user and logs them in', async () => {
    jest.mocked(apiRequest).mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    const { getByText, getByPlaceholderText } =
      await render(<RegisterScreen />);

    await fireEvent.changeText(getByPlaceholderText('Display Name'), 'Test User');
    await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    await fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
    await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'password123');

    await fireEvent.press(getByText('Create Account'));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          displayName: 'Test User',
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

  test('displays registration errors', async () => {
    jest.mocked(apiRequest).mockRejectedValue(
      new Error('Email already exists.')
    );

    const { getByText, getByPlaceholderText } =
      await render(<RegisterScreen />);

    await fireEvent.changeText(getByPlaceholderText('Display Name'), 'Test User');
    await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
    await fireEvent.changeText(getByPlaceholderText('Password'), 'password123');
    await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'password123');

    await fireEvent.press(getByText('Create Account'));

    await waitFor(() => {
      expect(getByText('Email already exists.')).toBeTruthy();
    });

    expect(mockLogin).not.toHaveBeenCalled();
  });

});
