import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { PrimaryButton } from '../buttons/PrimaryButton';
import { SelectInput } from '../inputs/SelectInput';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../constants';
import { TransactionType } from '../../types';
import dayjs from 'dayjs';

interface AddTransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: {
    type: TransactionType;
    amount: number;
    category: string;
    description: string;
    date: string;
    note?: string;
  }) => void;
  initialType?: TransactionType;
  currencySymbol?: string;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  visible,
  onClose,
  onSubmit,
  initialType = 'expense',
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.name,
    icon: c.icon,
    color: c.color,
  }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) errs.amount = 'Enter a valid amount';
    if (!category) errs.category = 'Select a category';
    if (!description.trim()) errs.description = 'Enter a description';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      type,
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date: dayjs().format('YYYY-MM-DD'),
      note: note.trim() || undefined,
    });
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setAmount('');
    setCategory('');
    setDescription('');
    setNote('');
    setErrors({});
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoiding}
        >
          <View style={[styles.modal, Shadow.xl]}>
            <View style={styles.handle} />
            
            <View style={styles.header}>
              <Text style={styles.title}>Add Transaction</Text>
              <TouchableOpacity onPress={onClose}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
 
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Type Toggle */}
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
                  onPress={() => { setType('income'); setCategory(''); }}
                >
                  <MaterialCommunityIcons
                    name="arrow-down-circle"
                    size={18}
                    color={type === 'income' ? '#FFF' : colors.income}
                  />
                  <Text style={[styles.typeBtnText, type === 'income' && styles.typeBtnTextActive]}>Income</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
                  onPress={() => { setType('expense'); setCategory(''); }}
                >
                  <MaterialCommunityIcons
                    name="arrow-up-circle"
                    size={18}
                    color={type === 'expense' ? '#FFF' : colors.expense}
                  />
                  <Text style={[styles.typeBtnText, type === 'expense' && styles.typeBtnTextActive]}>Expense</Text>
                </TouchableOpacity>
              </View>

              {/* Amount */}
              <View style={styles.field}>
                <Text style={styles.label}>Amount</Text>
                <View style={[styles.inputContainer, errors.amount && styles.inputError]}>
                  <Text style={styles.currencySymbol}>{currencySymbol}</Text>
                  <TextInput
                    style={styles.amountInput}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
                {errors.amount && <Text style={styles.error}>{errors.amount}</Text>}
              </View>

              {/* Category */}
              <SelectInput
                label="Category"
                options={categoryOptions}
                value={category}
                onChange={setCategory}
                placeholder="Select category"
                error={errors.category}
              />

              {/* Description */}
              <View style={styles.field}>
                <Text style={styles.label}>Description</Text>
                <View style={[styles.inputContainer, errors.description && styles.inputError]}>
                  <TextInput
                    style={styles.input}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="e.g., Monthly salary"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
                {errors.description && <Text style={styles.error}>{errors.description}</Text>}
              </View>

              {/* Note */}
              <View style={styles.field}>
                <Text style={styles.label}>Note (Optional)</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, styles.noteInput]}
                    value={note}
                    onChangeText={setNote}
                    placeholder="Add a note..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={2}
                  />
                </View>
              </View>

              <PrimaryButton title="Add Transaction" onPress={handleSubmit} />
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  keyboardAvoiding: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    ...Typography.h3,
    color: colors.text,
  },
  typeToggle: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  typeBtnActiveIncome: {
    backgroundColor: colors.income,
    borderColor: colors.income,
  },
  typeBtnActiveExpense: {
    backgroundColor: colors.expense,
    borderColor: colors.expense,
  },
  typeBtnText: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
  },
  typeBtnTextActive: {
    color: '#FFF',
  },
  field: {
    marginBottom: Spacing.lg,
  },
  label: {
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
    minHeight: 52,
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
  input: {
    flex: 1,
    ...Typography.body,
    color: colors.text,
    height: 52,
  },
  noteInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: Spacing.md,
  },
  error: {
    ...Typography.caption,
    color: colors.error,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
});

