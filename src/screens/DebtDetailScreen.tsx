import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { PaymentItem, GradientButton, Avatar } from '../components';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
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
  const { getDebtById, getPersonById, addPayment, deletePayment, deleteDebt } = useApp();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const debt = getDebtById(debtId);
  const person = debt ? getPersonById(debt.personId) : null;

  if (!debt || !person) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Deuda no encontrada</Text>
      </SafeAreaView>
    );
  }

  const isOwed = debt.type === 'owe';
  const statusColor = isOwed ? colors.danger : colors.success;
  const gradientColors = isOwed ? colors.gradientDanger : colors.gradientSuccess;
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

    await addPayment(debtId, amount, paymentNote.trim() || undefined);
    setPaymentAmount('');
    setPaymentNote('');
    setShowPaymentModal(false);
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

  const handleDeleteDebt = () => {
    Alert.alert(
      'Eliminar deuda',
      'Se eliminaran todos los pagos asociados',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await deleteDebt(debtId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle de deuda</Text>
        <TouchableOpacity onPress={handleDeleteDebt} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Card principal */}
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.mainCard, shadows.large]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.statusBadge}>
              <Ionicons
                name={isOwed ? 'arrow-up' : 'arrow-down'}
                size={14}
                color={colors.white}
              />
              <Text style={styles.statusText}>
                {isOwed ? 'Le debo' : 'Me debe'}
              </Text>
            </View>
            {isPaid && (
              <View style={styles.paidBadge}>
                <Ionicons name="checkmark-circle" size={16} color={colors.white} />
                <Text style={styles.paidText}>Pagado</Text>
              </View>
            )}
          </View>

          <View style={styles.personRow}>
            <Avatar name={person.name} type={person.type} size="small" />
            <Text style={styles.personName}>{person.name}</Text>
          </View>

          <Text style={styles.description}>{debt.description}</Text>

          <View style={styles.amountSection}>
            <View style={styles.amountRow}>
              <Text style={styles.currentBalanceLabel}>Saldo pendiente</Text>
              <Text style={styles.currentBalance}>
                {formatCurrency(debt.currentBalance)}
              </Text>
            </View>
            <Text style={styles.originalAmount}>
              de {formatCurrency(debt.originalAmount)}
            </Text>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressText}>
                {formatCurrency(totalPaid)} pagado
              </Text>
              <Text style={styles.progressText}>{progress.toFixed(0)}%</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Info adicional */}
        <View style={styles.infoSection}>
          <View style={[styles.infoCard, shadows.small]}>
            <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Fecha de creacion</Text>
              <Text style={styles.infoValue}>{formatDate(debt.createdAt)}</Text>
            </View>
          </View>

          {hasDueDate && (
            <View style={[
              styles.infoCard,
              shadows.small,
              isOverdue && styles.infoCardOverdue
            ]}>
              <Ionicons
                name="alarm-outline"
                size={20}
                color={isOverdue ? colors.danger : colors.warning}
              />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  {isOverdue ? 'Vencido' : 'Fecha de vencimiento'}
                </Text>
                <Text style={[
                  styles.infoValue,
                  isOverdue && { color: colors.danger }
                ]}>
                  {formatDate(debt.dueDate!)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Pagos */}
        <View style={styles.paymentsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Historial de pagos</Text>
            {!isPaid && (
              <TouchableOpacity
                style={styles.addPaymentButton}
                onPress={() => setShowPaymentModal(true)}
              >
                <LinearGradient
                  colors={gradientColors}
                  style={styles.addPaymentGradient}
                >
                  <Ionicons name="add" size={18} color={colors.white} />
                  <Text style={styles.addPaymentText}>Pagar</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>

          {debt.payments.length === 0 ? (
            <View style={styles.emptyPayments}>
              <Ionicons name="wallet-outline" size={40} color={colors.textLight} />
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
            style={styles.modalDismiss}
            activeOpacity={1}
            onPress={() => setShowPaymentModal(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Registrar pago</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>Monto del abono</Text>
              <View style={[styles.modalInputContainer, shadows.small]}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.modalInput}
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
              <Text style={styles.modalHint}>
                Saldo pendiente: {formatCurrency(debt.currentBalance)}
              </Text>

              <Text style={styles.modalLabel}>Nota (opcional)</Text>
              <TextInput
                style={[styles.modalInputContainer, styles.noteInput, shadows.small]}
                value={paymentNote}
                onChangeText={setPaymentNote}
                placeholder="Ej: Pago parcial, transferencia..."
                placeholderTextColor={colors.textLight}
              />

              <View style={styles.modalButtons}>
                <GradientButton
                  title="Registrar pago"
                  onPress={handleAddPayment}
                  gradient={isOwed ? 'danger' : 'success'}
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
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  deleteButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  mainCard: {
    margin: spacing.md,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  statusText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.white,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  paidText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.white,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  personName: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.white,
    marginLeft: spacing.sm,
  },
  description: {
    fontSize: fontSize.md,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: spacing.lg,
  },
  amountSection: {
    marginBottom: spacing.md,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  currentBalanceLabel: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  currentBalance: {
    fontSize: fontSize.xxxl,
    fontWeight: '700',
    color: colors.white,
  },
  originalAmount: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'right',
  },
  progressSection: {
    marginTop: spacing.sm,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  progressText: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  infoSection: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  infoCardOverdue: {
    backgroundColor: colors.danger + '10',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  infoValue: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  paymentsSection: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  addPaymentButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  addPaymentGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  addPaymentText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.white,
  },
  emptyPayments: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyPaymentsText: {
    fontSize: fontSize.md,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalDismiss: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  modalInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  currencySymbol: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.textMuted,
    marginRight: spacing.sm,
  },
  modalInput: {
    flex: 1,
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  noteInput: {
    paddingVertical: spacing.md,
  },
  modalHint: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  modalButtons: {
    marginTop: spacing.md,
  },
});
