import { create } from 'zustand';
import { Transaction, Budget, SavingsGoal, SavingsContribution } from '../types';
import { api } from '../services/api';
import dayjs from 'dayjs';

interface FinanceState {
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  isLoading: boolean;

  // Computed
  totalIncome: () => number;
  totalExpenses: () => number;
  netBalance: () => number;
  savingsRate: () => number;
  monthlyIncome: (month?: string) => number;
  monthlyExpenses: (month?: string) => number;
  recentTransactions: (count?: number) => Transaction[];
  categoryBreakdown: (type: 'income' | 'expense') => { category: string; amount: number; color: string }[];

  // Transaction CRUD
  addTransaction: (data: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;

  // Budget CRUD
  addBudget: (data: Omit<Budget, 'id' | 'spent' | 'createdAt'>) => Promise<void>;
  updateBudget: (id: string, data: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;

  // Savings CRUD
  addSavingsGoal: (data: Omit<SavingsGoal, 'id' | 'currentAmount' | 'contributions' | 'createdAt'>) => Promise<void>;
  updateSavingsGoal: (id: string, data: Partial<SavingsGoal>) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  addContribution: (goalId: string, amount: number, note?: string) => Promise<void>;

  // Data Loading
  loadData: () => Promise<void>;
  clearData: () => Promise<void>;
}

// ─── Response Mappers ───
const mapTransactionToFrontend = (t: any): Transaction => ({
  id: String(t.id),
  type: t.type,
  amount: parseFloat(t.amount),
  category: t.category,
  description: t.description || '',
  date: t.date,
  note: t.note || '',
  createdAt: t.created_at || '',
});

const mapBudgetToFrontend = (b: any): Budget => ({
  id: String(b.id),
  category: b.category,
  limit: parseFloat(b.limit),
  spent: parseFloat(b.spent || 0),
  month: b.month,
  createdAt: b.created_at || '',
});

const mapContributionToFrontend = (c: any): SavingsContribution => ({
  id: String(c.id),
  amount: parseFloat(c.amount),
  date: c.date,
  note: c.note || '',
});

const mapGoalToFrontend = (g: any): SavingsGoal => ({
  id: String(g.id),
  name: g.name,
  targetAmount: parseFloat(g.target_amount),
  currentAmount: parseFloat(g.current_amount || 0),
  deadline: g.deadline || undefined,
  icon: g.icon,
  color: g.color,
  contributions: Array.isArray(g.contributions)
    ? g.contributions.map(mapContributionToFrontend)
    : [],
  createdAt: g.created_at || '',
});

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: [],
  budgets: [],
  savingsGoals: [],
  isLoading: false,

  // ─── Computed Values ───
  totalIncome: () => {
    return get().transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  totalExpenses: () => {
    return get().transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  netBalance: () => {
    return get().totalIncome() - get().totalExpenses();
  },

  savingsRate: () => {
    const income = get().totalIncome();
    if (income === 0) return 0;
    return ((income - get().totalExpenses()) / income) * 100;
  },

  monthlyIncome: (month?: string) => {
    const m = month || dayjs().format('YYYY-MM');
    return get().transactions
      .filter((t) => t.type === 'income' && t.date.startsWith(m))
      .reduce((sum, t) => sum + t.amount, 0);
  },

  monthlyExpenses: (month?: string) => {
    const m = month || dayjs().format('YYYY-MM');
    return get().transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(m))
      .reduce((sum, t) => sum + t.amount, 0);
  },

  recentTransactions: (count = 5) => {
    return [...get().transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, count);
  },

  categoryBreakdown: (type: 'income' | 'expense') => {
    const map: Record<string, number> = {};
    get().transactions
      .filter((t) => t.type === type)
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });

    const categoryColors: Record<string, string> = {
      'Salary': '#10B981', 'Freelance': '#6C63FF', 'Investment': '#3B82F6',
      'Business': '#F59E0B', 'Rental': '#8B5CF6', 'Gift': '#EC4899',
      'Food & Dining': '#EF4444', 'Transportation': '#F59E0B', 'Shopping': '#EC4899',
      'Entertainment': '#8B5CF6', 'Bills & Utilities': '#3B82F6', 'Health': '#10B981',
      'Education': '#6C63FF', 'Housing': '#14B8A6', 'Travel': '#0EA5E9',
    };

    return Object.entries(map)
      .map(([category, amount]) => ({
        category,
        amount,
        color: categoryColors[category] || '#6B7280',
      }))
      .sort((a, b) => b.amount - a.amount);
  },

  // ─── Transaction CRUD ───
  addTransaction: async (data) => {
    try {
      const response = await api.post('/transactions/', data);
      const newTx = mapTransactionToFrontend(response.data.data);
      
      const transactions = [...get().transactions, newTx];
      set({ transactions });
      
      // Reload to ensure computed spent in budgets is synced
      await get().loadData();
    } catch (error) {
      console.error('addTransaction error:', error);
      throw error;
    }
  },

