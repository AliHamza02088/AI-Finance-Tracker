import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Image, Modal } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList, User } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { GradientHeader } from '../../components/common/GradientHeader';
import { PrimaryButton } from '../../components/buttons/PrimaryButton';
import { SelectInput } from '../../components/inputs/SelectInput';
import { CURRENCIES } from '../../constants';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
];

type ProfileNavigationProp = DrawerNavigationProp<DrawerParamList, 'Profile'>;

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileNavigationProp>();
  const { user, updateProfile } = useAuthStore();
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currency, setCurrency] = useState(user?.currency || 'USD');
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const currencyOptions = CURRENCIES.map((c) => ({
    label: `${c.name} (${c.symbol})`,
    value: c.code,
  }));

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert('Validation Error', 'Full Name is required');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    setSuccessMsg(null);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        currency,
      });
      await useSettingsStore.getState().updateSetting('currency', currency);
      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAvatar = async (avatarUrl: string) => {
    setAvatarLoading(true);
    setAvatarModalVisible(false);
    setSuccessMsg(null);
    try {
      await updateProfile({ avatar: avatarUrl });
      setSuccessMsg('Profile picture updated successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      Alert.alert('Error', 'Failed to update avatar image');
    } finally {
      setAvatarLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Profile"
        subtitle="Manage Personal Details"
        leftIcon="menu"
        onLeftPress={() => navigation.openDrawer()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar Card */}
        <View style={[styles.avatarCard, Shadow.sm]}>
          <TouchableOpacity
            style={[styles.avatarCircle, { backgroundColor: colors.primary }]}
            onPress={() => setAvatarModalVisible(true)}
            activeOpacity={0.9}
            disabled={avatarLoading}
          >
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitials}>
                {user ? getInitials(fullName || user.fullName) : 'U'}
              </Text>
            )}
            <View style={styles.editAvatarBtn}>
              <MaterialCommunityIcons name="camera" size={16} color="#FFF" />
            </View>
          </TouchableOpacity>
          <Text style={styles.profileName}>{user?.fullName || 'User'}</Text>
          <Text style={styles.profileEmail}>{user?.email || ''}</Text>
        </View>

        {/* Success Alert Banner */}
        {successMsg && (
          <View style={styles.successBanner}>
            <MaterialCommunityIcons name="check-circle" size={20} color={colors.income} />
            <Text style={styles.successText}>{successMsg}</Text>
          </View>
        )}

        {/* Profile details form */}
        <View style={[styles.formCard, Shadow.sm]}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>Basic Information</Text>
            {!isEditing && (
              <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editToggleBtn}>
                <MaterialCommunityIcons name="pencil" size={18} color={colors.primary} />
                <Text style={styles.editToggleText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Full Name field */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <MaterialCommunityIcons name="account" size={20} color={colors.textMuted} style={styles.fieldIcon} />
              <TextInput
                style={styles.textInput}
                value={fullName}
                onChangeText={setFullName}
                editable={isEditing}
                placeholder="Full Name"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>

          {/* Email Address field */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <MaterialCommunityIcons name="email" size={20} color={colors.textMuted} style={styles.fieldIcon} />
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                editable={isEditing}
                placeholder="Email Address"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Currency preferences */}
          <SelectInput
            label="Preferred Currency"
            options={currencyOptions}
            value={currency}
            onChange={async (val) => {
              setCurrency(val);
              if (!isEditing) {
                // If not editing other info, update currency directly
                await updateProfile({ currency: val });
                await useSettingsStore.getState().updateSetting('currency', val);
              }
            }}
            placeholder="Select Preferred Currency"
          />

          {isEditing && (
            <View style={styles.actionRow}>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => {
                  setFullName(user?.fullName || '');
                  setEmail(user?.email || '');
                  setCurrency(user?.currency || 'USD');
                  setIsEditing(false);
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton 
                title="Save Changes" 
                onPress={handleSave} 
                loading={loading}
                style={styles.saveBtn} 
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Avatar Presets Selection Modal */}
      <Modal
        visible={avatarModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAvatarModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setAvatarModalVisible(false)}
        >
          <View style={[styles.avatarModalContent, Shadow.xl]}>
            <Text style={styles.modalHeaderTitle}>Select Profile Picture</Text>
            <View style={styles.avatarGrid}>
              {AVATAR_PRESETS.map((url, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.avatarGridItem}
                  onPress={() => handleSelectAvatar(url)}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri: url }} style={styles.presetAvatarImage} />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.closeModalBtn}
              onPress={() => setAvatarModalVisible(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.closeModalText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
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
  avatarCard: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarInitials: {
    ...Typography.h1,
    color: '#FFF',
    fontSize: 36,
  },
  editAvatarBtn: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  profileName: {
    ...Typography.h3,
    color: colors.text,
  },
  profileEmail: {
    ...Typography.bodySmall,
    color: colors.textMuted,
    marginTop: 2,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.incomeBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  successText: {
    ...Typography.bodySmallMedium,
    color: colors.income,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  formTitle: {
    ...Typography.h4,
    color: colors.text,
  },
  editToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editToggleText: {
    ...Typography.bodySmallMedium,
    color: colors.primary,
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
  disabledInput: {
    backgroundColor: colors.background,
    borderColor: colors.borderLight,
  },
  fieldIcon: {
    marginRight: Spacing.md,
  },
  textInput: {
    flex: 1,
    ...Typography.body,
    color: colors.text,
    height: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    height: 50,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
  },
  saveBtn: {
    flex: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  avatarModalContent: {
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  modalHeaderTitle: {
    ...Typography.h4,
    color: colors.text,
    marginBottom: Spacing.lg,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  avatarGridItem: {
    borderRadius: 40,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetAvatarImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  closeModalBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    width: '100%',
    alignItems: 'center',
  },
  closeModalText: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
  },
});

