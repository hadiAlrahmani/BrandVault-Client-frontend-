import api from './axios';
import type {
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  AuthResponse,
  UserInfo,
} from '@/types';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data),

  refreshToken: (data: RefreshTokenRequest) =>
    api.post<AuthResponse>('/auth/refresh-token', data),

  getMe: () =>
    api.get<UserInfo>('/auth/me'),

  logout: () =>
    api.post('/auth/logout'),
};
