import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { Transaction } from '../../types';
import { ALL_CATEGORIES } from '../../constants';
import dayjs from 'dayjs';

interface TransactionCardProps {
  transaction: Transaction;
  onPress?: () => void;
  onDelete?: () => void;
  currencySymbol?: string;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  onPress,
  onDelete,
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const isIncome = transaction.type === 'income';
  const iconColor = isIncome ? colors.income : colors.expense;
  const bgColor = isIncome ? colors.incomeBg : colors.expenseBg;
  const amountPrefix = isIncome ? '+' : '-';

  const getCategoryIcon = (): keyof typeof MaterialCommunityIcons.glyphMap => {
    const categoryObj = ALL_CATEGORIES.find((c) => c.name === transaction.category);
    return (categoryObj?.icon as any) || 'cash';
  };

  return (
    <TouchableOpacity
      style={[styles.card, Shadow.sm]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBg, { backgroundColor: bgColor }]}>
        <MaterialCommunityIcons name={getCategoryIcon()} size={22} color={iconColor} />
      </View>
      <View style={styles.info}>
        <Text style={styles.description} numberOfLines={1}>
          {transaction.description}
        </Text>
        <Text style={styles.category}>{transaction.category}</Text>
      </View>
      <View style={styles.rightSection}>
        <Text style={[styles.amount, { color: iconColor }]}>
          {amountPrefix}{currencySymbol}{transaction.amount.toLocaleString()}
        </Text>
        <Text style={styles.date}>{dayjs(transaction.date).format('MMM D')}</Text>
      </View>
      {onDelete && (
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <MaterialCommunityIcons name="trash-can-outline" size={18} color={colors.error} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  info: {
    flex: 1,
  },
  description: {
    ...Typography.bodySmallMedium,
    color: colors.text,
  },
  category: {
    ...Typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
    marginLeft: Spacing.sm,
  },
  amount: {
    ...Typography.bodySemiBold,
  },
  date: {
    ...Typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    marginLeft: Spacing.sm,
    padding: Spacing.xs,
  },
});

