import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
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
    <TouchableOpacity
      className="bg-white rounded-xl mb-3 flex-row items-center overflow-hidden shadow-sm"
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Indicador lateral */}
      <View className={`w-1 self-stretch ${isOwed ? 'bg-red-500' : 'bg-emerald-500'}`} />

      <View className="flex-1 p-4">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-base font-semibold text-gray-900 flex-1" numberOfLines={1}>
            {debt.description}
          </Text>
          {isPaid && (
            <View className="flex-row items-center gap-1 ml-2">
              <Ionicons name="checkmark-circle" size={14} color="#10B981" />
              <Text className="text-xs text-emerald-500 font-medium">Pagado</Text>
            </View>
          )}
        </View>

        {/* Badges */}
        <View className="flex-row items-center gap-2 mb-3">
          <View className={`px-2 py-0.5 rounded-full ${isOwed ? 'bg-red-100' : 'bg-emerald-100'}`}>
            <Text className={`text-xs font-semibold ${isOwed ? 'text-red-500' : 'text-emerald-600'}`}>
              {isOwed ? 'Debo' : 'Me debe'}
            </Text>
          </View>

          {hasDueDate && (
            <View className={`flex-row items-center gap-1 ${isOverdue ? 'bg-red-50 px-1.5 py-0.5 rounded' : ''}`}>
              <Ionicons
                name="calendar-outline"
                size={12}
                color={isOverdue ? '#EF4444' : '#9CA3AF'}
              />
              <Text className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                {formatDateShort(debt.dueDate!)}
              </Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-baseline gap-1">
            <Text className="text-lg font-bold text-gray-900">
              {formatCurrency(debt.currentBalance)}
            </Text>
            <Text className="text-xs text-gray-400">
              de {formatCurrency(debt.originalAmount)}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <View className="w-14 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <View
                className={`h-full rounded-full ${isOwed ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${progress}%` }}
              />
            </View>
            <Text className="text-xs text-gray-400 w-8 text-right">
              {progress.toFixed(0)}%
            </Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#D1D5DB" className="mr-3" />
    </TouchableOpacity>
  );
};
