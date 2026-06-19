import { create } from 'zustand';
import { AppSettings } from '../types';
import { api } from '../services/api';
import { DEFAULT_SETTINGS } from '../constants';

interface SettingsState extends AppSettings {
  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,

  loadSettings: async () => {
    try {
      const response = await api.get('/settings/');
      if (response.data?.data) {
        set(response.data.data);
      }
    } catch (error) {
      console.error('loadSettings error:', error);
    }
  },

  updateSetting: async (key, value) => {
    // Optimistic update
    set({ [key]: value } as any);
    try {
      await api.patch('/settings/', { [key]: value });
    } catch (error) {
      console.error('updateSetting API error:', error);
      // Fallback: reload settings on error
      const response = await api.get('/settings/');
      if (response.data?.data) {
        set(response.data.data);
      }
    }
  },

  resetSettings: async () => {
    try {
      const response = await api.put('/settings/', DEFAULT_SETTINGS);
      if (response.data?.data) {
        set(response.data.data);
      }
    } catch (error) {
      console.error('resetSettings error:', error);
      set(DEFAULT_SETTINGS);
    }
  },
}));
