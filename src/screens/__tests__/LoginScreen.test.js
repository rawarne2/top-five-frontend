import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import LoginScreen from '../LoginScreen';

// react-native-paper's `Text` resolves to undefined under the jest-expo
// transform, which crashes LoginScreen's error branches. Fall back to the
// RN Text for it while keeping the rest of paper intact.
jest.mock('react-native-paper', () => {
  const actual = jest.requireActual('react-native-paper');
  const { Text } = jest.requireActual('react-native');
  return { ...actual, Text };
});

// Mock the AuthContext
const mockSetIsLoggedIn = jest.fn();
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({
    isLoggedIn: false,
    setIsLoggedIn: mockSetIsLoggedIn,
  }),
}));

// Mock the useLogin hook
const mockLoginMutate = jest.fn();
jest.mock('../../hooks/mutations', () => ({
  useLogin: () => ({
    mutate: mockLoginMutate,
    mutateAsync: mockLoginMutate,
    isLoading: false,
  }),
}));

// Create a wrapper component with QueryClientProvider
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>{children}</NavigationContainer>
    </QueryClientProvider>
  );
};

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without errors', () => {
    render(<LoginScreen />, { wrapper: createWrapper() });
  });

  it('renders all required elements', () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    expect(screen.getByTestId('email-input')).toBeTruthy();
    expect(screen.getByTestId('password-input')).toBeTruthy();
    expect(screen.getByTestId('login-button')).toBeTruthy();
    expect(screen.getByTestId('signup-button')).toBeTruthy();
  });

  it('handles input changes correctly', () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    fireEvent.changeText(screen.getByTestId('email-input'), 'test@example.com');
    fireEvent.changeText(screen.getByTestId('password-input'), 'password123');

    expect(screen.getByTestId('email-input').props.value).toBe(
      'test@example.com'
    );
    expect(screen.getByTestId('password-input').props.value).toBe(
      'password123'
    );
  });

  it('submits the form with correct data', async () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    const emailInput = screen.getByTestId('email-input');
    const passwordInput = screen.getByTestId('password-input');
    const loginButton = screen.getByTestId('login-button');

    fireEvent.changeText(emailInput, 'test@example.com');
    fireEvent.changeText(passwordInput, 'password123');
    fireEvent.press(loginButton);

    await waitFor(() => {
      expect(mockLoginMutate).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });
  it('displays error message when email or password is not entered', async () => {
    render(<LoginScreen />, { wrapper: createWrapper() });

    fireEvent.changeText(screen.getByTestId('email-input'), '');
    fireEvent.changeText(screen.getByTestId('password-input'), '');

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    expect(screen.getByTestId('email-error')).toBeTruthy();
    expect(mockLoginMutate).not.toHaveBeenCalled();
  });
});
