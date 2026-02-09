import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { setTokens, setAuthCallbacks } from '@/api/axios';
import type { UserInfo, LoginRequest, RegisterRequest, AuthResponse } from '@/types';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const handleAuthSuccess = useCallback((response: AuthResponse) => {
    setTokens(response.accessToken, response.refreshToken);
    setUser(response.user);
  }, []);

  const handleAuthFailed = useCallback(() => {
    setTokens(null, null);
    setUser(null);
    navigate('/login');
  }, [navigate]);

  // Wire up axios interceptor callbacks
  useEffect(() => {
    setAuthCallbacks(handleAuthSuccess, handleAuthFailed);
  }, [handleAuthSuccess, handleAuthFailed]);

  // On mount — no persisted tokens (memory-only), so just stop loading
  useEffect(() => {
    setIsLoading(false);
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const response = await authApi.login(data);
    handleAuthSuccess(response.data);
  }, [handleAuthSuccess]);

  const register = useCallback(async (data: RegisterRequest) => {
    const response = await authApi.register(data);
    handleAuthSuccess(response.data);
  }, [handleAuthSuccess]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local state even if server call fails
    }
    setTokens(null, null);
    setUser(null);
    navigate('/login');
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
