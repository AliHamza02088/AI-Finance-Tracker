import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { Budget } from '../../types';

interface BudgetCardProps {
  budget: Budget;
  onPress?: () => void;
  onDelete?: () => void;
  currencySymbol?: string;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  budget,
  onPress,
  onDelete,
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const progress = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
  const clampedProgress = Math.min(progress, 100);
  const remaining = budget.limit - budget.spent;
  const isOverBudget = progress > 100;
  const isWarning = progress >= 80 && progress <= 100;

  const getProgressColor = () => {
    if (isOverBudget) return colors.error;
    if (isWarning) return colors.warning;
    return colors.primary;
  };

  const getStatusText = () => {
    if (isOverBudget) return `Over by ${currencySymbol}${Math.abs(remaining).toLocaleString()}`;
    if (isWarning) return `${currencySymbol}${remaining.toLocaleString()} left - Almost there!`;
    return `${currencySymbol}${remaining.toLocaleString()} remaining`;
  };

  return (
    <View style={[styles.card, Shadow.sm]}>
      <View style={styles.header}>
        <View style={styles.categoryRow}>
          <View style={[styles.dot, { backgroundColor: getProgressColor() }]} />
          <Text style={styles.category}>{budget.category}</Text>
        </View>
        {onDelete && (
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={18}
            color={colors.textMuted}
            onPress={onDelete}
          />
        )}
      </View>

      <View style={styles.amountRow}>
        <Text style={styles.spent}>
          {currencySymbol}{budget.spent.toLocaleString()}
        </Text>
        <Text style={styles.limit}>
          / {currencySymbol}{budget.limit.toLocaleString()}
        </Text>
      </View>

      <View style={styles.progressBg}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${clampedProgress}%`,
              backgroundColor: getProgressColor(),
            },
          ]}
        />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.status, { color: getProgressColor() }]}>
          {getStatusText()}
        </Text>
        <Text style={styles.percentage}>{progress.toFixed(0)}%</Text>
      </View>
    </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  category: {
    ...Typography.bodySemiBold,
    color: colors.text,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  spent: {
    ...Typography.numberSmall,
    color: colors.text,
  },
  limit: {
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
  status: {
    ...Typography.caption,
  },
  percentage: {
    ...Typography.captionMedium,
    color: colors.textSecondary,
  },
});

