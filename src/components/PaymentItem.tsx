import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Payment } from '../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
import { formatCurrency, formatDate } from '../utils/format';

interface PaymentItemProps {
  payment: Payment;
  onDelete: () => void;
}

export const PaymentItem: React.FC<PaymentItemProps> = ({ payment, onDelete }) => {
  return (
    <View style={[styles.container, shadows.small]}>
      <LinearGradient
        colors={colors.gradientSuccess}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconContainer}
      >
        <Ionicons name="wallet-outline" size={18} color={colors.white} />
      </LinearGradient>

      <View style={styles.info}>
        <Text style={styles.amount}>{formatCurrency(payment.amount)}</Text>
        <Text style={styles.date}>{formatDate(payment.date)}</Text>
        {payment.note && <Text style={styles.note}>{payment.note}</Text>}
      </View>

      <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
        <Ionicons name="trash-outline" size={18} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  amount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.success,
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  note: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  deleteButton: {
    padding: spacing.sm,
  },
});
