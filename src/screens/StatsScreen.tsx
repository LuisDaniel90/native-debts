import React from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';

export const StatsScreen: React.FC = () => {
  const { debts, people, getTotalOwed, getTotalLent } = useApp();

  const totalOwed = getTotalOwed();
  const totalLent = getTotalLent();
  const balance = totalLent - totalOwed;

  const activeDebts = debts.filter(d => d.currentBalance > 0);
  const paidDebts = debts.filter(d => d.currentBalance === 0);
  const debtsWithDueDate = activeDebts.filter(d => d.dueDate);
  const overdueDebts = debtsWithDueDate.filter(d => new Date(d.dueDate!) < new Date());

  const totalOriginal = debts.reduce((sum, d) => sum + d.originalAmount, 0);
  const totalPaid = debts.reduce((sum, d) => sum + (d.originalAmount - d.currentBalance), 0);

  const owedDebts = activeDebts.filter(d => d.type === 'owe');
  const lentDebts = activeDebts.filter(d => d.type === 'lent');

  const progressPercent = totalOriginal > 0 ? (totalPaid / totalOriginal) * 100 : 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Estadisticas</Text>
        <Text className="text-base text-gray-500 mt-1">Resumen de tus finanzas</Text>
      </View>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <View className={`rounded-2xl p-5 items-center mb-4 ${balance >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}>
          <Text className="text-sm text-white/80">Balance Total</Text>
          <Text className="text-3xl font-bold text-white my-2">
            {balance >= 0 ? '+' : ''}{formatCurrency(balance)}
          </Text>
          <Text className="text-sm text-white/80">
            {balance >= 0
              ? 'Tienes saldo a favor'
              : 'Debes mas de lo que te deben'
            }
          </Text>
        </View>

        {/* Quick Stats */}
        <View className="flex-row gap-3 mb-6">
          <View className="flex-1 bg-white rounded-2xl p-4 items-center">
            <View className="w-11 h-11 bg-red-500 rounded-xl items-center justify-center mb-2">
              <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
            </View>
            <Text className="text-xs text-gray-400 mb-1 text-center">Total que debo</Text>
            <Text className="text-lg font-bold text-red-500">
              {formatCurrency(totalOwed)}
            </Text>
          </View>

          <View className="flex-1 bg-white rounded-2xl p-4 items-center">
            <View className="w-11 h-11 bg-emerald-500 rounded-xl items-center justify-center mb-2">
              <Ionicons name="arrow-down" size={20} color="#FFFFFF" />
            </View>
            <Text className="text-xs text-gray-400 mb-1 text-center">Total que me deben</Text>
            <Text className="text-lg font-bold text-emerald-500">
              {formatCurrency(totalLent)}
            </Text>
          </View>
        </View>

        {/* Metrics Grid */}
        <Text className="text-lg font-semibold text-gray-900 mb-3">Metricas</Text>
        <View className="flex-row flex-wrap gap-3 mb-6">
          <View className="w-[47%] bg-white rounded-2xl p-4 items-center">
            <Ionicons name="people" size={24} color="#6366F1" />
            <Text className="text-2xl font-bold text-gray-900 my-2">{people.length}</Text>
            <Text className="text-sm text-gray-500">Personas</Text>
          </View>

          <View className="w-[47%] bg-white rounded-2xl p-4 items-center">
            <Ionicons name="document-text" size={24} color="#3B82F6" />
            <Text className="text-2xl font-bold text-gray-900 my-2">{activeDebts.length}</Text>
            <Text className="text-sm text-gray-500">Deudas activas</Text>
          </View>

          <View className="w-[47%] bg-white rounded-2xl p-4 items-center">
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text className="text-2xl font-bold text-gray-900 my-2">{paidDebts.length}</Text>
            <Text className="text-sm text-gray-500">Pagadas</Text>
          </View>

          <View className="w-[47%] bg-white rounded-2xl p-4 items-center">
            <Ionicons name="alert-circle" size={24} color="#EF4444" />
            <Text className="text-2xl font-bold text-gray-900 my-2">{overdueDebts.length}</Text>
            <Text className="text-sm text-gray-500">Vencidas</Text>
          </View>
        </View>

        {/* Progress Section */}
        <Text className="text-lg font-semibold text-gray-900 mb-3">Progreso de pagos</Text>
        <View className="bg-white rounded-2xl p-5 mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-base font-semibold text-gray-900">Total movido</Text>
            <Text className="text-lg font-bold text-gray-900">{formatCurrency(totalOriginal)}</Text>
          </View>

          <View className="mb-3">
            <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <View
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </View>
          </View>

          <View className="flex-row justify-around">
            <View className="flex-row items-center gap-1">
              <View className="w-2 h-2 rounded-full bg-emerald-500" />
              <Text className="text-sm text-gray-500">Pagado</Text>
              <Text className="text-sm font-semibold text-gray-900">{formatCurrency(totalPaid)}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <View className="w-2 h-2 rounded-full bg-gray-200" />
              <Text className="text-sm text-gray-500">Pendiente</Text>
              <Text className="text-sm font-semibold text-gray-900">{formatCurrency(totalOriginal - totalPaid)}</Text>
            </View>
          </View>
        </View>

        {/* Distribution */}
        <Text className="text-lg font-semibold text-gray-900 mb-3">Distribucion</Text>
        <View className="bg-white rounded-2xl p-5 mb-8">
          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center gap-2">
              <View className="w-3 h-3 rounded-full bg-red-500" />
              <Text className="text-base text-gray-900">Deudas que debo</Text>
            </View>
            <View className="items-end">
              <Text className="text-lg font-bold text-gray-900">{owedDebts.length}</Text>
              <Text className="text-sm text-gray-500">{formatCurrency(totalOwed)}</Text>
            </View>
          </View>

          <View className="h-px bg-gray-100 my-4" />

          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center gap-2">
              <View className="w-3 h-3 rounded-full bg-emerald-500" />
              <Text className="text-base text-gray-900">Deudas que me deben</Text>
            </View>
            <View className="items-end">
              <Text className="text-lg font-bold text-gray-900">{lentDebts.length}</Text>
              <Text className="text-sm text-gray-500">{formatCurrency(totalLent)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
