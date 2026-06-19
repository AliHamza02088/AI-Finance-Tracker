import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';
import { DrawerParamList, AIInsight } from '../../types';
import { useFinanceStore } from '../../store/financeStore';
import { GradientHeader } from '../../components/common/GradientHeader';
import { getAIInsights } from '../../services/ai';
import { PrimaryButton } from '../../components/buttons/PrimaryButton';
import { EmptyState } from '../../components/common/EmptyState';

type AIInsightsNavigationProp = DrawerNavigationProp<DrawerParamList, 'AIInsights'>;

export const AIInsightsScreen: React.FC = () => {
  const navigation = useNavigation<AIInsightsNavigationProp>();
  const { transactions } = useFinanceStore();
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (transactions.length === 0) {
      setError('You need to add transactions before the AI can analyze your data.');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await getAIInsights(transactions);
      setInsights(data);
    } catch (e) {
      setError('Failed to contact AI Engine. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: string): keyof typeof MaterialCommunityIcons.glyphMap => {
    switch (type) {
      case 'saving_tip':
        return 'piggy-bank';
      case 'expense_analysis':
        return 'chart-pie';
      case 'budget_suggestion':
        return 'calculator';
      case 'monthly_insight':
        return 'chart-timeline-variant';
      case 'investment_note':
        return 'chart-line';
      default:
        return 'robot';
    }
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        title="AI Insights"
        subtitle="Intelligent Finance Advisor"
        leftIcon="menu"
        onLeftPress={() => navigation.openDrawer()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Intro Card */}
        <View style={[styles.introCard, Shadow.sm]}>
          <View style={styles.introHeader}>
            <View style={[styles.avatarBg, { backgroundColor: colors.primary + '15' }]}>
              <MaterialCommunityIcons name="robot" size={32} color={colors.primary} />
            </View>
            <View style={styles.introTextSec}>
              <Text style={styles.introTitle}>Meet Antigravity Advisor</Text>
              <Text style={styles.introDesc}>
                Our AI analyzes your spending habits, monthly budgets, and savings rate to offer personalized optimization suggestions.
              </Text>
            </View>
          </View>
          
          {!loading && (
            <PrimaryButton
              title={insights.length > 0 ? "Re-Analyze My Finances" : "Analyze My Finances"}
              onPress={handleAnalyze}
              style={styles.analyzeBtn}
            />
          )}
        </View>

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Running transaction analytics...</Text>
            <Text style={styles.loadingSubtext}>This takes about a moment</Text>
          </View>
        )}

        {/* Error State */}
        {error && !loading && (
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={handleAnalyze}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Insights Results */}
        {!loading && !error && insights.length > 0 && (
          <View style={styles.insightsList}>
            <Text style={styles.resultsHeader}>Analysis Results</Text>
            
            {insights.map((item) => (
              <View key={item.id} style={[styles.insightCard, Shadow.sm, { borderLeftColor: item.color }]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.cardIconBg, { backgroundColor: item.color + '15' }]}>
                    <MaterialCommunityIcons name={getInsightIcon(item.type)} size={22} color={item.color} />
                  </View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                </View>
                <Text style={styles.cardDesc}>{item.description}</Text>
              </View>
            ))}

            {/* Disclaimer Alert */}
            <View style={styles.disclaimerContainer}>
              <MaterialCommunityIcons name="information" size={18} color={colors.textMuted} />
              <Text style={styles.disclaimerText}>
                Insights are generated through heuristic analysis. They do not constitute official financial, legal, or investment advice.
              </Text>
            </View>
          </View>
        )}

        {/* Empty State */}
        {!loading && !error && insights.length === 0 && (
          <View style={styles.emptyContainer}>
            <EmptyState
              title="Ready for Analysis"
              subtitle="Tap 'Analyze My Finances' to discover savings tips, leaks, and budgets suggestions."
              icon="brain"
            />
          </View>
        )}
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
  introCard: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  introHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  avatarBg: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  introTextSec: {
    flex: 1,
  },
  introTitle: {
    ...Typography.h3,
    color: colors.text,
    marginBottom: Spacing.xxs,
  },
  introDesc: {
    ...Typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  analyzeBtn: {
    marginTop: Spacing.xs,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    marginVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  loadingText: {
    ...Typography.bodySemiBold,
    color: colors.text,
    marginTop: Spacing.md,
  },
  loadingSubtext: {
    ...Typography.caption,
    color: colors.textMuted,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    marginVertical: Spacing.md,
    gap: Spacing.md,
  },
  errorText: {
    ...Typography.bodySmallMedium,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: colors.primary,
    borderRadius: BorderRadius.lg,
  },
  retryText: {
    ...Typography.bodySmallMedium,
    color: '#FFF',
  },
  insightsList: {
    gap: Spacing.md,
  },
  resultsHeader: {
    ...Typography.h4,
    color: colors.text,
    marginBottom: Spacing.xs,
  },
  insightCard: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    borderLeftWidth: 5,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  cardIconBg: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    ...Typography.bodySemiBold,
    color: colors.text,
    flex: 1,
  },
  cardDesc: {
    ...Typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  disclaimerContainer: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: 'transparent',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  disclaimerText: {
    ...Typography.caption,
    color: colors.textMuted,
    flex: 1,
    lineHeight: 16,
  },
  emptyContainer: {
    marginVertical: Spacing.xl,
  },
});
