import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { SavingsGoal } from '../../types';
import dayjs from 'dayjs';

interface SavingsCardProps {
  goal: SavingsGoal;
  onPress?: () => void;
  onContribute?: () => void;
  onDelete?: () => void;
  currencySymbol?: string;
}

export const SavingsCard: React.FC<SavingsCardProps> = ({
  goal,
  onPress,
  onContribute,
  onDelete,
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const remaining = goal.targetAmount - goal.currentAmount;
  const isComplete = progress >= 100;

  const getEstimatedCompletion = () => {
    if (isComplete) return 'Goal reached! 🎉';
    if (goal.contributions.length < 2) return 'Keep contributing!';

    const avgContribution =
      goal.contributions.reduce((sum, c) => sum + c.amount, 0) / goal.contributions.length;
    if (avgContribution <= 0) return 'Keep contributing!';

    const monthsLeft = Math.ceil(remaining / avgContribution);
    const estimatedDate = dayjs().add(monthsLeft, 'month').format('MMM YYYY');
    return `Est. completion: ${estimatedDate}`;
  };

  return (
    <TouchableOpacity
      style={[styles.card, Shadow.sm]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.iconBg, { backgroundColor: goal.color + '15' }]}>
          <MaterialCommunityIcons
            name={goal.icon as any}
            size={24}
            color={goal.color}
          />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{goal.name}</Text>
          <Text style={styles.estimate}>{getEstimatedCompletion()}</Text>
        </View>
        {onDelete && (
          <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
            <MaterialCommunityIcons name="trash-can-outline" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.amountRow}>
        <Text style={[styles.current, { color: goal.color }]}>
          {currencySymbol}{goal.currentAmount.toLocaleString()}
        </Text>
        <Text style={styles.target}>
          / {currencySymbol}{goal.targetAmount.toLocaleString()}
        </Text>
      </View>

      <View style={styles.progressBg}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(progress, 100)}%`,
              backgroundColor: goal.color,
            },
          ]}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.percentage}>{progress.toFixed(1)}%</Text>
        {!isComplete && onContribute && (
          <TouchableOpacity style={[styles.contributeBtn, { backgroundColor: goal.color }]} onPress={onContribute}>
            <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
            <Text style={styles.contributeBtnText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    ...Typography.bodySemiBold,
    color: colors.text,
  },
  estimate: {
    ...Typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: Spacing.xs,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  current: {
    ...Typography.numberSmall,
  },
  target: {
    ...Typography.bodySmall,
    color: colors.textMuted,
    marginLeft: Spacing.xs,
  },
  progressBg: {
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: BorderRadius.round,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.round,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    ...Typography.captionMedium,
    color: colors.textSecondary,
  },
  contributeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
  },
  contributeBtnText: {
    ...Typography.captionMedium,
    color: '#FFF',
    marginLeft: 4,
  },
});

