import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { PaymentItem, Button, Avatar } from '../components';
import { formatCurrency, formatDate } from '../utils/format';

type RootStackParamList = {
  Home: undefined;
  PersonDetail: { personId: string };
  DebtDetail: { debtId: string };
};

type DebtDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'DebtDetail'>;
type DebtDetailScreenRouteProp = RouteProp<RootStackParamList, 'DebtDetail'>;

interface DebtDetailScreenProps {
  navigation: DebtDetailScreenNavigationProp;
  route: DebtDetailScreenRouteProp;
}

export const DebtDetailScreen: React.FC<DebtDetailScreenProps> = ({ navigation, route }) => {
  const { debtId } = route.params;
  const { getDebtById, getPersonById, addPayment, deletePayment, archiveDebt, unarchiveDebt } = useApp();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const debt = getDebtById(debtId);
  const person = debt ? getPersonById(debt.personId) : null;

  if (!debt || !person) {
    return (
      <SafeAreaView style={styles.notFoundContainer}>
        <Text style={styles.notFoundText}>Deuda no encontrada</Text>
      </SafeAreaView>
    );
  }

  const isOwed = debt.type === 'owe';
  const totalPaid = debt.originalAmount - debt.currentBalance;
  const progress = (totalPaid / debt.originalAmount) * 100;
  const isPaid = debt.currentBalance === 0;

  const hasDueDate = debt.dueDate;
  const isOverdue = hasDueDate && new Date(debt.dueDate!) < new Date() && !isPaid;

  const handleAddPayment = async () => {
    const amount = parseFloat(paymentAmount.replace(/[^0-9.]/g, ''));

    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Ingresa un monto valido');
      return;
    }

    if (amount > debt.currentBalance) {
      Alert.alert('Error', 'El abono no puede ser mayor al saldo pendiente');
      return;
    }

    const { newBalance } = await addPayment(debtId, amount, paymentNote.trim() || undefined);
    setPaymentAmount('');
    setPaymentNote('');
    setShowPaymentModal(false);

    if (newBalance === 0) {
      Alert.alert(
        'Deuda saldada',
        'Esta deuda ha sido pagada completamente. ¿Deseas archivarla?',
        [
          { text: 'No, mantener visible', style: 'cancel' },
          {
            text: 'Si, archivar',
            onPress: async () => {
              await archiveDebt(debtId);
              navigation.goBack();
            },
          },
        ]
      );
    }
  };

  const handleDeletePayment = (paymentId: string) => {
    Alert.alert(
      'Eliminar pago',
      'El saldo de la deuda sera restaurado',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deletePayment(debtId, paymentId),
        },
      ]
    );
  };

  const handleArchiveDebt = () => {
    if (debt.archived) {
      Alert.alert(
        'Restaurar deuda',
        'La deuda volvera a estar visible en tu lista activa',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Restaurar',
            onPress: async () => {
              await unarchiveDebt(debtId);
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Archivar deuda',
        'La deuda sera movida al archivo. Podras restaurarla en cualquier momento.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Archivar',
            onPress: async () => {
              await archiveDebt(debtId);
              navigation.goBack();
            },
          },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle de deuda</Text>
        <TouchableOpacity onPress={handleArchiveDebt} style={styles.headerButton}>
          <Ionicons
            name={debt.archived ? "refresh-outline" : "archive-outline"}
            size={22}
            color={debt.archived ? "#10B981" : "#F59E0B"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.flex} showsVerticalScrollIndicator={false}>
        {/* Card principal */}
        <View style={[styles.mainCard, { backgroundColor: isOwed ? '#EF4444' : '#10B981' }]}>
          {/* Header del card */}
          <View style={styles.mainCardHeader}>
            <View style={styles.typeBadge}>
              <Ionicons name={isOwed ? 'arrow-up' : 'arrow-down'} size={14} color="#FFFFFF" />
              <Text style={styles.typeBadgeText}>{isOwed ? 'Le debo' : 'Me debe'}</Text>
            </View>
            <View style={styles.statusBadges}>
              {debt.archived && (
                <View style={styles.archivedBadge}>
                  <Ionicons name="archive" size={14} color="#FFFFFF" />
                  <Text style={styles.statusBadgeText}>Archivado</Text>
                </View>
              )}
              {isPaid && (
                <View style={styles.paidBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                  <Text style={styles.statusBadgeText}>Pagado</Text>
                </View>
              )}
            </View>
          </View>

          {/* Persona */}
          <View style={styles.personRow}>
            <Avatar name={person.name} type={person.type} size="small" />
            <Text style={styles.personName}>{person.name}</Text>
          </View>

          <Text style={styles.description}>{debt.description}</Text>

          {/* Montos */}
          <View style={styles.amountsSection}>
            <View style={styles.amountsRow}>
              <Text style={styles.pendingLabel}>Saldo pendiente</Text>
              <Text style={styles.currentBalance}>{formatCurrency(debt.currentBalance)}</Text>
            </View>
            <Text style={styles.originalAmount}>de {formatCurrency(debt.originalAmount)}</Text>
          </View>

          {/* Barra de progreso */}
          <View style={styles.progressSection}>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressText}>{formatCurrency(totalPaid)} pagado</Text>
              <Text style={styles.progressText}>{progress.toFixed(0)}%</Text>
            </View>
          </View>
        </View>

        {/* Info adicional */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Ionicons name="calendar-outline" size={20} color="#9CA3AF" />
            <View style={styles.infoCardContent}>
              <Text style={styles.infoCardLabel}>Fecha de creacion</Text>
              <Text style={styles.infoCardValue}>{formatDate(debt.createdAt)}</Text>
            </View>
          </View>

          {hasDueDate && (
            <View style={[styles.infoCard, isOverdue && styles.infoCardOverdue]}>
              <Ionicons
                name="alarm-outline"
                size={20}
                color={isOverdue ? '#EF4444' : '#F59E0B'}
              />
              <View style={styles.infoCardContent}>
                <Text style={styles.infoCardLabel}>
                  {isOverdue ? 'Vencido' : 'Fecha de vencimiento'}
                </Text>
                <Text style={[styles.infoCardValue, isOverdue && styles.infoCardValueOverdue]}>
                  {formatDate(debt.dueDate!)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Pagos */}
        <View style={styles.paymentsSection}>
          <View style={styles.paymentsSectionHeader}>
            <Text style={styles.paymentsSectionTitle}>Historial de pagos</Text>
            {!isPaid && (
              <TouchableOpacity
                style={[styles.payButton, { backgroundColor: isOwed ? '#EF4444' : '#10B981' }]}
                onPress={() => setShowPaymentModal(true)}
              >
                <Ionicons name="add" size={18} color="#FFFFFF" />
                <Text style={styles.payButtonText}>Pagar</Text>
              </TouchableOpacity>
            )}
          </View>

          {debt.payments.length === 0 ? (
            <View style={styles.emptyPayments}>
              <Ionicons name="wallet-outline" size={40} color="#9CA3AF" />
              <Text style={styles.emptyPaymentsText}>Sin pagos registrados</Text>
            </View>
          ) : (
            [...debt.payments]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map(payment => (
                <PaymentItem
                  key={payment.id}
                  payment={payment}
                  onDelete={() => handleDeletePayment(payment.id)}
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
              <Text style={styles.modalTitle}>Registrar pago</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Monto del abono</Text>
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
              <Text style={styles.pendingBalanceText}>
                Saldo pendiente: {formatCurrency(debt.currentBalance)}
              </Text>

              <Text style={styles.inputLabel}>Nota (opcional)</Text>
              <TextInput
                style={styles.noteInput}
                value={paymentNote}
                onChangeText={setPaymentNote}
                placeholder="Ej: Pago parcial, transferencia..."
                placeholderTextColor="#9CA3AF"
              />

              <View style={styles.modalButtonContainer}>
                <Button
                  title="Registrar pago"
                  onPress={handleAddPayment}
                  variant={isOwed ? 'danger' : 'success'}
                  fullWidth
                  size="large"
                />
              </View>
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
  mainCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
  },
  mainCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  typeBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statusBadges: {
    flexDirection: 'row',
    gap: 4,
  },
  archivedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  personName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 16,
  },
  amountsSection: {
    marginBottom: 12,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  pendingLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  currentBalance: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  originalAmount: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'right',
  },
  progressSection: {
    marginTop: 8,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  infoSection: {
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoCardOverdue: {
    backgroundColor: '#FEF2F2',
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  infoCardValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  infoCardValueOverdue: {
    color: '#EF4444',
  },
  paymentsSection: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
  },
  paymentsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  paymentsSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  payButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyPayments: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyPaymentsText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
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
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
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
  pendingBalanceText: {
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
  },
  modalButtonContainer: {
    marginTop: 24,
  },
});
