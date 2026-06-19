// ─── User ───
export interface User {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  currency: string;
  createdAt: string;
}

// ─── Transactions ───
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
  note?: string;
  createdAt: string;
}

// ─── Budget ───
export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  month: string; // YYYY-MM
  createdAt: string;
}

// ─── Savings Goal ───
export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon: string;
  color: string;
  contributions: SavingsContribution[];
  createdAt: string;
}

export interface SavingsContribution {
  id: string;
  amount: number;
  date: string;
  note?: string;
}

// ─── Categories ───
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

// ─── AI Insights ───
export interface AIInsight {
  id: string;
  type: 'saving_tip' | 'expense_analysis' | 'budget_suggestion' | 'monthly_insight' | 'investment_note';
  title: string;
  description: string;
  icon: string;
  color: string;
  createdAt: string;
}

// ─── Payment ───
export type PaymentMethod = 'stripe' | 'easypaisa' | 'jazzcash';

export interface PaymentRecord {
  id: string;
  method: PaymentMethod;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  date: string;
  reference?: string;
}

// ─── Settings ───
export interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  language: string;
  currency: string;
  privacyMode: boolean;
  biometricLock: boolean;
}

// ─── Navigation ───
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type DrawerParamList = {
  Dashboard: undefined;
  Income: undefined;
  Expenses: undefined;
  Budget: undefined;
  Savings: undefined;
  Analytics: undefined;
  AIInsights: undefined;
  Profile: undefined;
  Settings: undefined;
  Payment: undefined;
};

// ─── Form Types ───
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface TransactionFormData {
  type: TransactionType;
  amount: string;
  category: string;
  description: string;
  date: string;
  note?: string;
}

export interface BudgetFormData {
  category: string;
  limit: string;
  month: string;
}

export interface SavingsGoalFormData {
  name: string;
  targetAmount: string;
  deadline?: string;
  icon: string;
  color: string;
}

export interface ProfileFormData {
  fullName: string;
  email: string;
  currency: string;
}

// ─── Chart Data ───
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface MonthlyComparison {
  month: string;
  income: number;
  expense: number;
}
