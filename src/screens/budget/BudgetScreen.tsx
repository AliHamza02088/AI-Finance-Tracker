import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList, Budget } from '../../types';
import { useFinanceStore } from '../../store/financeStore';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getCurrencySymbol } from '../../constants';
import { GradientHeader } from '../../components/common/GradientHeader';
import { BudgetCard } from '../../components/cards/BudgetCard';
import { EmptyState } from '../../components/common/EmptyState';
import { PrimaryButton } from '../../components/buttons/PrimaryButton';
import { SelectInput } from '../../components/inputs/SelectInput';
import { EXPENSE_CATEGORIES } from '../../constants';
import dayjs from 'dayjs';

type BudgetNavigationProp = DrawerNavigationProp<DrawerParamList, 'Budget'>;

export const BudgetScreen: React.FC = () => {
  const navigation = useNavigation<BudgetNavigationProp>();
  const { budgets, addBudget, deleteBudget, monthlyExpenses } = useFinanceStore();
  const { user } = useAuthStore();
  const currency = useSettingsStore((state) => state.currency);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format('YYYY-MM'));
  const [error, setError] = useState('');

  const symbol = getCurrencySymbol(currency || user?.currency);
  const displayMonthStr = dayjs(selectedMonth).format('MMMM YYYY');
  
  // Filter budgets for the selected month
  const activeBudgets = budgets.filter((b) => b.month === selectedMonth);

  // Total budget limits vs spent
  const totalLimit = activeBudgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = activeBudgets.reduce((sum, b) => sum + b.spent, 0);
  const budgetRemaining = totalLimit - totalSpent;
  const overallProgress = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  const categoryOptions = EXPENSE_CATEGORIES.map((c) => ({
    label: c.name,
    value: c.name,
    icon: c.icon,
    color: c.color,
  }));

  const handleAddBudgetSubmit = async () => {
    if (!selectedCategory) {
      setError('Please select a category');
      return;
    }
    const limitNum = parseFloat(limit);
    if (isNaN(limitNum) || limitNum <= 0) {
      setError('Please enter a valid limit');
      return;
    }

    // Check if budget already exists for this category and month
    const exists = budgets.some((b) => b.category === selectedCategory && b.month === selectedMonth);
    if (exists) {
      setError('Budget for this category already exists this month');
      return;
    }

    await addBudget({
      category: selectedCategory,
      limit: limitNum,
      month: selectedMonth,
    });

    setModalVisible(false);
    resetForm();
  };

  const resetForm = () => {
    setSelectedCategory('');
    setLimit('');
    setError('');
  };

  const handleDelete = async (id: string) => {
    await deleteBudget(id);
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    const nextMonth = direction === 'next'
      ? dayjs(selectedMonth).add(1, 'month').format('YYYY-MM')
      : dayjs(selectedMonth).subtract(1, 'month').format('YYYY-MM');
    setSelectedMonth(nextMonth);
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Budgets"
        subtitle="Manage Limits"
        leftIcon="menu"
        rightIcon="plus"
        onLeftPress={() => navigation.openDrawer()}
        onRightPress={() => setModalVisible(true)}
      />

      {/* Month Navigation Row */}
      <View style={styles.monthNavigator}>
        <TouchableOpacity onPress={() => changeMonth('prev')} style={styles.navBtn}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.monthText}>{displayMonthStr}</Text>
        <TouchableOpacity onPress={() => changeMonth('next')} style={styles.navBtn}>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Monthly Overview Card */}
      <View style={[styles.summaryCard, Shadow.md]}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryLabel}>Total Monthly Budget Limit</Text>
            <Text style={styles.summaryValue}>{symbol}{totalLimit.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRight}>
            <Text style={styles.summaryLabelRight}>Total Spent</Text>
            <Text style={[styles.spentValue, totalSpent > totalLimit && styles.textError]}>
              {symbol}{totalSpent.toLocaleString()}
            </Text>
          </View>
        </View>

        {totalLimit > 0 && (
          <View style={styles.summaryBottom}>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(overallProgress, 100)}%`,
                    backgroundColor: overallProgress > 100 ? colors.error : colors.primary,
                  },
                ]}
              />
            </View>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>
                {overallProgress > 100
                  ? `Over budget by ${symbol}${Math.abs(budgetRemaining).toLocaleString()}`
                  : `${symbol}${budgetRemaining.toLocaleString()} remaining`}
              </Text>
              <Text style={styles.percentageText}>{overallProgress.toFixed(0)}%</Text>
            </View>
          </View>
        )}
      </View>

      {/* Budgets List */}
      <FlatList
        data={activeBudgets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BudgetCard
            budget={item}
            onDelete={() => handleDelete(item.id)}
            currencySymbol={symbol}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            title="No Budgets Set"
            subtitle="Create categories and monthly spending limits to prevent overspending"
            icon="calculator-variant-outline"
          />
        }
      />

      {/* Add Budget Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, Shadow.xl]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set Budget</Text>
              <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <SelectInput
                label="Expense Category"
                options={categoryOptions}
                value={selectedCategory}
                onChange={(val) => { setSelectedCategory(val); setError(''); }}
                placeholder="Select expense category"
              />

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Monthly Limit</Text>
                <View style={[styles.inputContainer, error && styles.inputError]}>
                  <Text style={styles.currencySymbol}>{symbol}</Text>
                  <TextInput
                    style={styles.textInput}
                    value={limit}
                    onChangeText={(val) => { setLimit(val); setError(''); }}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>

              {error !== '' && <Text style={styles.errorText}>{error}</Text>}

              <PrimaryButton title="Create Budget" onPress={handleAddBudgetSubmit} />
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  monthNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  navBtn: {
    padding: Spacing.xs,
  },
  monthText: {
    ...Typography.bodySemiBold,
    color: colors.text,
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    ...Typography.captionMedium,
    color: colors.textSecondary,
  },
  summaryValue: {
    ...Typography.h3,
    color: colors.text,
    marginTop: Spacing.xxs,
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  summaryLabelRight: {
    ...Typography.captionMedium,
    color: colors.textSecondary,
  },
  spentValue: {
    ...Typography.h3,
    color: colors.primary,
    marginTop: Spacing.xxs,
  },
  textError: {
    color: colors.error,
  },
  summaryBottom: {
    marginTop: Spacing.md,
  },
  progressBg: {
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: BorderRadius.round,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.round,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  progressLabel: {
    ...Typography.caption,
    color: colors.textMuted,
  },
  percentageText: {
    ...Typography.captionMedium,
    color: colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    maxHeight: '80%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  modalTitle: {
    ...Typography.h3,
    color: colors.text,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    ...Typography.bodySmallMedium,
    color: colors.text,
    marginBottom: Spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    backgroundColor: colors.surface,
    height: 52,
  },
  inputError: {
    borderColor: colors.error,
  },
  currencySymbol: {
    ...Typography.h3,
    color: colors.primary,
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    ...Typography.h3,
    color: colors.text,
    height: 52,
  },
  errorText: {
    ...Typography.caption,
    color: colors.error,
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
});

