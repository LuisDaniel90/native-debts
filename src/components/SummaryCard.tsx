import React from 'react';
import { View, Text } from 'react-native';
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
    <View className="bg-gray-900 rounded-3xl p-5 mb-4">
      {/* Balance principal */}
      <View className="items-center mb-6">
        <Text className="text-gray-400 text-sm mb-1">Balance total</Text>
        <Text className={`text-4xl font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
          {isPositive ? '+' : ''}{formatCurrency(balance)}
        </Text>
      </View>

      {/* Detalles */}
      <View className="flex-row">
        <View className="flex-1 items-center py-3 border-r border-gray-700">
          <View className="w-10 h-10 bg-red-500/20 rounded-xl items-center justify-center mb-2">
            <Ionicons name="arrow-up" size={20} color="#EF4444" />
          </View>
          <Text className="text-gray-400 text-xs mb-1">Debo</Text>
          <Text className="text-white text-lg font-semibold">{formatCurrency(totalOwed)}</Text>
        </View>

        <View className="flex-1 items-center py-3">
          <View className="w-10 h-10 bg-emerald-500/20 rounded-xl items-center justify-center mb-2">
            <Ionicons name="arrow-down" size={20} color="#10B981" />
          </View>
          <Text className="text-gray-400 text-xs mb-1">Me deben</Text>
          <Text className="text-white text-lg font-semibold">{formatCurrency(totalLent)}</Text>
        </View>
      </View>
    </View>
  );
};
