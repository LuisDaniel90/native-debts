import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
  StyleSheet,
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola!</Text>
          <Text style={styles.title}>Mis Finanzas</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddPerson')}>
          <Ionicons name="person-add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={allPeopleWithDebts}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <SummaryCard totalOwed={getTotalOwed()} totalLent={getTotalLent()} />
            {allPeopleWithDebts.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Personas</Text>
                <Text style={styles.sectionCount}>{allPeopleWithDebts.length} registradas</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 14,
    color: '#6B7280',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: '#6366F1',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  listHeader: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  sectionCount: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
