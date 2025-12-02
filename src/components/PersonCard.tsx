import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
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
    <TouchableOpacity
      className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Avatar name={person.name} type={person.type} size="medium" />

      <View className="flex-1 ml-3">
        <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
          {person.name}
        </Text>
        <View className="flex-row items-center mt-1 gap-2">
          {person.type === 'company' && (
            <View className="flex-row items-center gap-1">
              <Ionicons name="business-outline" size={12} color="#6B7280" />
              <Text className="text-xs text-gray-500">Empresa</Text>
            </View>
          )}
          <View className="flex-row items-center gap-1">
            <Ionicons name="receipt-outline" size={12} color="#9CA3AF" />
            <Text className="text-xs text-gray-400">
              {activeDebtsCount > 0
                ? `${activeDebtsCount} ${activeDebtsCount === 1 ? 'deuda activa' : 'deudas activas'}`
                : 'Sin deudas activas'
              }
            </Text>
          </View>
        </View>
      </View>

      <View className="items-end mr-2">
        {hasDebt ? (
          <>
            <Text className={`text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
              {isPositive ? 'Te debe' : 'Le debes'}
            </Text>
            <Text className={`text-lg font-bold ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
              {formatCurrency(Math.abs(person.balance))}
            </Text>
          </>
        ) : hasAnyDebts ? (
          <View className="flex-row items-center gap-1">
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text className="text-sm text-emerald-600 font-medium">A paz</Text>
          </View>
        ) : (
          <Text className="text-sm text-gray-400">Agregar deuda</Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
    </TouchableOpacity>
  );
};
