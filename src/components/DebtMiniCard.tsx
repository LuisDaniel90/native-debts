import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Debt } from '../types';
import { colors, fontSize, borderRadius, spacing, shadows } from '../theme';
import { formatCurrency, formatDateShort } from '../utils/format';

interface DebtMiniCardProps {
  debt: Debt;
  onPress: () => void;
}

export const DebtMiniCard: React.FC<DebtMiniCardProps> = ({ debt, onPress }) => {
  const isOwed = debt.type === 'owe';
  const gradientColors = isOwed ? colors.gradientDanger : colors.gradientSuccess;
  const statusColor = isOwed ? colors.danger : colors.success;
  const statusText = isOwed ? 'Debo' : 'Me debe';

  const progress = ((debt.originalAmount - debt.currentBalance) / debt.originalAmount) * 100;
  const isPaid = debt.currentBalance === 0;

  const hasDueDate = debt.dueDate;
  const isOverdue = hasDueDate && new Date(debt.dueDate!) < new Date() && !isPaid;

  return (
    <TouchableOpacity
      style={[styles.container, shadows.small]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.indicator}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.description} numberOfLines={1}>
              {debt.description}
            </Text>
            {isPaid && (
              <View style={styles.paidBadge}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={styles.paidText}>Pagado</Text>
              </View>
            )}
          </View>

          <View style={styles.badges}>
            <View style={[styles.typeBadge, { backgroundColor: statusColor + '20' }]}>
              <Text style={[styles.typeBadgeText, { color: statusColor }]}>
                {statusText}
              </Text>
            </View>

            {hasDueDate && (
              <View style={[
                styles.dueBadge,
                isOverdue && styles.overdueBadge
              ]}>
                <Ionicons
                  name="calendar-outline"
                  size={12}
                  color={isOverdue ? colors.danger : colors.textMuted}
                />
                <Text style={[
                  styles.dueText,
                  isOverdue && styles.overdueText
                ]}>
                  {formatDateShort(debt.dueDate!)}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.amountSection}>
            <Text style={styles.currentBalance}>
              {formatCurrency(debt.currentBalance)}
            </Text>
            <Text style={styles.originalAmount}>
              de {formatCurrency(debt.originalAmount)}
            </Text>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${progress}%` }]}
              />
            </View>
            <Text style={styles.progressText}>{progress.toFixed(0)}%</Text>
          </View>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color={colors.textLight}
        style={styles.chevron}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  indicator: {
    width: 4,
    alignSelf: 'stretch',
  },
  content: {
    flex: 1,
    padding: spacing.md,
  },
  header: {
    marginBottom: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: spacing.sm,
  },
  paidText: {
    fontSize: fontSize.xs,
    color: colors.success,
    fontWeight: '500',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  typeBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overdueBadge: {
    backgroundColor: colors.danger + '10',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  dueText: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  overdueText: {
    color: colors.danger,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amountSection: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  currentBalance: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  originalAmount: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressBar: {
    width: 60,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  progressText: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    width: 32,
    textAlign: 'right',
  },
  chevron: {
    marginRight: spacing.sm,
  },
});
