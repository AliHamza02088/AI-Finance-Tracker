import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { AuthStackParamList } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { FormInput } from '../../components/inputs/FormInput';
import { PrimaryButton } from '../../components/buttons/PrimaryButton';

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotForm = { email: string };
type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;
};

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const { forgotPassword, isLoading, error, clearError } = useAuthStore();
  const [sent, setSent] = useState(false);
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotForm) => {
    clearError();
    const success = await forgotPassword(data.email);
    if (success) setSent(true);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradient.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reset Password</Text>
        <Text style={styles.headerSubtitle}>We'll send you a reset link</Text>
        <View style={[styles.circle, styles.circle1]} />
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.formWrapper}
      >
        <View style={[styles.card, Shadow.lg]}>
          {sent ? (
            <View style={styles.successContainer}>
              <View style={styles.successIcon}>
                <MaterialCommunityIcons name="check-circle" size={48} color={colors.success} />
              </View>
              <Text style={styles.successTitle}>Email Sent!</Text>
              <Text style={styles.successText}>
                Check your inbox for the password reset link. It may take a few minutes to arrive.
              </Text>
              <PrimaryButton
                title="Back to Login"
                onPress={() => navigation.navigate('Login')}
                variant="secondary"
                style={{ marginTop: Spacing.xl }}
              />
            </View>
          ) : (
            <>
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons name="lock-reset" size={40} color={colors.primary} />
              </View>
              <Text style={styles.description}>
                Enter the email address associated with your account and we'll send you a link to reset your password.
              </Text>

              <FormInput
                control={control}
                name="email"
                label="Email Address"
                icon="email-outline"
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email?.message}
              />

              {error && (
                <View style={styles.errorBanner}>
                  <MaterialCommunityIcons name="alert-circle" size={18} color={colors.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <PrimaryButton
                title="Send Reset Link"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                size="lg"
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 50,
    paddingHorizontal: Spacing.xxl,
    overflow: 'hidden',
    position: 'relative',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    ...Typography.h1,
    color: '#FFF',
  },
  headerSubtitle: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.xs,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  circle1: {
    width: 140,
    height: 140,
    top: -20,
    right: -30,
  },
  formWrapper: {
    flex: 1,
    marginTop: -30,
    paddingHorizontal: Spacing.xl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xxl,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  description: {
    ...Typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
    lineHeight: 22,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  errorText: {
    ...Typography.bodySmall,
    color: colors.error,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  successContainer: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.successLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  successTitle: {
    ...Typography.h3,
    color: colors.text,
    marginBottom: Spacing.sm,
  },
  successText: {
    ...Typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
