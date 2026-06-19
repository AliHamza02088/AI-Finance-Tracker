import { User } from '../types';
import { storage } from './storage';
import { STORAGE_KEYS } from '../constants';
import { api } from './api';

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

const mapUserToFrontend = (backendUser: any): User => {
  return {
    id: String(backendUser.id),
    fullName: backendUser.full_name || '',
    email: backendUser.email || '',
    avatar: backendUser.avatar || '',
    currency: backendUser.currency || 'USD',
    createdAt: backendUser.created_at || '',
  };
};

class AuthService {
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/login/', { email, password });
      const { user, tokens } = response.data.data;

      // Save tokens and user data
      await storage.set(STORAGE_KEYS.AUTH_TOKEN, tokens.access);
      await storage.set(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh);
      
      const frontendUser = mapUserToFrontend(user);
      await storage.set(STORAGE_KEYS.USER_DATA, frontendUser);

      return {
        success: true,
        user: frontendUser,
        token: tokens.access,
      };
    } catch (error: any) {
      console.error('Login service error:', error.response?.data || error.message);
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.non_field_errors?.[0] ||
        error.response?.data?.error ||
        'Invalid email or password';
      return { success: false, error: errorMsg };
    }
  }

  async register(fullName: string, email: string, password: string): Promise<AuthResponse> {
    try {
      console.log('[Auth Service] Register attempt - URL:', `${api.defaults.baseURL}/auth/register/`);
      const response = await api.post('/auth/register/', {
        full_name: fullName,
        email,
        password,
        confirm_password: password,
      });
      console.log('[Auth Service] Register success:', response.data);
      const { user, tokens } = response.data.data;

      // Save tokens and user data
      await storage.set(STORAGE_KEYS.AUTH_TOKEN, tokens.access);
      await storage.set(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh);

      const frontendUser = mapUserToFrontend(user);
      await storage.set(STORAGE_KEYS.USER_DATA, frontendUser);

      return {
        success: true,
        user: frontendUser,
        token: tokens.access,
      };
    } catch (error: any) {
      console.error('Register service error:', error.response?.data || error.message);
      const data = error.response?.data;
      let errorMsg = 'Registration failed';
      if (data) {
        if (typeof data === 'string') {
          errorMsg = data;
        } else if (data.email) {
          errorMsg = Array.isArray(data.email) ? data.email[0] : data.email;
        } else if (data.password) {
          errorMsg = Array.isArray(data.password) ? data.password[0] : data.password;
        } else if (data.full_name) {
          errorMsg = Array.isArray(data.full_name) ? data.full_name[0] : data.full_name;
        } else if (data.confirm_password) {
          errorMsg = Array.isArray(data.confirm_password) ? data.confirm_password[0] : data.confirm_password;
        } else if (data.detail) {
          errorMsg = data.detail;
        }
      }
      return { success: false, error: errorMsg };
    }
  }

  async forgotPassword(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      await api.post('/auth/forgot-password/', { email });
      return { success: true };
    } catch (error: any) {
      console.error('Forgot password error:', error.response?.data || error.message);
      const errorMsg =
        error.response?.data?.email?.[0] ||
        error.response?.data?.detail ||
        'No account found with this email';
      return { success: false, error: errorMsg };
    }
  }

  async checkAuth(): Promise<{ isAuthenticated: boolean; user?: User }> {
    try {
      const token = await storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) return { isAuthenticated: false };

      // Load user profile from backend to verify token is valid and get fresh data
      const response = await api.get('/auth/profile/');
      const backendUser = response.data.data;
      const frontendUser = mapUserToFrontend(backendUser);

      await storage.set(STORAGE_KEYS.USER_DATA, frontendUser);
      return { isAuthenticated: true, user: frontendUser };
    } catch (error) {
      console.error('Check auth error:', error);
      // Try to clear tokens in case they are invalid to prevent loop
      await storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      await storage.remove(STORAGE_KEYS.USER_DATA);
      return { isAuthenticated: false };
    }
  }

  async logout(): Promise<void> {
    try {
      const refreshToken = await storage.get<string>(STORAGE_KEYS.REFRESH_TOKEN);
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      await storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      await storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
      await storage.remove(STORAGE_KEYS.USER_DATA);
    }
  }

  async updateProfile(updates: Partial<User>): Promise<User | null> {
    try {
      // Map frontend fields back to backend if needed
      const payload: any = {};
      if (updates.fullName !== undefined) payload.full_name = updates.fullName;
      if (updates.avatar !== undefined) payload.avatar = updates.avatar;
      if (updates.currency !== undefined) payload.currency = updates.currency;

      const response = await api.patch('/auth/profile/', payload);
      const backendUser = response.data.data;
      const frontendUser = mapUserToFrontend(backendUser);

      await storage.set(STORAGE_KEYS.USER_DATA, frontendUser);
      return frontendUser;
    } catch (error) {
      console.error('Update profile error:', error);
      return null;
    }
  }
}

export const authService = new AuthService();
