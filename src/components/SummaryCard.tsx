import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency } from '../utils/format';

interface SummaryCardProps {
  totalOwed: number;
  totalLent: number;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ totalOwed, totalLent }) => {
  const balance = totalLent - totalOwed;
  const isPositive = balance >= 0;

  return (
    <View style={styles.container}>
      <View style={styles.balanceSection}>
        <Text style={styles.balanceLabel}>Balance total</Text>
        <Text style={[styles.balanceValue, { color: isPositive ? '#34D399' : '#F87171' }]}>
          {isPositive ? '+' : ''}{formatCurrency(balance)}
        </Text>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <View style={styles.iconContainerRed}>
            <Ionicons name="arrow-up" size={20} color="#EF4444" />
          </View>
          <Text style={styles.detailLabel}>Debo</Text>
          <Text style={styles.detailValue}>{formatCurrency(totalOwed)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailItem}>
          <View style={styles.iconContainerGreen}>
            <Ionicons name="arrow-down" size={20} color="#10B981" />
          </View>
          <Text style={styles.detailLabel}>Me deben</Text>
          <Text style={styles.detailValue}>{formatCurrency(totalLent)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },
  balanceSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: '700',
  },
  detailsRow: {
    flexDirection: 'row',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  divider: {
    width: 1,
    backgroundColor: '#374151',
  },
  iconContainerRed: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainerGreen: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
