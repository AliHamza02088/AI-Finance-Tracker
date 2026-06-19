import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { PieChart as RNPieChart } from 'react-native-chart-kit';
import { Colors, Typography, Spacing, BorderRadius, Shadow, useTheme } from '../../theme';

interface PieChartData {
  name: string;
  amount: number;
  color: string;
}

interface PieChartComponentProps {
  title: string;
  data: PieChartData[];
  currencySymbol?: string;
}

export const PieChartComponent: React.FC<PieChartComponentProps> = ({
  title,
  data,
  currencySymbol = '$',
}) => {
  const colors = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const screenWidth = Dimensions.get('window').width;
  
  // Better sizing for mobile screens
  const availableWidth = screenWidth - 64; // 32px padding on each side
  const chartSize = Math.min(availableWidth, 280); // Max 280px width

  if (data.length === 0) {
    return (
      <View style={[styles.card, Shadow.sm]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.empty}>No data available</Text>
      </View>
    );
  }

  const total = data.reduce((sum, d) => sum + d.amount, 0);

  const chartData = data.slice(0, 5).map((d) => ({
    name: d.name.length > 12 ? d.name.substring(0, 12) : d.name,
    population: d.amount,
    color: d.color,
    legendFontColor: colors.textSecondary,
    legendFontSize: 10,
  }));

  return (
    <View style={[styles.card, Shadow.sm]}>
      <Text style={styles.title}>{title}</Text>
      
      {/* Chart Container - Centered */}
      <View style={styles.chartWrapper}>
        <RNPieChart
          data={chartData}
          width={chartSize}
          height={220}
          chartConfig={{
            color: () => colors.primary,
            labelColor: () => colors.textSecondary,
            propsForLabels: {
              fontSize: 10,
            },
          }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="0"
          absolute={false}
        />
      </View>

      {/* Legend - Scrollable if needed */}
      <ScrollView 
        style={styles.legendScroll}
        scrollEnabled={data.length > 5}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.legend}>
          {data.map((item) => (
            <View key={item.name} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <View style={styles.legendTextContainer}>
                <Text style={styles.legendText} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.legendAmount} numberOfLines={1}>
                  {currencySymbol}{item.amount.toLocaleString()} ({((item.amount / total) * 100).toFixed(0)}%)
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    maxHeight: 500,
  },
  title: {
    ...Typography.h4,
    color: colors.text,
    marginBottom: Spacing.md,
  },
  empty: {
    ...Typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    padding: Spacing.xl,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.sm,
  },
  legendScroll: {
    maxHeight: 150,
  },
  legend: {
    marginTop: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    paddingRight: Spacing.sm,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.sm,
    flexShrink: 0,
  },
  legendTextContainer: {
    flex: 1,
    minWidth: 0, // This allows text truncation to work properly
  },
  legendText: {
    ...Typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  legendAmount: {
    ...Typography.bodySmallMedium,
    color: colors.textSecondary,
    fontSize: 11,
  },
});

