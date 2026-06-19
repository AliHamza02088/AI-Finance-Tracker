import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import dayjs from 'dayjs';

interface DateInputProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  error?: string;
}

export const DateInput: React.FC<DateInputProps> = ({
  label,
  value,
  onChange,
  error,
}) => {
  const displayDate = value ? dayjs(value).format('MMM D, YYYY') : 'Select date';

  const handlePress = () => {
    // For simplicity, just set to today's date
    // In production, you'd use a date picker library
    onChange(dayjs().format('YYYY-MM-DD'));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.select, error && styles.selectError]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name="calendar"
          size={20}
          color={Colors.textMuted}
          style={styles.icon}
        />
        <Text style={[styles.dateText, !value && styles.placeholder]}>
          {displayDate}
        </Text>
      </TouchableOpacity>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.bodySmallMedium,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    height: 52,
    backgroundColor: Colors.surface,
  },
  selectError: {
    borderColor: Colors.error,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  dateText: {
    ...Typography.body,
    color: Colors.text,
    flex: 1,
  },
  placeholder: {
    color: Colors.textMuted,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
});
