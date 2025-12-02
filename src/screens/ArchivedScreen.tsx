import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../utils/format';
import { Person, Debt } from '../types';
import { Avatar, EmptyState } from '../components';

type ArchivedStackParamList = {
  ArchivedMain: undefined;
  PersonDetail: { personId: string };
  DebtDetail: { debtId: string };
};

type ArchivedScreenNavigationProp = NativeStackNavigationProp<ArchivedStackParamList, 'ArchivedMain'>;

interface ArchivedScreenProps {
  navigation: ArchivedScreenNavigationProp;
}

type TabType = 'people' | 'debts';

export const ArchivedScreen: React.FC<ArchivedScreenProps> = ({ navigation }) => {
  const { archivedPeople, archivedDebts, unarchivePerson, unarchiveDebt, getPersonById } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('people');

  const handleUnarchivePerson = (person: Person) => {
    Alert.alert(
      'Restaurar persona',
      `${person.name} y todas sus deudas volveran a estar visibles.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: async () => {
            await unarchivePerson(person.id);
          },
        },
      ]
    );
  };

  const handleUnarchiveDebt = (debt: Debt) => {
    Alert.alert(
      'Restaurar deuda',
      'La deuda volvera a estar visible en tu lista activa.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: async () => {
            await unarchiveDebt(debt.id);
          },
        },
      ]
    );
  };

  const renderPersonItem = ({ item }: { item: Person }) => (
    <TouchableOpacity
      className="flex-row items-center bg-white rounded-xl p-4 mb-2 shadow-sm"
      onPress={() => navigation.navigate('PersonDetail', { personId: item.id })}
    >
      <Avatar name={item.name} type={item.type} size="medium" />
      <View className="flex-1 ml-3">
        <Text className="text-base font-semibold text-gray-900">{item.name}</Text>
        <Text className="text-sm text-gray-500 mt-1">
          Archivado: {item.archivedAt ? formatDate(item.archivedAt) : 'N/A'}
        </Text>
      </View>
      <TouchableOpacity
        className="w-10 h-10 items-center justify-center bg-emerald-100 rounded-xl"
        onPress={() => handleUnarchivePerson(item)}
      >
        <Ionicons name="refresh-outline" size={20} color="#10B981" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderDebtItem = ({ item }: { item: Debt }) => {
    const person = getPersonById(item.personId);
    const isOwed = item.type === 'owe';

    return (
      <TouchableOpacity
        className="flex-row items-center bg-white rounded-xl p-4 mb-2 shadow-sm"
        onPress={() => navigation.navigate('DebtDetail', { debtId: item.id })}
      >
        <View className={`w-10 h-10 rounded-xl items-center justify-center ${isOwed ? 'bg-red-100' : 'bg-emerald-100'}`}>
          <Ionicons
            name={isOwed ? 'arrow-up' : 'arrow-down'}
            size={20}
            color={isOwed ? '#EF4444' : '#10B981'}
          />
        </View>
        <View className="flex-1 ml-3">
          <Text className="text-base font-semibold text-gray-900">{item.description}</Text>
          <Text className="text-sm text-gray-500 mt-1">
            {person?.name || 'Desconocido'} - {formatCurrency(item.originalAmount)}
          </Text>
          <Text className="text-xs text-gray-400 mt-1">
            Archivado: {item.archivedAt ? formatDate(item.archivedAt) : 'N/A'}
          </Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 items-center justify-center bg-emerald-100 rounded-xl"
          onPress={() => handleUnarchiveDebt(item)}
        >
          <Ionicons name="refresh-outline" size={20} color="#10B981" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Archivo</Text>
        <Text className="text-base text-gray-500 mt-1">Elementos archivados</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row px-4 gap-2 mb-4">
        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center gap-1 py-3 rounded-xl ${activeTab === 'people' ? 'bg-primary/15' : 'bg-white'}`}
          onPress={() => setActiveTab('people')}
        >
          <Ionicons
            name="people-outline"
            size={18}
            color={activeTab === 'people' ? '#6366F1' : '#9CA3AF'}
          />
          <Text className={`text-sm font-medium ${activeTab === 'people' ? 'text-primary' : 'text-gray-400'}`}>
            Personas ({archivedPeople.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center gap-1 py-3 rounded-xl ${activeTab === 'debts' ? 'bg-primary/15' : 'bg-white'}`}
          onPress={() => setActiveTab('debts')}
        >
          <Ionicons
            name="document-text-outline"
            size={18}
            color={activeTab === 'debts' ? '#6366F1' : '#9CA3AF'}
          />
          <Text className={`text-sm font-medium ${activeTab === 'debts' ? 'text-primary' : 'text-gray-400'}`}>
            Deudas ({archivedDebts.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'people' ? (
        <FlatList
          data={archivedPeople}
          keyExtractor={item => item.id}
          renderItem={renderPersonItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="archive-outline"
              title="Sin personas archivadas"
              message="Las personas que archives apareceran aqui"
            />
          }
        />
      ) : (
        <FlatList
          data={archivedDebts}
          keyExtractor={item => item.id}
          renderItem={renderDebtItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="archive-outline"
              title="Sin deudas archivadas"
              message="Las deudas saldadas que archives apareceran aqui"
            />
          }
        />
      )}
    </SafeAreaView>
  );
};
