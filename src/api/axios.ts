import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { AuthResponse, RefreshTokenRequest, ApiErrorResponse } from '@/types';

const api = axios.create({
  baseURL: 'http://localhost:5248/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Token storage (localStorage for session persistence) ---
let accessToken: string | null = localStorage.getItem('bv_access_token');
let refreshToken: string | null = localStorage.getItem('bv_refresh_token');

// Callbacks so AuthContext can react to interceptor-driven token changes
let onTokenRefreshed: ((response: AuthResponse) => void) | null = null;
let onAuthFailed: (() => void) | null = null;

export function setTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
  if (access) {
    localStorage.setItem('bv_access_token', access);
  } else {
    localStorage.removeItem('bv_access_token');
  }
  if (refresh) {
    localStorage.setItem('bv_refresh_token', refresh);
  } else {
    localStorage.removeItem('bv_refresh_token');
  }
}

export function getAccessToken() {
  return accessToken;
}

export function setAuthCallbacks(
  onRefreshed: (response: AuthResponse) => void,
  onFailed: () => void
) {
  onTokenRefreshed = onRefreshed;
  onAuthFailed = onFailed;
}

// --- Request interceptor: attach Bearer token ---
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// --- Response interceptor: auto-refresh on 401 ---
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  config: InternalAxiosRequestConfig;
}> = [];

function processQueue(error: AxiosError | null) {
  failedQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error);
    } else {
      resolve(api(config));
    }
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      refreshToken
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: originalRequest });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use raw axios (not our instance) to avoid interceptor loops
        const { data } = await axios.post<AuthResponse>(
          'http://localhost:5248/api/auth/refresh-token',
          { refreshToken } as RefreshTokenRequest
        );

        setTokens(data.accessToken, data.refreshToken);
        onTokenRefreshed?.(data);
        processQueue(null);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError);
        setTokens(null, null);
        onAuthFailed?.();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
