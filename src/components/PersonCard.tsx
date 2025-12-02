import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PersonWithDebts } from '../types';
import { Avatar } from './Avatar';
import { formatCurrency } from '../utils/format';

interface PersonCardProps {
  person: PersonWithDebts;
  onPress: () => void;
}

export const PersonCard: React.FC<PersonCardProps> = ({ person, onPress }) => {
  const hasDebt = person.balance !== 0;
  const isPositive = person.balance > 0;
  const activeDebtsCount = person.debts.filter(d => d.currentBalance > 0).length;
  const hasAnyDebts = person.debts.length > 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <Avatar name={person.name} type={person.type} size="medium" />

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{person.name}</Text>
        <View style={styles.badges}>
          {person.type === 'company' && (
            <View style={styles.badge}>
              <Ionicons name="business-outline" size={12} color="#6B7280" />
              <Text style={styles.badgeText}>Empresa</Text>
            </View>
          )}
          <View style={styles.badge}>
            <Ionicons name="receipt-outline" size={12} color="#9CA3AF" />
            <Text style={styles.badgeTextMuted}>
              {activeDebtsCount > 0
                ? `${activeDebtsCount} ${activeDebtsCount === 1 ? 'deuda activa' : 'deudas activas'}`
                : 'Sin deudas activas'
              }
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.amountContainer}>
        {hasDebt ? (
          <>
            <Text style={[styles.label, { color: isPositive ? '#10B981' : '#EF4444' }]}>
              {isPositive ? 'Te debe' : 'Le debes'}
            </Text>
            <Text style={[styles.amount, { color: isPositive ? '#10B981' : '#EF4444' }]}>
              {formatCurrency(Math.abs(person.balance))}
            </Text>
          </>
        ) : hasAnyDebts ? (
          <View style={styles.paidBadge}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.paidText}>A paz</Text>
          </View>
        ) : (
          <Text style={styles.addDebtText}>Agregar deuda</Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    color: '#6B7280',
  },
  badgeTextMuted: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  amountContainer: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paidText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '500',
  },
  addDebtText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
