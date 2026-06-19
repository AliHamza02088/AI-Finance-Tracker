import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../theme';

interface WelcomeCardProps {
  userName: string;
  greeting?: string;
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({ userName, greeting }) => {
  const getGreeting = (): string => {
    if (greeting) return greeting;
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <LinearGradient
      colors={Colors.gradient.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, Shadow.lg]}
    >
      <View style={styles.content}>
        <View style={styles.textSection}>
          <Text style={styles.greeting}>{getGreeting()},</Text>
          <Text style={styles.name}>{userName} 👋</Text>
          <Text style={styles.subtitle}>Here's your financial overview</Text>
        </View>
        <View style={styles.iconSection}>
          <View style={styles.iconBg}>
            <MaterialCommunityIcons name="wallet" size={32} color={Colors.primary} />
          </View>
        </View>
      </View>

      {/* Decorative circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  textSection: {
    flex: 1,
  },
  greeting: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.8)',
  },
  name: {
    ...Typography.h2,
    color: '#FFFFFF',
    marginTop: Spacing.xxs,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.xs,
  },
  iconSection: {
    marginLeft: Spacing.md,
  },
  iconBg: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  circle1: {
    width: 120,
    height: 120,
    top: -30,
    right: -20,
  },
  circle2: {
    width: 80,
    height: 80,
    bottom: -20,
    left: 40,
  },
});
