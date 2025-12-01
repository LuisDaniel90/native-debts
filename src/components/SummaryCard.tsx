import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, borderRadius, spacing, shadows } from '../theme';
import { formatCurrency } from '../utils/format';

interface SummaryCardProps {
  totalOwed: number;
  totalLent: number;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ totalOwed, totalLent }) => {
  const balance = totalLent - totalOwed;
  const isPositive = balance >= 0;

  return (
    <LinearGradient
      colors={colors.gradientPrimary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, shadows.large]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Resumen General</Text>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Balance</Text>
          <Text style={styles.balanceValue}>
            {isPositive ? '+' : ''}{formatCurrency(balance)}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.item}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={colors.gradientDanger}
              style={styles.iconBg}
            >
              <Ionicons name="arrow-up" size={18} color={colors.white} />
            </LinearGradient>
          </View>
          <View style={styles.itemInfo}>
            <Text style={styles.itemLabel}>Debo</Text>
            <Text style={styles.itemValue}>{formatCurrency(totalOwed)}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.item}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={colors.gradientSuccess}
              style={styles.iconBg}
            >
              <Ionicons name="arrow-down" size={18} color={colors.white} />
            </LinearGradient>
          </View>
          <View style={styles.itemInfo}>
            <Text style={styles.itemLabel}>Me deben</Text>
            <Text style={styles.itemValue}>{formatCurrency(totalLent)}</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize.md,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  balanceContainer: {
    alignItems: 'flex-end',
  },
  balanceLabel: {
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 2,
  },
  balanceValue: {
    fontSize: fontSize.xxl,
    color: colors.white,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: spacing.sm,
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemLabel: {
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 2,
  },
  itemValue: {
    fontSize: fontSize.lg,
    color: colors.white,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: spacing.md,
  },
});
