import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Payment } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface PaymentItemProps {
  payment: Payment;
  onDelete: () => void;
}

export const PaymentItem: React.FC<PaymentItemProps> = ({ payment, onDelete }) => {
  return (
    <View className="flex-row items-center bg-white rounded-xl p-4 mb-2 shadow-sm">
      <View className="w-10 h-10 bg-emerald-500 rounded-xl items-center justify-center mr-3">
        <Ionicons name="wallet-outline" size={18} color="#FFFFFF" />
      </View>

      <View className="flex-1">
        <Text className="text-lg font-bold text-emerald-600">
          {formatCurrency(payment.amount)}
        </Text>
        <Text className="text-sm text-gray-500 mt-0.5">
          {formatDate(payment.date)}
        </Text>
        {payment.note && (
          <Text className="text-sm text-gray-400 mt-1 italic">
            {payment.note}
          </Text>
        )}
      </View>

      <TouchableOpacity onPress={onDelete} className="p-2">
        <Ionicons name="trash-outline" size={18} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );
};
