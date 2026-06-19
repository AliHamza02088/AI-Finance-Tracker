import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, RefreshControl } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { getCurrencySymbol } from '../../constants';
import { DrawerParamList } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { useFinanceStore } from '../../store/financeStore';
import { useSettingsStore } from '../../store/settingsStore';
import { WelcomeCard } from '../../components/cards/WelcomeCard';
import { StatCard } from '../../components/cards/StatCard';
import { TransactionCard } from '../../components/cards/TransactionCard';
import { PieChartComponent } from '../../components/charts/PieChartComponent';
import { GradientHeader } from '../../components/common/GradientHeader';
import { AddTransactionModal } from '../../components/modals/AddTransactionModal';
import { EmptyState } from '../../components/common/EmptyState';

type DashboardNavigationProp = DrawerNavigationProp<DrawerParamList, 'Dashboard'>;

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<DashboardNavigationProp>();
  const { user } = useAuthStore();
  const currency = useSettingsStore((state) => state.currency);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const {
    totalIncome,
    totalExpenses,
    netBalance,
    savingsRate,
    recentTransactions,
    categoryBreakdown,
    addTransaction,
    isLoading,
    loadData,
  } = useFinanceStore();

  const [modalVisible, setModalVisible] = useState(false);

  const symbol = getCurrencySymbol(currency || user?.currency);
  const formattedBalance = `${symbol}${netBalance().toLocaleString()}`;
  const formattedIncome = `${symbol}${totalIncome().toLocaleString()}`;
  const formattedExpenses = `${symbol}${totalExpenses().toLocaleString()}`;
  const formattedSavingsRate = `${savingsRate().toFixed(0)}%`;

  const recents = recentTransactions(5);
  const expenseBreakdown = categoryBreakdown('expense').map((item) => ({
    name: item.category,
    amount: item.amount,
    color: item.color,
  }));

  const handleAddTransactionSubmit = async (data: any) => {
    await addTransaction(data);
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Dashboard"
        subtitle="Financial Overview"
        leftIcon="menu"
        rightIcon="robot"
        onLeftPress={() => navigation.openDrawer()}
        onRightPress={() => navigation.navigate('AIInsights')}
      />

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
        {/* Welcome Card */}
        <WelcomeCard userName={user?.fullName || 'User'} />

        {/* Balance Card (Large StatCard) */}
        <View style={styles.balanceContainer}>
          <StatCard
            title="NET BALANCE"
            value={formattedBalance}
            icon="wallet"
            color={colors.primary}
            gradient={colors.gradient.primary}
            isLarge
            subtitle="Available funds"
          />
        </View>

        {/* Small Stat Cards Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="TOTAL INCOME"
            value={formattedIncome}
            icon="arrow-down-circle"
            color={colors.income}
            subtitle="This month"
          />
          <StatCard
            title="TOTAL EXPENSES"
            value={formattedExpenses}
            icon="arrow-up-circle"
            color={colors.expense}
            subtitle="This month"
          />
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            title="SAVINGS RATE"
            value={formattedSavingsRate}
            icon="piggy-bank"
            color={colors.secondary}
            subtitle="Of your income"
          />
          <View style={styles.placeholderCard}>
            <TouchableOpacity 
              style={styles.quickAddBtn}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="plus-circle-outline" size={24} color={colors.primary} />
              <Text style={styles.quickAddText}>Add Record</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Transactions Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {recents.length === 0 ? (
          <EmptyState
            title="No Transactions Yet"
            subtitle="Start adding income or expenses to track your budget"
            icon="cash-multiple"
          />
        ) : (
          recents.map((item) => (
            <TransactionCard
              key={item.id}
              transaction={item}
              onPress={() => {}}
              currencySymbol={symbol}
            />
          ))
        )}

        {/* Category Breakdown Pie Chart */}
        <View style={styles.chartSection}>
          <PieChartComponent
            title="Monthly Expenses by Category"
            data={expenseBreakdown}
            currencySymbol={symbol}
          />
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, Shadow.lg]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>

      <AddTransactionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddTransactionSubmit}
        currencySymbol={symbol}
      />
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100, // Extra space for FAB
  },
  balanceContainer: {
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  placeholderCard: {
    flex: 1,
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 120,
    backgroundColor: 'transparent',
  },
  quickAddBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  quickAddText: {
    ...Typography.bodySmallMedium,
    color: colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: colors.text,
  },
  seeAllText: {
    ...Typography.bodySmallMedium,
    color: colors.primary,
  },
  chartSection: {
    marginTop: Spacing.lg,
  },
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});

