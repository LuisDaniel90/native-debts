import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Avatar, DebtMiniCard, Button } from '../components';
import { formatCurrency } from '../utils/format';
import { DebtType } from '../types';

type RootStackParamList = {
  Home: undefined;
  PersonDetail: { personId: string };
  AddDebt: { personId: string };
  DebtDetail: { debtId: string };
};

type PersonDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PersonDetail'>;
type PersonDetailScreenRouteProp = RouteProp<RootStackParamList, 'PersonDetail'>;

interface PersonDetailScreenProps {
  navigation: PersonDetailScreenNavigationProp;
  route: PersonDetailScreenRouteProp;
}

export const PersonDetailScreen: React.FC<PersonDetailScreenProps> = ({ navigation, route }) => {
  const { personId } = route.params;
  const { getPersonById, getDebtsByPerson, archivePerson, unarchivePerson, addBulkPayment } = useApp();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<DebtType>('owe');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const person = getPersonById(personId);
  const debts = getDebtsByPerson(personId);

  if (!person) {
    return (
      <SafeAreaView style={styles.notFoundContainer}>
        <Text style={styles.notFoundText}>Persona no encontrada</Text>
      </SafeAreaView>
    );
  }

  const activeDebts = debts.filter(d => d.currentBalance > 0);
  const owedDebts = activeDebts.filter(d => d.type === 'owe');
  const lentDebts = activeDebts.filter(d => d.type === 'lent');

  const totalOwed = owedDebts.reduce((sum, d) => sum + d.currentBalance, 0);
  const totalLent = lentDebts.reduce((sum, d) => sum + d.currentBalance, 0);
  const balance = totalLent - totalOwed;

  const handleArchive = () => {
    if (person.archived) {
      Alert.alert(
        'Restaurar persona',
        `${person.name} volvera a estar visible en tu lista activa junto con todas sus deudas.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Restaurar',
            onPress: async () => {
              await unarchivePerson(personId);
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Archivar persona',
        `${person.name} y todas sus deudas seran movidas al archivo. Podras restaurarlas en cualquier momento.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Archivar',
            onPress: async () => {
              await archivePerson(personId);
              navigation.goBack();
            },
          },
        ]
      );
    }
  };

  const handleBulkPayment = async () => {
    const amount = parseFloat(paymentAmount.replace(/[^0-9.]/g, ''));
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Ingresa un monto valido');
      return;
    }

    const maxAmount = paymentType === 'owe' ? totalOwed : totalLent;
    if (amount > maxAmount) {
      Alert.alert('Error', `El monto no puede ser mayor a ${formatCurrency(maxAmount)}`);
      return;
    }

    await addBulkPayment(personId, paymentType, amount, paymentNote || undefined);
    setShowPaymentModal(false);
    setPaymentAmount('');
    setPaymentNote('');
  };

  const openPaymentModal = (type: DebtType) => {
    setPaymentType(type);
    setShowPaymentModal(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle</Text>
        <TouchableOpacity onPress={handleArchive} style={styles.headerButton}>
          <Ionicons
            name={person.archived ? "refresh-outline" : "archive-outline"}
            size={22}
            color={person.archived ? "#10B981" : "#F59E0B"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.flex} showsVerticalScrollIndicator={false}>
        {/* Perfil */}
        <View style={styles.profileSection}>
          <Avatar name={person.name} type={person.type} size="large" />
          <Text style={styles.personName}>{person.name}</Text>
          <View style={styles.badgesContainer}>
            {person.type === 'company' && (
              <View style={styles.companyBadge}>
                <Ionicons name="business-outline" size={12} color="#3B82F6" />
                <Text style={styles.companyBadgeText}>Empresa</Text>
              </View>
            )}
            {person.archived && (
              <View style={styles.archivedBadge}>
                <Ionicons name="archive" size={12} color="#F59E0B" />
                <Text style={styles.archivedBadgeText}>Archivado</Text>
              </View>
            )}
          </View>
        </View>

        {/* Balance Card */}
        <View style={[styles.balanceCard, { backgroundColor: balance >= 0 ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.balanceLabel}>Balance con {person.name}</Text>
          <Text style={styles.balanceAmount}>
            {balance >= 0 ? 'Te debe' : 'Le debes'} {formatCurrency(Math.abs(balance))}
          </Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => totalOwed > 0 && openPaymentModal('owe')}
            disabled={totalOwed === 0}
          >
            <View style={styles.statIconRed}>
              <Ionicons name="arrow-up" size={20} color="#EF4444" />
            </View>
            <Text style={styles.statLabel}>Le debo</Text>
            <Text style={styles.statAmountRed}>{formatCurrency(totalOwed)}</Text>
            {totalOwed > 0 && (
              <Text style={styles.tapToPay}>Toca para pagar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => totalLent > 0 && openPaymentModal('lent')}
            disabled={totalLent === 0}
          >
            <View style={styles.statIconGreen}>
              <Ionicons name="arrow-down" size={20} color="#10B981" />
            </View>
            <Text style={styles.statLabel}>Me debe</Text>
            <Text style={styles.statAmountGreen}>{formatCurrency(totalLent)}</Text>
            {totalLent > 0 && (
              <Text style={styles.tapToPay}>Toca para cobrar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Deudas Section */}
        <View style={styles.debtsSection}>
          <View style={styles.debtsSectionHeader}>
            <Text style={styles.debtsSectionTitle}>Deudas activas</Text>
            <TouchableOpacity
              style={styles.addDebtButton}
              onPress={() => navigation.navigate('AddDebt', { personId })}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.addDebtButtonText}>Nueva</Text>
            </TouchableOpacity>
          </View>

          {activeDebts.length === 0 ? (
            <View style={styles.emptyDebts}>
              <Ionicons name="document-text-outline" size={40} color="#9CA3AF" />
              <Text style={styles.emptyDebtsTitle}>Sin deudas activas</Text>
              <Text style={styles.emptyDebtsMessage}>Agrega una nueva deuda para comenzar</Text>
            </View>
          ) : (
            activeDebts.map(debt => (
              <DebtMiniCard
                key={debt.id}
                debt={debt}
                onPress={() => navigation.navigate('DebtDetail', { debtId: debt.id })}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Modal de pago */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={styles.flex}
            activeOpacity={1}
            onPress={() => setShowPaymentModal(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {paymentType === 'owe' ? 'Registrar pago' : 'Registrar cobro'}
              </Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalSubtitle}>
                {paymentType === 'owe'
                  ? `Pagar a ${person.name}`
                  : `Cobrar de ${person.name}`
                }
              </Text>

              <Text style={styles.inputLabel}>Monto</Text>
              <View style={styles.amountInputContainer}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.amountInput}
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
              <Text style={styles.maxAmountText}>
                Maximo: {formatCurrency(paymentType === 'owe' ? totalOwed : totalLent)}
              </Text>

              <Text style={styles.inputLabel}>Nota (opcional)</Text>
              <TextInput
                style={styles.noteInput}
                value={paymentNote}
                onChangeText={setPaymentNote}
                placeholder="Ej: Pago parcial, transferencia..."
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.distributionNote}>
                El pago se distribuira automaticamente a las deudas mas antiguas
              </Text>

              <Button
                title={paymentType === 'owe' ? 'Registrar pago' : 'Registrar cobro'}
                onPress={handleBulkPayment}
                variant={paymentType === 'owe' ? 'danger' : 'success'}
                fullWidth
                size="large"
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  flex: {
    flex: 1,
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  personName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  companyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  companyBadgeText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  archivedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  archivedBadgeText: {
    fontSize: 12,
    color: '#D97706',
    fontWeight: '500',
  },
  balanceCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIconRed: {
    width: 40,
    height: 40,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statIconGreen: {
    width: 40,
    height: 40,
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  statAmountRed: {
    fontSize: 18,
    fontWeight: '700',
    color: '#EF4444',
  },
  statAmountGreen: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
  },
  tapToPay: {
    fontSize: 12,
    color: '#6366F1',
    marginTop: 8,
  },
  debtsSection: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
  },
  debtsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  debtsSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  addDebtButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  addDebtButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyDebts: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyDebtsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptyDebtsMessage: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: '#9CA3AF',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    paddingVertical: 16,
  },
  maxAmountText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 16,
  },
  noteInput: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#111827',
    minHeight: 60,
  },
  distributionNote: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginVertical: 16,
    fontStyle: 'italic',
  },
});
