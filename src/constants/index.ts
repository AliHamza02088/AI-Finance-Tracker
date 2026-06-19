import { Platform } from 'react-native';
import { Category } from '../types';

// ─── API URL ───
// Using 192.168.1.17 for physical devices (Android/iOS)
// For Android Emulator, use: 'http://10.0.2.2:8000/api/v1'
export const API_URL = 'http://192.168.1.17:8000/api/v1';

// ─── Storage Keys ───
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@finance_auth_token',
  REFRESH_TOKEN: '@finance_refresh_token',
  USER_DATA: '@finance_user_data',
  TRANSACTIONS: '@finance_transactions',
  BUDGETS: '@finance_budgets',
  SAVINGS_GOALS: '@finance_savings_goals',
  SETTINGS: '@finance_settings',
  ONBOARDED: '@finance_onboarded',
} as const;

// ─── Income Categories ───
export const INCOME_CATEGORIES: Category[] = [
  { id: '1', name: 'Salary', icon: 'briefcase-outline', color: '#10B981', type: 'income' },
  { id: '2', name: 'Freelance', icon: 'laptop', color: '#6C63FF', type: 'income' },
  { id: '3', name: 'Investment', icon: 'trending-up', color: '#3B82F6', type: 'income' },
  { id: '4', name: 'Business', icon: 'storefront-outline', color: '#F59E0B', type: 'income' },
  { id: '5', name: 'Rental', icon: 'home-outline', color: '#8B5CF6', type: 'income' },
  { id: '6', name: 'Gift', icon: 'gift-outline', color: '#EC4899', type: 'income' },
  { id: '7', name: 'Refund', icon: 'cash-refund', color: '#14B8A6', type: 'income' },
  { id: '8', name: 'Other', icon: 'dots-horizontal-circle-outline', color: '#6B7280', type: 'income' },
];

// ─── Expense Categories ───
export const EXPENSE_CATEGORIES: Category[] = [
  { id: '10', name: 'Food & Dining', icon: 'food', color: '#EF4444', type: 'expense' },
  { id: '11', name: 'Transportation', icon: 'car', color: '#F59E0B', type: 'expense' },
  { id: '12', name: 'Shopping', icon: 'shopping', color: '#EC4899', type: 'expense' },
  { id: '13', name: 'Entertainment', icon: 'movie-open-outline', color: '#8B5CF6', type: 'expense' },
  { id: '14', name: 'Bills & Utilities', icon: 'flash', color: '#3B82F6', type: 'expense' },
  { id: '15', name: 'Health', icon: 'heart-pulse', color: '#10B981', type: 'expense' },
  { id: '16', name: 'Education', icon: 'school', color: '#6C63FF', type: 'expense' },
  { id: '17', name: 'Housing', icon: 'home', color: '#14B8A6', type: 'expense' },
  { id: '18', name: 'Insurance', icon: 'shield-check-outline', color: '#6366F1', type: 'expense' },
  { id: '19', name: 'Personal Care', icon: 'face-man-shimmer', color: '#F472B6', type: 'expense' },
  { id: '20', name: 'Travel', icon: 'airplane', color: '#0EA5E9', type: 'expense' },
  { id: '21', name: 'Other', icon: 'dots-horizontal-circle-outline', color: '#6B7280', type: 'expense' },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

// ─── Currency Options ───
export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
] as const;

// ─── Language Options ───
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ur', name: 'اردو (Urdu)' },
  { code: 'ar', name: 'العربية (Arabic)' },
  { code: 'es', name: 'Español (Spanish)' },
  { code: 'fr', name: 'Français (French)' },
] as const;

// ─── Default Settings ───
export const DEFAULT_SETTINGS = {
  darkMode: false,
  notifications: true,
  language: 'en',
  currency: 'USD',
  privacyMode: false,
  biometricLock: false,
} as const;

// ─── Savings Goal Icons ───
export const SAVINGS_ICONS = [
  { icon: 'car', label: 'Car' },
  { icon: 'home', label: 'House' },
  { icon: 'airplane', label: 'Travel' },
  { icon: 'school', label: 'Education' },
  { icon: 'laptop', label: 'Tech' },
  { icon: 'heart', label: 'Health' },
  { icon: 'gift', label: 'Gift' },
  { icon: 'cash', label: 'Emergency' },
  { icon: 'diamond-stone', label: 'Luxury' },
  { icon: 'piggy-bank', label: 'General' },
] as const;

// ─── Savings Goal Colors ───
export const SAVINGS_COLORS = [
  '#6C63FF', '#10B981', '#F59E0B', '#EF4444',
  '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6',
  '#0EA5E9', '#F97316',
] as const;

// ─── Months ───
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const getCurrencySymbol = (currencyCode?: string): string => {
  if (!currencyCode) return '$';
  const match = CURRENCIES.find((c) => c.code === currencyCode);
  return match ? match.symbol : '$';
};
