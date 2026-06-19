import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { useAuthStore } from '../../store/authStore';
import { GradientHeader } from '../../components/common/GradientHeader';
import { SelectInput } from '../../components/inputs/SelectInput';
import { LANGUAGES, CURRENCIES } from '../../constants';

type SettingsNavigationProp = DrawerNavigationProp<DrawerParamList, 'Settings'>;

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsNavigationProp>();
  const { updateProfile } = useAuthStore();
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const {
    darkMode,
    notifications,
    language,
    currency,
    privacyMode,
    biometricLock,
    loadSettings,
    updateSetting,
    resetSettings,
  } = useSettingsStore();

  useEffect(() => {
    loadSettings();
  }, []);

  const languageOptions = LANGUAGES.map((l) => ({
    label: l.name,
    value: l.code,
  }));

  const currencyOptions = CURRENCIES.map((c) => ({
    label: `${c.name} (${c.symbol})`,
    value: c.code,
  }));

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to revert all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetSettings();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Settings"
        subtitle="App Preferences"
        leftIcon="menu"
        onLeftPress={() => navigation.openDrawer()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Appearance Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={[styles.card, Shadow.sm]}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBg, { backgroundColor: colors.primary + '15' }]}>
                  <MaterialCommunityIcons name="weather-night" size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Dark Theme</Text>
                  <Text style={styles.settingDesc}>Use low-light interface layout</Text>
                </View>
              </View>
              <Switch
                value={darkMode}
                onValueChange={(val) => updateSetting('darkMode', val)}
                trackColor={{ false: colors.border, true: colors.primaryLight }}
                thumbColor={darkMode ? colors.primary : '#FFF'}
              />
            </View>
          </View>
        </View>

        {/* Security & Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security & Notifications</Text>
          <View style={[styles.card, Shadow.sm]}>
            {/* Notification Switch */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBg, { backgroundColor: colors.income + '15' }]}>
                  <MaterialCommunityIcons name="bell-outline" size={20} color={colors.income} />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Push Notifications</Text>
                  <Text style={styles.settingDesc}>Receive savings tips and budget alerts</Text>
                </View>
              </View>
              <Switch
                value={notifications}
                onValueChange={(val) => updateSetting('notifications', val)}
                trackColor={{ false: colors.border, true: colors.income }}
                thumbColor={notifications ? colors.income : '#FFF'}
              />
            </View>

            <View style={styles.divider} />

            {/* Privacy Switch */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBg, { backgroundColor: colors.expense + '15' }]}>
                  <MaterialCommunityIcons name="eye-off-outline" size={20} color={colors.expense} />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Privacy Masking</Text>
                  <Text style={styles.settingDesc}>Hide values in background mode</Text>
                </View>
              </View>
              <Switch
                value={privacyMode}
                onValueChange={(val) => updateSetting('privacyMode', val)}
                trackColor={{ false: colors.border, true: colors.expense }}
                thumbColor={privacyMode ? colors.expense : '#FFF'}
              />
            </View>

            <View style={styles.divider} />

            {/* Biometric Switch */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBg, { backgroundColor: colors.secondary + '15' }]}>
                  <MaterialCommunityIcons name="fingerprint" size={20} color={colors.secondary} />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Biometric Lock</Text>
                  <Text style={styles.settingDesc}>Authenticate on application startup</Text>
                </View>
              </View>
              <Switch
                value={biometricLock}
                onValueChange={(val) => updateSetting('biometricLock', val)}
                trackColor={{ false: colors.border, true: colors.secondary }}
                thumbColor={biometricLock ? colors.secondary : '#FFF'}
              />
            </View>
          </View>
        </View>

        {/* Regional Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localization</Text>
          <View style={[styles.card, Shadow.sm]}>
            <SelectInput
              label="App Language"
              options={languageOptions}
              value={language}
              onChange={(val) => updateSetting('language', val)}
              placeholder="Select Language"
            />
            <SelectInput
              label="Reporting Currency"
              options={currencyOptions}
              value={currency}
              onChange={async (val) => {
                await updateSetting('currency', val);
                await updateProfile({ currency: val }); // Keep currency synced with profile
              }}
              placeholder="Select Currency"
            />
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[styles.resetBtn, Shadow.sm]}
            onPress={handleResetSettings}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="refresh" size={20} color={colors.error} />
            <Text style={styles.resetText}>Reset to Defaults</Text>
          </TouchableOpacity>
        </View>

        {/* About App Info */}
        <View style={styles.aboutContainer}>
          <Text style={styles.aboutTitle}>Antigravity Finance Tracker</Text>
          <Text style={styles.aboutVersion}>Version 1.0.0 (Build 42)</Text>
          <Text style={styles.aboutCredits}>© 2026 Antigravity. All Rights Reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    color: colors.text,
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTitle: {
    ...Typography.bodySmallMedium,
    color: colors.text,
  },
  settingDesc: {
    ...Typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: Spacing.md,
  },
  actionSection: {
    marginBottom: Spacing.xxl,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1.5,
    borderColor: colors.error + '40',
    gap: Spacing.sm,
  },
  resetText: {
    ...Typography.bodySmallMedium,
    color: colors.error,
  },
  aboutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: 4,
  },
  aboutTitle: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
  },
  aboutVersion: {
    ...Typography.caption,
    color: colors.textMuted,
  },
  aboutCredits: {
    ...Typography.caption,
    color: colors.textMuted,
  },
});
