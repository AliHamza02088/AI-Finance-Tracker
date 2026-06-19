import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList, Transaction } from '../../types';
import { useFinanceStore } from '../../store/financeStore';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getCurrencySymbol } from '../../constants';
import { GradientHeader } from '../../components/common/GradientHeader';
import { TransactionCard } from '../../components/cards/TransactionCard';
import { EmptyState } from '../../components/common/EmptyState';
import { AddTransactionModal } from '../../components/modals/AddTransactionModal';
import { EXPENSE_CATEGORIES } from '../../constants';
import dayjs from 'dayjs';

type ExpensesNavigationProp = DrawerNavigationProp<DrawerParamList, 'Expenses'>;

export const ExpensesScreen: React.FC = () => {
  const navigation = useNavigation<ExpensesNavigationProp>();
  const { transactions, deleteTransaction, addTransaction, monthlyExpenses } = useFinanceStore();
  const { user } = useAuthStore();
  const currency = useSettingsStore((state) => state.currency);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [modalVisible, setModalVisible] = useState(false);

  const symbol = getCurrencySymbol(currency || user?.currency);
  const currentMonth = dayjs().format('MMMM YYYY');
  const currentMonthSum = monthlyExpenses(dayjs().format('YYYY-MM'));

  // Filter transactions
  const expenseTransactions = transactions.filter((t) => {
    const isExpense = t.type === 'expense';
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    return isExpense && matchesSearch && matchesCategory;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleAddSubmit = async (data: any) => {
    await addTransaction(data);
  };

  const handleDelete = async (id: string) => {
    await deleteTransaction(id);
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Expenses"
        subtitle="Manage Outflow"
        leftIcon="menu"
        rightIcon="plus"
        onLeftPress={() => navigation.openDrawer()}
        onRightPress={() => setModalVisible(true)}
      />

      {/* Monthly Summary Header */}
      <View style={[styles.summaryCard, Shadow.md]}>
        <View style={styles.summaryInfo}>
          <Text style={styles.summaryLabel}>Spent in {currentMonth}</Text>
          <Text style={styles.summaryValue}>{symbol}{currentMonthSum.toLocaleString()}</Text>
        </View>
        <View style={[styles.summaryIconBg, { backgroundColor: colors.expense + '20' }]}>
          <MaterialCommunityIcons name="arrow-up-circle" size={32} color={colors.expense} />
        </View>
      </View>

      {/* Search & Category Filter Section */}
      <View style={styles.filterSection}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search expense records..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category horizontal list */}
        <View style={styles.chipsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            <TouchableOpacity
              style={[
                styles.chip,
                selectedCategory === 'All' && styles.chipActive,
              ]}
              onPress={() => setSelectedCategory('All')}
            >
              <Text style={[styles.chipText, selectedCategory === 'All' && styles.chipTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            {EXPENSE_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.chip,
                  selectedCategory === cat.name && styles.chipActive,
                ]}
                onPress={() => setSelectedCategory(cat.name)}
              >
                <MaterialCommunityIcons
                  name={cat.icon as any}
                  size={14}
                  color={selectedCategory === cat.name ? '#FFF' : cat.color}
                  style={styles.chipIcon}
                />
                <Text style={[styles.chipText, selectedCategory === cat.name && styles.chipTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Expenses List */}
      <FlatList
        data={expenseTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionCard
            transaction={item}
            onDelete={() => handleDelete(item.id)}
            currencySymbol={symbol}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            title="No Expenses Found"
            subtitle={
              searchQuery || selectedCategory !== 'All'
                ? "Try refining your search or category filters"
                : "Tap the + button to record new expense"
            }
            icon="arrow-up-circle-outline"
          />
        }
      />

      <AddTransactionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddSubmit}
        initialType="expense"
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
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginHorizontal: Spacing.lg,
    marginTop: -Spacing.md, // Overlap with gradient header
    marginBottom: Spacing.lg,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
  },
  summaryValue: {
    ...Typography.h2,
    color: colors.text,
    marginTop: Spacing.xxs,
  },
  summaryIconBg: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.md,
  },
  filterSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodySmall,
    color: colors.text,
  },
  chipsContainer: {
    marginTop: Spacing.sm,
  },
  chipsScroll: {
    paddingVertical: Spacing.xxs,
    gap: Spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipIcon: {
    marginRight: Spacing.xs,
  },
  chipText: {
    ...Typography.captionMedium,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFF',
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
});

