import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';

interface BarChartComponentProps {
  title: string;
  labels: string[];
  datasets: {
    data: number[];
    color?: string;
  }[];
  subtitle?: string;
  currencySymbol?: string;
}

export const BarChartComponent: React.FC<BarChartComponentProps> = ({
  title,
  labels,
  datasets,
  subtitle,
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const screenWidth = Dimensions.get('window').width;

  if (labels.length === 0) {
    return (
      <View style={[styles.card, Shadow.sm]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.empty}>No data available</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, Shadow.sm]}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <BarChart
        data={{
          labels,
          datasets: datasets.map((ds) => ({ data: ds.data })),
        }}
        width={screenWidth - 64}
        height={220}
        yAxisLabel={currencySymbol}
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: colors.card,
          backgroundGradientFrom: colors.card,
          backgroundGradientTo: colors.card,
          decimalPlaces: 0,
          color: (opacity = 1) => colors.primary,
          labelColor: () => colors.textSecondary,
          style: { borderRadius: 16 },
          barPercentage: 0.6,
          propsForBackgroundLines: {
            strokeDasharray: '5,5',
            stroke: colors.borderLight,
          },
        }}
        style={styles.chart}
        showValuesOnTopOfBars
      />
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.h4,
    color: colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.caption,
    color: colors.textMuted,
    marginBottom: Spacing.md,
  },
  chart: {
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
  },
  empty: {
    ...Typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    padding: Spacing.xxl,
  },
});

