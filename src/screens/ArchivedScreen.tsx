import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  StyleSheet,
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
      style={styles.personCard}
      onPress={() => navigation.navigate('PersonDetail', { personId: item.id })}
    >
      <Avatar name={item.name} type={item.type} size="medium" />
      <View style={styles.personInfo}>
        <Text style={styles.personName}>{item.name}</Text>
        <Text style={styles.personDate}>
          Archivado: {item.archivedAt ? formatDate(item.archivedAt) : 'N/A'}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.restoreButton}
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
        style={styles.debtCard}
        onPress={() => navigation.navigate('DebtDetail', { debtId: item.id })}
      >
        <View style={[styles.debtIcon, isOwed ? styles.debtIconRed : styles.debtIconGreen]}>
          <Ionicons
            name={isOwed ? 'arrow-up' : 'arrow-down'}
            size={20}
            color={isOwed ? '#EF4444' : '#10B981'}
          />
        </View>
        <View style={styles.debtInfo}>
          <Text style={styles.debtDescription}>{item.description}</Text>
          <Text style={styles.debtPerson}>
            {person?.name || 'Desconocido'} - {formatCurrency(item.originalAmount)}
          </Text>
          <Text style={styles.debtDate}>
            Archivado: {item.archivedAt ? formatDate(item.archivedAt) : 'N/A'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={() => handleUnarchiveDebt(item)}
        >
          <Ionicons name="refresh-outline" size={20} color="#10B981" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Archivo</Text>
        <Text style={styles.headerSubtitle}>Elementos archivados</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'people' && styles.tabActive]}
          onPress={() => setActiveTab('people')}
        >
          <Ionicons
            name="people-outline"
            size={18}
            color={activeTab === 'people' ? '#6366F1' : '#9CA3AF'}
          />
          <Text style={[styles.tabText, activeTab === 'people' && styles.tabTextActive]}>
            Personas ({archivedPeople.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'debts' && styles.tabActive]}
          onPress={() => setActiveTab('debts')}
        >
          <Ionicons
            name="document-text-outline"
            size={18}
            color={activeTab === 'debts' ? '#6366F1' : '#9CA3AF'}
          />
          <Text style={[styles.tabText, activeTab === 'debts' && styles.tabTextActive]}>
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
          contentContainerStyle={styles.listContent}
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
          contentContainerStyle={styles.listContent}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  tabActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  tabTextActive: {
    color: '#6366F1',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  personInfo: {
    flex: 1,
    marginLeft: 12,
  },
  personName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  personDate: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  restoreButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
  },
  debtCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  debtIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  debtIconRed: {
    backgroundColor: '#FEE2E2',
  },
  debtIconGreen: {
    backgroundColor: '#D1FAE5',
  },
  debtInfo: {
    flex: 1,
    marginLeft: 12,
  },
  debtDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  debtPerson: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  debtDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
});
