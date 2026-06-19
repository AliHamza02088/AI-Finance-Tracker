import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, useTheme } from '../theme';
import { DrawerParamList } from '../types';
import { useAuthStore } from '../store/authStore';
import { useFinanceStore } from '../store/financeStore';

// Screens
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { IncomeScreen } from '../screens/income/IncomeScreen';
import { ExpensesScreen } from '../screens/expenses/ExpensesScreen';
import { BudgetScreen } from '../screens/budget/BudgetScreen';
import { SavingsScreen } from '../screens/savings/SavingsScreen';
import { AnalyticsScreen } from '../screens/analytics/AnalyticsScreen';
import { AIInsightsScreen } from '../screens/ai/AIInsightsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { PaymentScreen } from '../screens/payment/PaymentScreen';

const Drawer = createDrawerNavigator<DrawerParamList>();

type DrawerItem = {
  name: keyof DrawerParamList;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
};

const drawerItems: DrawerItem[] = [
  { name: 'Dashboard', label: 'Dashboard', icon: 'view-dashboard' },
  { name: 'Income', label: 'Income', icon: 'arrow-down-circle' },
  { name: 'Expenses', label: 'Expenses', icon: 'arrow-up-circle' },
  { name: 'Budget', label: 'Budget', icon: 'calculator-variant' },
  { name: 'Savings', label: 'Savings', icon: 'piggy-bank' },
  { name: 'Analytics', label: 'Analytics', icon: 'chart-bar' },
  { name: 'AIInsights', label: 'AI Insights', icon: 'robot' },
  { name: 'Payment', label: 'Payments', icon: 'credit-card' },
  { name: 'Profile', label: 'Profile', icon: 'account-circle' },
  { name: 'Settings', label: 'Settings', icon: 'cog' },
];

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { user, logout } = useAuthStore();
  const { clearData } = useFinanceStore();
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const currentRoute = props.state.routes[props.state.index].name;

  const handleLogout = async () => {
    await clearData();
    await logout();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={styles.drawerContainer}>
      {/* Header */}
      <LinearGradient
        colors={colors.gradient.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.drawerHeader}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user ? getInitials(user.fullName) : 'U'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.fullName || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>
      </LinearGradient>

      {/* Menu Items */}
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.menuContent}
        showsVerticalScrollIndicator={false}
      >
        {drawerItems.map((item) => {
          const isActive = currentRoute === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() => props.navigation.navigate(item.name)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name={item.icon}
                size={22}
                color={isActive ? colors.primary : colors.textSecondary}
              />
              <Text style={[styles.menuLabel, isActive && styles.menuLabelActive]}>
                {item.label}
              </Text>
              {isActive && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </DrawerContentScrollView>

      {/* Logout */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <MaterialCommunityIcons name="logout" size={22} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export const DrawerNavigator: React.FC = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: 300,
          backgroundColor: 'transparent',
        },
        overlayColor: 'rgba(0,0,0,0.4)',
      }}
    >
      <Drawer.Screen name="Dashboard" component={DashboardScreen} />
      <Drawer.Screen name="Income" component={IncomeScreen} />
      <Drawer.Screen name="Expenses" component={ExpensesScreen} />
      <Drawer.Screen name="Budget" component={BudgetScreen} />
      <Drawer.Screen name="Savings" component={SavingsScreen} />
      <Drawer.Screen name="Analytics" component={AnalyticsScreen} />
      <Drawer.Screen name="AIInsights" component={AIInsightsScreen} />
      <Drawer.Screen name="Payment" component={PaymentScreen} />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopRightRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    overflow: 'hidden',
  },
  drawerHeader: {
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    ...Typography.h3,
    color: '#FFF',
  },
  userName: {
    ...Typography.bodySemiBold,
    color: '#FFF',
  },
  userEmail: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  menuContent: {
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xxs,
    position: 'relative',
  },
  menuItemActive: {
    backgroundColor: colors.primaryFaded,
  },
  menuLabel: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
    marginLeft: Spacing.lg,
    flex: 1,
  },
  menuLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  activeIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: colors.primary,
    position: 'absolute',
    right: 0,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    padding: Spacing.lg,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  logoutText: {
    ...Typography.bodySmallMedium,
    color: colors.error,
    marginLeft: Spacing.lg,
  },
});

