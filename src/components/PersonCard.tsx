import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { PersonWithDebts } from '../types';
import { Avatar } from './Avatar';
import { colors, fontSize, borderRadius, spacing, shadows } from '../theme';
import { formatCurrency } from '../utils/format';

interface PersonCardProps {
  person: PersonWithDebts;
  onPress: () => void;
}

export const PersonCard: React.FC<PersonCardProps> = ({ person, onPress }) => {
  const hasDebt = person.balance !== 0;
  const isPositive = person.balance > 0;
  const balanceColor = isPositive ? colors.success : colors.danger;
  const balanceGradient = isPositive ? colors.gradientSuccess : colors.gradientDanger;
  const activeDebtsCount = person.debts.filter(d => d.currentBalance > 0).length;

  return (
    <TouchableOpacity
      style={[styles.container, shadows.medium]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <Avatar name={person.name} type={person.type} size="medium" />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{person.name}</Text>
          <View style={styles.badges}>
            {person.type === 'company' && (
              <View style={styles.badge}>
                <Ionicons name="business-outline" size={12} color={colors.info} />
                <Text style={styles.badgeText}>Empresa</Text>
              </View>
            )}
            <View style={styles.badge}>
              <Ionicons name="document-text-outline" size={12} color={colors.textMuted} />
              <Text style={styles.badgeText}>
                {activeDebtsCount} {activeDebtsCount === 1 ? 'deuda' : 'deudas'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        {hasDebt ? (
          <>
            <Text style={[styles.balanceLabel, { color: balanceColor }]}>
              {isPositive ? 'Te debe' : 'Le debes'}
            </Text>
            <LinearGradient
              colors={balanceGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.balanceBadge}
            >
              <Text style={styles.balanceText}>
                {formatCurrency(Math.abs(person.balance))}
              </Text>
            </LinearGradient>
          </>
        ) : (
          <View style={styles.evenBadge}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.evenText}>A paz</Text>
          </View>
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.textLight}
        style={styles.chevron}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  info: {
    marginLeft: spacing.md,
    flex: 1,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  rightSection: {
    alignItems: 'flex-end',
    marginRight: spacing.sm,
  },
  balanceLabel: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  balanceBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  balanceText: {
    color: colors.textOnGradient,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  evenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  evenText: {
    fontSize: fontSize.sm,
    color: colors.success,
    fontWeight: '500',
  },
  chevron: {
    marginLeft: spacing.xs,
  },
});
