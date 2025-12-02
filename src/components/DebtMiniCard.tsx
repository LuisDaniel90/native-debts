import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Debt } from '../types';
import { formatCurrency, formatDateShort } from '../utils/format';

interface DebtMiniCardProps {
  debt: Debt;
  onPress: () => void;
}

export const DebtMiniCard: React.FC<DebtMiniCardProps> = ({ debt, onPress }) => {
  const isOwed = debt.type === 'owe';
  const progress = ((debt.originalAmount - debt.currentBalance) / debt.originalAmount) * 100;
  const isPaid = debt.currentBalance === 0;
  const hasDueDate = debt.dueDate;
  const isOverdue = hasDueDate && new Date(debt.dueDate!) < new Date() && !isPaid;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.indicator, { backgroundColor: isOwed ? '#EF4444' : '#10B981' }]} />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.description} numberOfLines={1}>{debt.description}</Text>
          {isPaid && (
            <View style={styles.paidBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#10B981" />
              <Text style={styles.paidText}>Pagado</Text>
            </View>
          )}
        </View>

        <View style={styles.badges}>
          <View style={[styles.typeBadge, { backgroundColor: isOwed ? '#FEE2E2' : '#D1FAE5' }]}>
            <Text style={[styles.typeBadgeText, { color: isOwed ? '#EF4444' : '#059669' }]}>
              {isOwed ? 'Debo' : 'Me debe'}
            </Text>
          </View>

          {hasDueDate && (
            <View style={[styles.dateBadge, isOverdue && styles.overdueBadge]}>
              <Ionicons name="calendar-outline" size={12} color={isOverdue ? '#EF4444' : '#9CA3AF'} />
              <Text style={[styles.dateText, isOverdue && styles.overdueText]}>
                {formatDateShort(debt.dueDate!)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.amounts}>
            <Text style={styles.currentAmount}>{formatCurrency(debt.currentBalance)}</Text>
            <Text style={styles.originalAmount}>de {formatCurrency(debt.originalAmount)}</Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[
                styles.progressFill,
                { width: `${progress}%`, backgroundColor: isOwed ? '#EF4444' : '#10B981' }
              ]} />
            </View>
            <Text style={styles.progressText}>{progress.toFixed(0)}%</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#D1D5DB" style={styles.chevron} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  indicator: {
    width: 4,
    alignSelf: 'stretch',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  paidText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overdueBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  overdueText: {
    color: '#EF4444',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  currentAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  originalAmount: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    width: 56,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#9CA3AF',
    width: 32,
    textAlign: 'right',
  },
  chevron: {
    marginRight: 12,
  },
});
