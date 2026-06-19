import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, useTheme } from '../../theme';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';

interface FormInputProps<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  error?: string;
  secureTextEntry?: boolean;
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  icon,
  error,
  secureTextEntry,
  ...rest
}: FormInputProps<T>) {
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(secureTextEntry);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <View
            style={[
              styles.inputContainer,
              isFocused && styles.inputFocused,
              error && styles.inputError,
            ]}
          >
            {icon && (
              <MaterialCommunityIcons
                name={icon}
                size={20}
                color={isFocused ? colors.primary : colors.textMuted}
                style={styles.icon}
              />
            )}
            <TextInput
              style={styles.input}
              value={value}
              onChangeText={onChange}
              onBlur={() => {
                onBlur();
                setIsFocused(false);
              }}
              onFocus={() => setIsFocused(true)}
              placeholderTextColor={colors.textMuted}
              secureTextEntry={isSecure}
              {...rest}
            />
            {secureTextEntry && (
              <TouchableOpacity onPress={() => setIsSecure(!isSecure)}>
                <MaterialCommunityIcons
                  name={isSecure ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  container: {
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
    height: 52,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryFaded,
  },
  inputError: {
    borderColor: colors.error,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: colors.text,
    height: '100%',
  },
  error: {
    ...Typography.caption,
    color: colors.error,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
});