  updateTransaction: async (id, data) => {
    try {
      const response = await api.patch(`/transactions/${id}/`, data);
      const updatedTx = mapTransactionToFrontend(response.data.data);

      const transactions = get().transactions.map((t) =>
        t.id === id ? updatedTx : t
      );
      set({ transactions });
      
      // Reload to ensure computed spent in budgets is synced
      await get().loadData();
    } catch (error) {
      console.error('updateTransaction error:', error);
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    try {
      await api.delete(`/transactions/${id}/`);
      const transactions = get().transactions.filter((t) => t.id !== id);
      set({ transactions });
      
      // Reload to ensure computed spent in budgets is synced
      await get().loadData();
    } catch (error) {
      console.error('deleteTransaction error:', error);
      throw error;
    }
  },

  // ─── Budget CRUD ───
  addBudget: async (data) => {
    try {
      const response = await api.post('/budgets/', data);
      const newBudget = mapBudgetToFrontend(response.data.data);
      const budgets = [...get().budgets, newBudget];
      set({ budgets });
    } catch (error) {
      console.error('addBudget error:', error);
      throw error;
    }
  },

  updateBudget: async (id, data) => {
    try {
      const response = await api.patch(`/budgets/${id}/`, data);
      const updatedBudget = mapBudgetToFrontend(response.data.data);
      const budgets = get().budgets.map((b) =>
        b.id === id ? updatedBudget : b
      );
      set({ budgets });
    } catch (error) {
      console.error('updateBudget error:', error);
      throw error;
    }
  },

  deleteBudget: async (id) => {
    try {
      await api.delete(`/budgets/${id}/`);
      const budgets = get().budgets.filter((b) => b.id !== id);
      set({ budgets });
    } catch (error) {
      console.error('deleteBudget error:', error);
      throw error;
    }
  },

  // ─── Savings CRUD ───
  addSavingsGoal: async (data) => {
    try {
      const payload = {
        name: data.name,
        target_amount: data.targetAmount,
        deadline: data.deadline || null,
        icon: data.icon,
        color: data.color,
      };
      const response = await api.post('/savings/', payload);
      const newGoal = mapGoalToFrontend(response.data.data);
      const goals = [...get().savingsGoals, newGoal];
      set({ savingsGoals: goals });
    } catch (error) {
      console.error('addSavingsGoal error:', error);
      throw error;
    }
  },

  updateSavingsGoal: async (id, data) => {
    try {
      const payload: any = {};
      if (data.name !== undefined) payload.name = data.name;
      if (data.targetAmount !== undefined) payload.target_amount = data.targetAmount;
      if (data.deadline !== undefined) payload.deadline = data.deadline || null;
      if (data.icon !== undefined) payload.icon = data.icon;
      if (data.color !== undefined) payload.color = data.color;

      const response = await api.patch(`/savings/${id}/`, payload);
      const updatedGoal = mapGoalToFrontend(response.data.data);
      const goals = get().savingsGoals.map((g) =>
        g.id === id ? updatedGoal : g
      );
      set({ savingsGoals: goals });
    } catch (error) {
      console.error('updateSavingsGoal error:', error);
      throw error;
    }
  },

  deleteSavingsGoal: async (id) => {
    try {
      await api.delete(`/savings/${id}/`);
      const goals = get().savingsGoals.filter((g) => g.id !== id);
      set({ savingsGoals: goals });
    } catch (error) {
      console.error('deleteSavingsGoal error:', error);
      throw error;
    }
  },

  addContribution: async (goalId, amount, note) => {
    try {
      await api.post(`/savings/${goalId}/contributions/`, { amount, note });
      
      // Retrieve updated savings goal from API to get the new list and computed current_amount
      const detailResponse = await api.get(`/savings/${goalId}/`);
      const updatedGoal = mapGoalToFrontend(detailResponse.data.data);

      const goals = get().savingsGoals.map((g) =>
        g.id === goalId ? updatedGoal : g
      );
      set({ savingsGoals: goals });
    } catch (error) {
      console.error('addContribution error:', error);
      throw error;
    }
  },

  // ─── Data Loading ───
  loadData: async () => {
    set({ isLoading: true });
    try {
      const [txResponse, budgetResponse, savingsResponse] = await Promise.all([
        api.get('/transactions/'),
        api.get('/budgets/'),
        api.get('/savings/'),
      ]);

      const txs = (txResponse.data.data || []).map(mapTransactionToFrontend);
      const bgts = (budgetResponse.data.data || []).map(mapBudgetToFrontend);
      const goals = (savingsResponse.data.data || []).map(mapGoalToFrontend);

      set({
        transactions: txs,
        budgets: bgts,
        savingsGoals: goals,
        isLoading: false,
      });
    } catch (error) {
      console.error('loadData error:', error);
      set({ isLoading: false });
    }
  },

  clearData: async () => {
    set({ transactions: [], budgets: [], savingsGoals: [] });
  },
}));
