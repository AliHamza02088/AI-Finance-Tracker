import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';

interface StatCardProps {
  title: string;
  value: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  gradient?: readonly [string, string, ...string[]];
  subtitle?: string;
  isLarge?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  gradient,
  subtitle,
  isLarge = false,
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  if (gradient) {
    return (
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, isLarge && styles.cardLarge, Shadow.md]}
      >
        <View style={styles.iconContainer}>
          <View style={[styles.iconBg, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <MaterialCommunityIcons name={icon} size={isLarge ? 28 : 22} color="#FFF" />
          </View>
        </View>
        <Text style={[styles.title, { color: 'rgba(255,255,255,0.8)' }]}>{title}</Text>
        <Text style={[isLarge ? styles.valueLarge : styles.value, { color: '#FFF' }]}>{value}</Text>
        {subtitle && <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>{subtitle}</Text>}
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.card, isLarge && styles.cardLarge, Shadow.sm, { backgroundColor: colors.card }]}>
      <View style={styles.iconContainer}>
        <View style={[styles.iconBg, { backgroundColor: color + '15' }]}>
          <MaterialCommunityIcons name={icon} size={isLarge ? 28 : 22} color={color} />
        </View>
      </View>
      <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
      <Text style={[isLarge ? styles.valueLarge : styles.value, { color: colors.text }]}>{value}</Text>
      {subtitle && <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>}
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    minWidth: 100,
  },
  cardLarge: {
    padding: Spacing.xl,
  },
  iconContainer: {
    marginBottom: Spacing.sm,
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...Typography.captionMedium,
    marginBottom: Spacing.xs,
  },
  value: {
    ...Typography.numberSmall,
  },
  valueLarge: {
    ...Typography.number,
  },
  subtitle: {
    ...Typography.caption,
    marginTop: Spacing.xxs,
  },
});

