import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';

interface LineChartComponentProps {
  title: string;
  labels: string[];
  datasets: {
    data: number[];
    color: string;
    label: string;
  }[];
  subtitle?: string;
  currencySymbol?: string;
}

export const LineChartComponent: React.FC<LineChartComponentProps> = ({
  title,
  labels,
  datasets,
  subtitle,
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const screenWidth = Dimensions.get('window').width;

  if (labels.length === 0 || datasets.length === 0) {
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
      
      {/* Legend */}
      <View style={styles.legend}>
        {datasets.map((ds) => (
          <View key={ds.label} style={styles.legendItem}>
            <View style={[styles.legendLine, { backgroundColor: ds.color }]} />
            <Text style={styles.legendText}>{ds.label}</Text>
          </View>
        ))}
      </View>

      <LineChart
        data={{
          labels,
          datasets: datasets.map((ds) => ({
            data: ds.data.length > 0 ? ds.data : [0],
            color: (opacity = 1) => ds.color,
            strokeWidth: 2,
          })),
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
          propsForDots: {
            r: '4',
            strokeWidth: '2',
          },
          propsForBackgroundLines: {
            strokeDasharray: '5,5',
            stroke: colors.borderLight,
          },
        }}
        bezier
        style={styles.chart}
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
    marginBottom: Spacing.sm,
  },
  legend: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendLine: {
    width: 16,
    height: 3,
    borderRadius: 2,
    marginRight: Spacing.xs,
  },
  legendText: {
    ...Typography.caption,
    color: colors.textSecondary,
  },
  chart: {
    borderRadius: BorderRadius.lg,
  },
  empty: {
    ...Typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    padding: Spacing.xxl,
  },
});

