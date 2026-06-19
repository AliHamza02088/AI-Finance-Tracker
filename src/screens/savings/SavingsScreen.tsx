import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList, SavingsGoal, SavingsContribution } from '../../types';
import { useFinanceStore } from '../../store/financeStore';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getCurrencySymbol } from '../../constants';
import { GradientHeader } from '../../components/common/GradientHeader';
import { SavingsCard } from '../../components/cards/SavingsCard';
import { EmptyState } from '../../components/common/EmptyState';
import { PrimaryButton } from '../../components/buttons/PrimaryButton';
import { SelectInput } from '../../components/inputs/SelectInput';
import dayjs from 'dayjs';

type SavingsNavigationProp = DrawerNavigationProp<DrawerParamList, 'Savings'>;

const GOAL_ICONS = ['piggy-bank', 'home', 'car', 'airplane', 'laptop', 'school', 'heart-pulse', 'briefcase'];
const GOAL_COLORS = ['#6C63FF', '#10B981', '#3B82F6', '#F59E0B', '#EC4899', '#8B5CF6', '#14B8A6', '#EF4444'];

export const SavingsScreen: React.FC = () => {
  const navigation = useNavigation<SavingsNavigationProp>();
  const { savingsGoals, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, addContribution } = useFinanceStore();
  const { user } = useAuthStore();
  const currency = useSettingsStore((state) => state.currency);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  // Modals visibility
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [contribModalVisible, setContribModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);

  // Selected entities
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);

  // Create Goal form state
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('piggy-bank');
  const [selectedColor, setSelectedColor] = useState('#6C63FF');
  const [goalError, setGoalError] = useState('');

  // Contribute form state
  const [contribAmount, setContribAmount] = useState('');
  const [contribNote, setContribNote] = useState('');
  const [contribError, setContribError] = useState('');

  const symbol = getCurrencySymbol(currency || user?.currency);

  // Totals
  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const handleCreateGoal = async () => {
    if (!goalName.trim()) {
      setGoalError('Goal name is required');
      return;
    }
    const target = parseFloat(targetAmount);
    if (isNaN(target) || target <= 0) {
      setGoalError('Enter a valid target amount');
      return;
    }

    await addSavingsGoal({
      name: goalName.trim(),
      targetAmount: target,
      icon: selectedIcon,
      color: selectedColor,
    });

    setGoalModalVisible(false);
    resetGoalForm();
  };

  const resetGoalForm = () => {
    setGoalName('');
    setTargetAmount('');
    setSelectedIcon('piggy-bank');
    setSelectedColor('#6C63FF');
    setGoalError('');
  };

  const handleAddContributionSubmit = async () => {
    if (!selectedGoal) return;
    const amount = parseFloat(contribAmount);
    if (isNaN(amount) || amount <= 0) {
      setContribError('Enter a valid amount');
      return;
    }

    await addContribution(selectedGoal.id, amount, contribNote.trim() || undefined);
    
    setContribModalVisible(false);
    resetContribForm();
  };

  const resetContribForm = () => {
    setContribAmount('');
    setContribNote('');
    setContribError('');
    setSelectedGoal(null);
  };

  const handleDeleteGoal = async (id: string) => {
    await deleteSavingsGoal(id);
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Savings Goals"
        subtitle="Track Dreams"
        leftIcon="menu"
        rightIcon="plus"
        onLeftPress={() => navigation.openDrawer()}
        onRightPress={() => setGoalModalVisible(true)}
      />

      {/* Savings Summary card */}
      <View style={[styles.summaryCard, Shadow.md]}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryLabel}>Total Savings Stacked</Text>
            <Text style={styles.summaryValue}>{symbol}{totalSaved.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRight}>
            <Text style={styles.summaryLabelRight}>Overall Target</Text>
            <Text style={styles.targetValue}>{symbol}{totalTarget.toLocaleString()}</Text>
          </View>
        </View>

        {totalTarget > 0 && (
          <View style={styles.summaryBottom}>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(overallProgress, 100)}%`,
                    backgroundColor: colors.secondary,
                  },
                ]}
              />
            </View>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>
                {symbol}{(totalTarget - totalSaved).toLocaleString()} left to achieve all goals
              </Text>
              <Text style={styles.percentageText}>{overallProgress.toFixed(0)}%</Text>
            </View>
          </View>
        )}
      </View>

      {/* Savings Goals List */}
      <FlatList
        data={savingsGoals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SavingsCard
            goal={item}
            onContribute={() => {
              setSelectedGoal(item);
              setContribModalVisible(true);
            }}
            onDelete={() => handleDeleteGoal(item.id)}
            onPress={() => {
              setSelectedGoal(item);
              setHistoryModalVisible(true);
            }}
            currencySymbol={symbol}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            title="No Savings Goals"
            subtitle="Create a savings goal for your next vacation, home downpayment, or emergency fund"
            icon="piggy-bank-outline"
          />
        }
      />

      {/* Create Savings Goal Modal */}
      <Modal visible={goalModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, Shadow.xl]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Savings Goal</Text>
              <TouchableOpacity onPress={() => { setGoalModalVisible(false); resetGoalForm(); }}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Goal Name</Text>
                <View style={[styles.inputContainer, goalError && styles.inputError]}>
                  <TextInput
                    style={styles.textInput}
                    value={goalName}
                    onChangeText={(val) => { setGoalName(val); setGoalError(''); }}
                    placeholder="e.g., Emergency Fund"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Target Amount</Text>
                <View style={[styles.inputContainer, goalError && styles.inputError]}>
                  <Text style={styles.currencySymbol}>{symbol}</Text>
                  <TextInput
                    style={styles.amountInput}
                    value={targetAmount}
                    onChangeText={(val) => { setTargetAmount(val); setGoalError(''); }}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>

              {/* Icon selector */}
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Select Icon</Text>
                <View style={styles.gridContainer}>
                  {GOAL_ICONS.map((ico) => (
                    <TouchableOpacity
                      key={ico}
                      style={[
                        styles.iconOption,
                        selectedIcon === ico && styles.iconOptionActive,
                      ]}
                      onPress={() => setSelectedIcon(ico)}
                    >
                      <MaterialCommunityIcons
                        name={ico as any}
                        size={22}
                        color={selectedIcon === ico ? colors.primary : colors.textSecondary}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Color selector */}
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Select Theme Color</Text>
                <View style={styles.gridContainer}>
                  {GOAL_COLORS.map((col) => (
                    <TouchableOpacity
                      key={col}
                      style={[
                        styles.colorOption,
                        { backgroundColor: col },
                        selectedColor === col && styles.colorOptionActive,
                      ]}
                      onPress={() => setSelectedColor(col)}
                    />
                  ))}
                </View>
              </View>

              {goalError !== '' && <Text style={styles.errorText}>{goalError}</Text>}

              <PrimaryButton title="Create Goal" onPress={handleCreateGoal} />
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Contribution Modal */}
      <Modal visible={contribModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, Shadow.xl]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Save Money</Text>
              <TouchableOpacity onPress={() => { setContribModalVisible(false); resetContribForm(); }}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.contribSubText}>Contributing to: <Text style={styles.contribGoalName}>{selectedGoal?.name}</Text></Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Amount to Save</Text>
                <View style={[styles.inputContainer, contribError && styles.inputError]}>
                  <Text style={styles.currencySymbol}>{symbol}</Text>
                  <TextInput
                    style={styles.amountInput}
                    value={contribAmount}
                    onChangeText={(val) => { setContribAmount(val); setContribError(''); }}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Note (Optional)</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.textInput}
                    value={contribNote}
                    onChangeText={setContribNote}
                    placeholder="e.g., Leftover cash"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>

              {contribError !== '' && <Text style={styles.errorText}>{contribError}</Text>}

              <PrimaryButton title="Save Contribution" onPress={handleAddContributionSubmit} />
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Goal History Modal */}
      <Modal visible={historyModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.historyContent, Shadow.xl]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedGoal?.name} History</Text>
              <TouchableOpacity onPress={() => { setHistoryModalVisible(false); setSelectedGoal(null); }}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={selectedGoal?.contributions || []}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.historyItem}>
                  <View style={styles.historyLeft}>
                    <View style={[styles.historyIconBg, { backgroundColor: (selectedGoal?.color || colors.secondary) + '15' }]}>
                      <MaterialCommunityIcons name="piggy-bank-outline" size={18} color={selectedGoal?.color || colors.secondary} />
                    </View>
                    <View>
                      <Text style={styles.historyNote}>{item.note || 'Contribution'}</Text>
                      <Text style={styles.historyDate}>{dayjs(item.date).format('MMM DD, YYYY')}</Text>
                    </View>
                  </View>
                  <Text style={[styles.historyAmount, { color: selectedGoal?.color || colors.secondary }]}>
                    +{symbol}{item.amount.toLocaleString()}
                  </Text>
                </View>
              )}
              contentContainerStyle={styles.historyList}
              ListEmptyComponent={
                <View style={styles.emptyHistory}>
                  <MaterialCommunityIcons name="history" size={40} color={colors.textMuted} />
                  <Text style={styles.emptyHistoryText}>No contributions logged yet</Text>
                </View>
              }
            />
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
  targetValue: {
    ...Typography.h3,
    color: colors.textSecondary,
    marginTop: Spacing.xxs,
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
  historyContent: {
    height: '60%',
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
  amountInput: {
    flex: 1,
    ...Typography.h3,
    color: colors.text,
    height: 52,
  },
  textInput: {
    flex: 1,
    ...Typography.body,
    color: colors.text,
    height: 52,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryFaded,
  },
  colorOption: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
  },
  colorOptionActive: {
    borderWidth: 3,
    borderColor: '#FFF',
    transform: [{ scale: 1.1 }],
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  errorText: {
    ...Typography.caption,
    color: colors.error,
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
  contribSubText: {
    ...Typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  contribGoalName: {
    fontWeight: 'bold',
  },
  historyList: {
    paddingBottom: Spacing.xl,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyIconBg: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  historyNote: {
    ...Typography.bodySmallMedium,
    color: colors.text,
  },
  historyDate: {
    ...Typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  historyAmount: {
    ...Typography.bodySemiBold,
  },
  emptyHistory: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyHistoryText: {
    ...Typography.bodySmall,
    color: colors.textMuted,
  },
});

