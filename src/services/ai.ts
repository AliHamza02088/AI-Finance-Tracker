import { AIInsight, Transaction } from '../types';
import { api } from './api';

// Generates local mock insights as a fallback if the API fails
function generateLocalInsights(transactions: Transaction[]): AIInsight[] {
  const insights: AIInsight[] = [];
  const now = new Date().toISOString();

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  // Calculate top expense categories
  const expenseByCategory: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    });

  const topExpenseCategories = Object.entries(expenseByCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);

  // Saving Tips
  if (savingsRate < 20) {
    insights.push({
      id: 'mock_saving_1',
      type: 'saving_tip',
      title: 'Boost Your Savings Rate',
      description: `Your current savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend saving at least 20% of your income. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.`,
      icon: 'piggy-bank',
      color: '#10B981',
      createdAt: now,
    });
  } else {
    insights.push({
      id: 'mock_saving_2',
      type: 'saving_tip',
      title: 'Great Savings Habit! 🎉',
      description: `You're saving ${savingsRate.toFixed(1)}% of your income, which is above the recommended 20%. Consider investing the surplus in diversified assets for long-term growth.`,
      icon: 'star',
      color: '#10B981',
      createdAt: now,
    });
  }

  // Expense Analysis
  if (topExpenseCategories.length > 0) {
    const top = topExpenseCategories[0];
    const percentage = ((top.amount / totalExpenses) * 100).toFixed(1);
    insights.push({
      id: 'mock_expense_1',
      type: 'expense_analysis',
      title: `${top.category} is Your Top Expense`,
      description: `${top.category} accounts for ${percentage}% of your total spending ($${top.amount.toLocaleString()}). Review if all expenses in this category are necessary and look for ways to optimize.`,
      icon: 'chart-pie',
      color: '#EF4444',
      createdAt: now,
    });
  }

  // Budget Suggestion
  insights.push({
    id: 'mock_budget_1',
    type: 'budget_suggestion',
    title: 'Smart Budget Allocation',
    description: `Based on your income of $${totalIncome.toLocaleString()}, consider allocating: $${(totalIncome * 0.5).toLocaleString()} for essentials, $${(totalIncome * 0.3).toLocaleString()} for lifestyle, and $${(totalIncome * 0.2).toLocaleString()} for savings & investments.`,
    icon: 'calculator',
    color: '#F59E0B',
    createdAt: now,
  });

  // Monthly Insight
  const trendMessage = totalExpenses > totalIncome * 0.8
    ? 'Your spending has been increasing. Consider reviewing recent purchases and setting stricter category limits.'
    : totalExpenses < totalIncome * 0.5
    ? 'Great job! Your spending trend is decreasing. Keep up the discipline and redirect savings toward your goals.'
    : 'Your spending has been stable. This consistency is good — make sure it aligns with your financial goals.';

  insights.push({
    id: 'mock_monthly_1',
    type: 'monthly_insight',
    title: 'Monthly Spending Trend',
    description: trendMessage,
    icon: 'trending-up',
    color: '#6C63FF',
    createdAt: now,
  });

  // Investment Note
  insights.push({
    id: 'mock_investment_1',
    type: 'investment_note',
    title: 'Investment Consideration',
    description: `With a net balance of $${netBalance.toLocaleString()}, you might consider diversified index funds or high-yield savings accounts. ⚠️ Disclaimer: This is not financial advice. Please consult a certified financial advisor before making investment decisions.`,
    icon: 'chart-line',
    color: '#3B82F6',
    createdAt: now,
  });

  return insights;
}

export async function getAIInsights(transactions: Transaction[]): Promise<AIInsight[]> {
  try {
    const response = await api.get('/analytics/insights/');
    return (response.data.data || []).map((item: any, idx: number) => ({
      id: item.id || `insight_${idx}_${Date.now()}`,
      type: item.type,
      title: item.title,
      description: item.description,
      icon: item.icon,
      color: item.color,
      createdAt: item.created_at || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('getAIInsights API error, using local generator:', error);
    return generateLocalInsights(transactions);
  }
}
