import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList } from '../../types';
import { useFinanceStore } from '../../store/financeStore';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getCurrencySymbol } from '../../constants';
import { GradientHeader } from '../../components/common/GradientHeader';
import { PieChartComponent } from '../../components/charts/PieChartComponent';
import { BarChartComponent } from '../../components/charts/BarChartComponent';
import { LineChartComponent } from '../../components/charts/LineChartComponent';
import { EmptyState } from '../../components/common/EmptyState';
import dayjs from 'dayjs';

type AnalyticsNavigationProp = DrawerNavigationProp<DrawerParamList, 'Analytics'>;

export const AnalyticsScreen: React.FC = () => {
  const navigation = useNavigation<AnalyticsNavigationProp>();
  const { transactions, categoryBreakdown, monthlyIncome, monthlyExpenses, isLoading, loadData } = useFinanceStore();
  const { user } = useAuthStore();
  const currency = useSettingsStore((state) => state.currency);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const symbol = getCurrencySymbol(currency || user?.currency);

  const expenseBreakdown = categoryBreakdown('expense').map((item) => ({
    name: item.category,
    amount: item.amount,
    color: item.color,
  }));

  // Calculate last 6 months labels & values
  const monthsList = [];
  for (let i = 5; i >= 0; i--) {
    monthsList.push(dayjs().subtract(i, 'month').format('YYYY-MM'));
  }
  const monthLabels = monthsList.map((m) => dayjs(m).format('MMM'));
  const incomeTrend = monthsList.map((m) => monthlyIncome(m));
  const expenseTrend = monthsList.map((m) => monthlyExpenses(m));

  // Key metrics calculation
  const totalIncomeAllTime = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpensesAllTime = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  
  const avgMonthlyExpense = monthsList.length > 0 
    ? expenseTrend.reduce((sum, val) => sum + val, 0) / monthsList.length 
    : 0;

  const topExpenseCategory = expenseBreakdown.length > 0 ? expenseBreakdown[0].name : 'N/A';
  const topExpenseAmount = expenseBreakdown.length > 0 ? expenseBreakdown[0].amount : 0;

  const savingRateAllTime = totalIncomeAllTime > 0 
    ? ((totalIncomeAllTime - totalExpensesAllTime) / totalIncomeAllTime) * 100 
    : 0;

  const isDataEmpty = transactions.length === 0;

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Analytics"
        subtitle="Spending Insights"
        leftIcon="menu"
        onLeftPress={() => navigation.openDrawer()}
      />

      {isDataEmpty ? (
        <ScrollView
          contentContainerStyle={styles.emptyScroll}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadData}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          <EmptyState
            title="Not Enough Data"
            subtitle="Add transactions to generate interactive graphs and analytics reports"
            icon="chart-bar"
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadData}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {/* Key Metrics Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Performance Metrics</Text>
            <View style={styles.metricsGrid}>
              <View style={[styles.metricCard, Shadow.sm]}>
                <MaterialCommunityIcons name="calculator" size={24} color={colors.primary} />
                <Text style={styles.metricVal}>{symbol}{avgMonthlyExpense.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                <Text style={styles.metricLabel}>Avg. Monthly Spend</Text>
              </View>
              <View style={[styles.metricCard, Shadow.sm]}>
                <MaterialCommunityIcons name="fire" size={24} color={colors.expense} />
                <Text style={styles.metricVal} numberOfLines={1}>{topExpenseCategory}</Text>
                <Text style={styles.metricLabel}>Top Spend Category</Text>
              </View>
            </View>

            <View style={styles.metricsGrid}>
              <View style={[styles.metricCard, Shadow.sm]}>
                <MaterialCommunityIcons name="shield-check" size={24} color={colors.income} />
                <Text style={styles.metricVal}>{symbol}{(totalIncomeAllTime - totalExpensesAllTime).toLocaleString()}</Text>
                <Text style={styles.metricLabel}>Net Savings</Text>
              </View>
              <View style={[styles.metricCard, Shadow.sm]}>
                <MaterialCommunityIcons name="percent" size={24} color={colors.secondary} />
                <Text style={styles.metricVal}>{savingRateAllTime.toFixed(0)}%</Text>
                <Text style={styles.metricLabel}>Avg. Savings Rate</Text>
              </View>
            </View>
          </View>

          {/* Monthly Comparison Line Chart */}
          <View style={styles.chartSection}>
            <LineChartComponent
              title="Income vs Expenses"
              subtitle="6-Month Inflow & Outflow Trends"
              labels={monthLabels}
              currencySymbol={symbol}
              datasets={[
                {
                  label: 'Income',
                  data: incomeTrend,
                  color: colors.income,
                },
                {
                  label: 'Expenses',
                  data: expenseTrend,
                  color: colors.expense,
                },
              ]}
            />
          </View>

          {/* Expense Categories Breakdown */}
          <View style={styles.chartSection}>
            <PieChartComponent
              title="Expense Distribution"
              data={expenseBreakdown}
              currencySymbol={symbol}
            />
          </View>

          {/* Expense Trends Bar Chart */}
          <View style={styles.chartSection}>
            <BarChartComponent
              title="Monthly Spend Details"
              subtitle="Comparison of outbound transactions"
              labels={monthLabels}
              currencySymbol={symbol}
              datasets={[
                {
                  data: expenseTrend,
                },
              ]}
            />
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  emptyScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h4,
    color: colors.text,
    marginBottom: Spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  metricVal: {
    ...Typography.bodySemiBold,
    color: colors.text,
    fontSize: 18,
    textAlign: 'center',
    marginTop: Spacing.xxs,
  },
  metricLabel: {
    ...Typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  chartSection: {
    marginBottom: Spacing.lg,
  },
});

