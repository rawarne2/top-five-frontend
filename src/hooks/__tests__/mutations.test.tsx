import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock the axios client so no real network / @env import happens.
jest.mock('../../api/apiClient', () => ({
  __esModule: true,
  default: { post: jest.fn(), get: jest.fn(), patch: jest.fn(), put: jest.fn() },
}));

// The global secureStoreManager mock omits the SSKey enum that tokenManager
// needs, so mock tokenManager directly to keep these tests storage-agnostic.
jest.mock('../../utils/tokenManager', () => ({
  saveTokenAndUserIdToSS: jest.fn().mockResolvedValue(undefined),
  deleteTokenAndUserIdFromSS: jest.fn().mockResolvedValue(undefined),
}));

import apiClient from '../../api/apiClient';
import {
  getApiError,
  useLogin,
  useSignup,
  useSwipe,
  useSendMessage,
  useVerifyEmail,
} from '../mutations';
import { saveTokenAndUserIdToSS } from '../../utils/tokenManager';

const mockedClient = apiClient as unknown as {
  post: jest.Mock;
};

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useSignup', () => {
  beforeEach(() => jest.clearAllMocks());

  it('posts credentials, persists tokens, and flips auth state', async () => {
    const setIsLoggedIn = jest.fn();
    const fakeUseAuth = () => ({ isLoggedIn: false, setIsLoggedIn }) as any;
    mockedClient.post.mockResolvedValueOnce({
      data: {
        user: { id: 42, email: 'a@b.com', first_name: 'A' },
        tokens: { access: 'acc', refresh: 'ref' },
      },
    });

    const { result } = renderHook(() => useSignup(fakeUseAuth), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({
      email: 'a@b.com',
      password: 'password123',
      first_name: 'A',
      birthdate: '1995-01-01',
    });

    expect(mockedClient.post).toHaveBeenCalledWith(
      'api/users/signup/',
      expect.objectContaining({ email: 'a@b.com' })
    );
    await waitFor(() => expect(setIsLoggedIn).toHaveBeenCalledWith(true));
  });
});

describe('email verification gate', () => {
  beforeEach(() => jest.clearAllMocks());

  it('signup without tokens asks for verification and does not log in', async () => {
    const setIsLoggedIn = jest.fn();
    const fakeUseAuth = () => ({ isLoggedIn: false, setIsLoggedIn }) as any;
    mockedClient.post.mockResolvedValueOnce({
      data: {
        user: { id: 42, email: 'a@b.com', first_name: 'A' },
        verification_required: true,
      },
    });

    const { result } = renderHook(() => useSignup(fakeUseAuth), {
      wrapper: createWrapper(),
    });
    const outcome = await result.current.mutateAsync({
      email: 'a@b.com',
      password: 'password123',
      first_name: 'A',
      birthdate: '1995-01-01',
    });

    expect(outcome.verificationRequired).toBe(true);
    expect(saveTokenAndUserIdToSS).not.toHaveBeenCalled();
    expect(setIsLoggedIn).not.toHaveBeenCalled();
  });

  it('login rejects with the backend error code and stays logged out', async () => {
    const setIsLoggedIn = jest.fn();
    const fakeUseAuth = () => ({ isLoggedIn: false, setIsLoggedIn }) as any;
    mockedClient.post.mockRejectedValueOnce({
      response: {
        status: 403,
        data: { error: 'Please verify', code: 'email_not_verified' },
      },
    });

    const { result } = renderHook(() => useLogin(fakeUseAuth), {
      wrapper: createWrapper(),
    });
    const error = await result.current
      .mutateAsync({ email: 'a@b.com', password: 'x' })
      .catch((e) => e);

    expect(getApiError(error).code).toBe('email_not_verified');
    expect(setIsLoggedIn).not.toHaveBeenCalled();
  });

  it('verifying the emailed token stores the session and logs in', async () => {
    const setIsLoggedIn = jest.fn();
    const fakeUseAuth = () => ({ isLoggedIn: false, setIsLoggedIn }) as any;
    mockedClient.post.mockResolvedValueOnce({
      data: {
        user: { id: 42, email: 'a@b.com', first_name: 'A' },
        tokens: { access: 'acc', refresh: 'ref' },
      },
    });

    const { result } = renderHook(() => useVerifyEmail(fakeUseAuth), {
      wrapper: createWrapper(),
    });
    await result.current.mutateAsync('signed-token');

    expect(mockedClient.post).toHaveBeenCalledWith('api/users/verify_email/', {
      token: 'signed-token',
    });
    expect(saveTokenAndUserIdToSS).toHaveBeenCalledWith('acc', 'ref', '42');
    await waitFor(() => expect(setIsLoggedIn).toHaveBeenCalledWith(true));
  });
});

describe('getApiError', () => {
  it('maps 429 to a friendly throttled message', () => {
    const error = getApiError({ response: { status: 429, data: {} } });
    expect(error.code).toBe('throttled');
    expect(error.message).toMatch(/too many attempts/i);
  });

  it('falls back when the response has no error text', () => {
    expect(getApiError({}, 'fallback').message).toBe('fallback');
  });
});

describe('useSwipe', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sends a like and reports a match', async () => {
    mockedClient.post.mockResolvedValueOnce({
      data: { matched: true, match: { id: 7, user: { id: 2, first_name: 'B' } } },
    });

    const { result } = renderHook(() => useSwipe(), { wrapper: createWrapper() });
    const res = await result.current.mutateAsync({ toUser: 2, action: 'like' });

    expect(mockedClient.post).toHaveBeenCalledWith('/api/users/swipe/', {
      to_user: 2,
      action: 'like',
    });
    expect(res.matched).toBe(true);
  });
});

describe('useSendMessage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('posts a message to the match thread', async () => {
    mockedClient.post.mockResolvedValueOnce({
      data: { id: 1, match: 7, sender: 42, text: 'hi', created_at: 'now', read: false },
    });

    const { result } = renderHook(() => useSendMessage(7), {
      wrapper: createWrapper(),
    });
    const msg = await result.current.mutateAsync('hi');

    expect(mockedClient.post).toHaveBeenCalledWith(
      '/api/users/matches/7/messages/',
      { text: 'hi' }
    );
    expect(msg.text).toBe('hi');
  });
});
