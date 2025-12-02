import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { EmptyState, Avatar } from '../components';
import { formatCurrency, formatDate } from '../utils/format';
import { Debt } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Calendar: undefined;
  DebtDetail: { debtId: string };
};

type CalendarScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Calendar'>;

interface CalendarScreenProps {
  navigation: CalendarScreenNavigationProp;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({ navigation }) => {
  const { debts, getPersonById } = useApp();
  const [upcomingDebts, setUpcomingDebts] = useState<Debt[]>([]);
  const [overdueDebts, setOverdueDebts] = useState<Debt[]>([]);

  useEffect(() => {
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    const debtsWithDueDate = debts.filter(d => d.dueDate && d.currentBalance > 0);

    const overdue = debtsWithDueDate
      .filter(d => new Date(d.dueDate!) < now)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

    const upcoming = debtsWithDueDate
      .filter(d => {
        const dueDate = new Date(d.dueDate!);
        return dueDate >= now && dueDate <= thirtyDaysFromNow;
      })
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

    setOverdueDebts(overdue);
    setUpcomingDebts(upcoming);
  }, [debts]);

  const getDaysRemaining = (dueDate: string) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const renderDebtItem = (debt: Debt, isOverdue: boolean = false) => {
    const person = getPersonById(debt.personId);
    if (!person) return null;

    const daysRemaining = getDaysRemaining(debt.dueDate!);
    const isOwed = debt.type === 'owe';

    return (
      <TouchableOpacity
        key={debt.id}
        className={`bg-white rounded-xl mb-2 flex-row overflow-hidden ${isOverdue ? 'border border-red-200' : ''}`}
        onPress={() => navigation.navigate('DebtDetail', { debtId: debt.id })}
        activeOpacity={0.7}
      >
        <View className={`w-1 ${isOwed ? 'bg-red-500' : 'bg-emerald-500'}`} />

        <View className="flex-1 p-4">
          <View className="flex-row justify-between items-start">
            <View className="flex-row items-center flex-1">
              <Avatar name={person.name} type={person.type} size="small" />
              <View className="ml-2 flex-1">
                <Text className="text-base font-semibold text-gray-900">{person.name}</Text>
                <Text className="text-sm text-gray-500 mt-0.5" numberOfLines={1}>
                  {debt.description}
                </Text>
              </View>
            </View>

            <View className="items-end">
              <Text className={`text-lg font-bold ${isOwed ? 'text-red-500' : 'text-emerald-500'}`}>
                {formatCurrency(debt.currentBalance)}
              </Text>
              <Text className={`text-xs font-medium ${isOwed ? 'text-red-500' : 'text-emerald-500'}`}>
                {isOwed ? 'Debo' : 'Me debe'}
              </Text>
            </View>
          </View>

          <View className="flex-row justify-between items-center mt-3 pt-3 border-t border-gray-100">
            <View className="flex-row items-center gap-1">
              <Ionicons
                name={isOverdue ? 'alert-circle' : 'calendar'}
                size={16}
                color={isOverdue ? '#EF4444' : '#F59E0B'}
              />
              <Text className={`text-sm ${isOverdue ? 'text-red-500' : 'text-gray-500'}`}>
                {formatDate(debt.dueDate!)}
              </Text>
            </View>

            <View className={`px-2 py-1 rounded-full ${
              isOverdue ? 'bg-red-100' :
              daysRemaining <= 3 ? 'bg-amber-100' : 'bg-primary/15'
            }`}>
              <Text className="text-xs font-semibold text-gray-900">
                {isOverdue
                  ? `${Math.abs(daysRemaining)} dias vencido`
                  : daysRemaining === 0
                    ? 'Hoy'
                    : daysRemaining === 1
                      ? 'Manana'
                      : `${daysRemaining} dias`
                }
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const hasContent = overdueDebts.length > 0 || upcomingDebts.length > 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Vencimientos</Text>
        <Text className="text-base text-gray-500 mt-1">Proximos 30 dias</Text>
      </View>

      {!hasContent ? (
        <EmptyState
          icon="calendar-outline"
          title="Sin vencimientos"
          message="No tienes deudas con fecha de vencimiento proxima"
        />
      ) : (
        <FlatList
          data={[
            ...(overdueDebts.length > 0 ? [{ type: 'header', title: 'Vencidas', count: overdueDebts.length }] : []),
            ...overdueDebts.map(d => ({ type: 'debt', debt: d, overdue: true })),
            ...(upcomingDebts.length > 0 ? [{ type: 'header', title: 'Proximas', count: upcomingDebts.length }] : []),
            ...upcomingDebts.map(d => ({ type: 'debt', debt: d, overdue: false })),
          ]}
          keyExtractor={(item, index) => item.type === 'header' ? `header-${index}` : (item as any).debt.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return (
                <View className="flex-row items-center mt-4 mb-3">
                  <Text className="text-lg font-semibold text-gray-900">{(item as any).title}</Text>
                  <View className={`ml-2 px-2 py-0.5 rounded-full ${
                    (item as any).title === 'Vencidas' ? 'bg-red-500' : 'bg-primary'
                  }`}>
                    <Text className="text-xs font-semibold text-white">{(item as any).count}</Text>
                  </View>
                </View>
              );
            }
            return renderDebtItem((item as any).debt, (item as any).overdue);
          }}
        />
      )}
    </SafeAreaView>
  );
};
