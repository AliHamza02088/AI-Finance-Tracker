import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../../theme';

export const SplashScreen: React.FC = () => {
  return (
    <LinearGradient
      colors={Colors.gradient.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.logoContainer}>
        <View style={styles.iconBg}>
          <MaterialCommunityIcons name="wallet" size={48} color={Colors.primary} />
        </View>
      </View>
      <Text style={styles.title}>AI Finance</Text>
      <Text style={styles.subtitle}>Smart Money Management</Text>
      <ActivityIndicator color="#FFF" size="large" style={styles.loader} />

      {/* Decorative elements */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  logoContainer: {
    marginBottom: Spacing.xl,
  },
  iconBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    ...Typography.h1,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  subtitle: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.xs,
  },
  loader: {
    marginTop: Spacing.xxxl,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  circle1: {
    width: 200,
    height: 200,
    top: -50,
    right: -50,
  },
  circle2: {
    width: 150,
    height: 150,
    bottom: 100,
    left: -40,
  },
  circle3: {
    width: 100,
    height: 100,
    bottom: -20,
    right: 60,
  },
});
