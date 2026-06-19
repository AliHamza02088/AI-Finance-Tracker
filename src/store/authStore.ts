import { create } from 'zustand';
import { User } from '../types';
import { authService } from '../services/auth';
import { setUnauthorizedCallback } from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<boolean>;
  register: (fullName: string, email: string, password: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Register unauthorized callback to reset auth state on JWT refresh failure
  setUnauthorizedCallback(() => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: 'Session expired. Please log in again.',
    });
  });

  return {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    const result = await authService.login(email, password);
    if (result.success && result.user && result.token) {
      set({
        user: result.user,
        token: result.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    }
    set({ isLoading: false, error: result.error || 'Login failed' });
    return false;
  },

  register: async (fullName: string, email: string, password: string) => {
    set({ isLoading: true, error: null });
    const result = await authService.register(fullName, email, password);
    if (result.success && result.user && result.token) {
      set({
        user: result.user,
        token: result.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    }
    set({ isLoading: false, error: result.error || 'Registration failed' });
    return false;
  },

  forgotPassword: async (email: string) => {
    set({ isLoading: true, error: null });
    const result = await authService.forgotPassword(email);
    set({ isLoading: false, error: result.error || null });
    return result.success;
  },

  checkAuth: async () => {
    console.log('[authStore] checkAuth action starting...');
    set({ isLoading: true });
    try {
      const result = await authService.checkAuth();
      console.log('[authStore] checkAuth service result:', result);
      set({
        isAuthenticated: result.isAuthenticated,
        user: result.user || null,
        isLoading: false,
      });
      console.log('[authStore] checkAuth action finished loading=false');
    } catch (err) {
      console.error('[authStore] checkAuth action failed:', err);
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await authService.logout();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  updateProfile: async (updates: Partial<User>) => {
    const updatedUser = await authService.updateProfile(updates);
    if (updatedUser) {
      set({ user: updatedUser });
    }
  },

  clearError: () => set({ error: null }),
  };
});
