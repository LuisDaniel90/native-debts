import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { PersonCard, SummaryCard, EmptyState } from '../components';

type RootStackParamList = {
  Home: undefined;
  AddPerson: undefined;
  PersonDetail: { personId: string };
};

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { loading, getTotalOwed, getTotalLent, people, getDebtsByPerson } = useApp();

  // Obtener todas las personas no archivadas con su información de deudas
  const allPeopleWithDebts = people.map(person => {
    const personDebts = getDebtsByPerson(person.id);
    const activeDebts = personDebts.filter(d => d.currentBalance > 0);
    const totalOwed = activeDebts.filter(d => d.type === 'owe').reduce((sum, d) => sum + d.currentBalance, 0);
    const totalLent = activeDebts.filter(d => d.type === 'lent').reduce((sum, d) => sum + d.currentBalance, 0);
    return {
      ...person,
      debts: personDebts,
      balance: totalLent - totalOwed,
    };
  });

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Header */}
      <View className="flex-row justify-between items-center px-4 pt-4 pb-2">
        <View>
          <Text className="text-gray-500 text-sm">Hola!</Text>
          <Text className="text-2xl font-bold text-gray-900">Mis Finanzas</Text>
        </View>
        <TouchableOpacity
          className="w-12 h-12 bg-primary rounded-xl items-center justify-center shadow-md"
          onPress={() => navigation.navigate('AddPerson')}
        >
          <Ionicons name="person-add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Lista */}
      <FlatList
        data={allPeopleWithDebts}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View className="mb-2">
            <SummaryCard totalOwed={getTotalOwed()} totalLent={getTotalLent()} />

            {allPeopleWithDebts.length > 0 && (
              <View className="flex-row justify-between items-center mt-4 mb-2">
                <Text className="text-lg font-semibold text-gray-900">Personas</Text>
                <Text className="text-sm text-gray-400">{allPeopleWithDebts.length} registradas</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <PersonCard
            person={item}
            onPress={() => navigation.navigate('PersonDetail', { personId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="Sin personas registradas"
            message="Agrega una persona o empresa para comenzar a registrar tus deudas y prestamos"
          />
        }
      />
    </SafeAreaView>
  );
};
