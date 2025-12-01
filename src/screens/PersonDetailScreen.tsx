import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Avatar, DebtMiniCard, EmptyState, GradientButton } from '../components';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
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
  const { getPersonById, getDebtsByPerson, deletePerson, addBulkPayment } = useApp();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<DebtType>('owe');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const person = getPersonById(personId);
  const debts = getDebtsByPerson(personId);

  if (!person) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Persona no encontrada</Text>
      </SafeAreaView>
    );
  }

  const activeDebts = debts.filter(d => d.currentBalance > 0);
  const owedDebts = activeDebts.filter(d => d.type === 'owe');
  const lentDebts = activeDebts.filter(d => d.type === 'lent');

  const totalOwed = owedDebts.reduce((sum, d) => sum + d.currentBalance, 0);
  const totalLent = lentDebts.reduce((sum, d) => sum + d.currentBalance, 0);
  const balance = totalLent - totalOwed;

  const handleDelete = () => {
    Alert.alert(
      'Eliminar persona',
      `Se eliminaran todas las deudas y pagos de ${person.name}. Esta accion no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await deletePerson(personId);
            navigation.goBack();
          },
        },
      ]
    );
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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Perfil */}
        <View style={styles.profileSection}>
          <Avatar name={person.name} type={person.type} size="large" />
          <Text style={styles.personName}>{person.name}</Text>
          {person.type === 'company' && (
            <View style={styles.typeBadge}>
              <Ionicons name="business-outline" size={12} color={colors.info} />
              <Text style={styles.typeBadgeText}>Empresa</Text>
            </View>
          )}
        </View>

        {/* Balance */}
        <LinearGradient
          colors={balance >= 0 ? colors.gradientSuccess : colors.gradientDanger}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.balanceCard, shadows.medium]}
        >
          <Text style={styles.balanceLabel}>Balance con {person.name}</Text>
          <Text style={styles.balanceValue}>
            {balance >= 0 ? 'Te debe' : 'Le debes'} {formatCurrency(Math.abs(balance))}
          </Text>
        </LinearGradient>

        {/* Resumen rapido */}
        <View style={styles.quickStats}>
          <TouchableOpacity
            style={[styles.statCard, shadows.small]}
            onPress={() => totalOwed > 0 && openPaymentModal('owe')}
            disabled={totalOwed === 0}
          >
            <View style={[styles.statIcon, { backgroundColor: colors.danger + '15' }]}>
              <Ionicons name="arrow-up" size={20} color={colors.danger} />
            </View>
            <Text style={styles.statLabel}>Le debo</Text>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {formatCurrency(totalOwed)}
            </Text>
            {totalOwed > 0 && (
              <Text style={styles.statAction}>Toca para pagar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, shadows.small]}
            onPress={() => totalLent > 0 && openPaymentModal('lent')}
            disabled={totalLent === 0}
          >
            <View style={[styles.statIcon, { backgroundColor: colors.success + '15' }]}>
              <Ionicons name="arrow-down" size={20} color={colors.success} />
            </View>
            <Text style={styles.statLabel}>Me debe</Text>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {formatCurrency(totalLent)}
            </Text>
            {totalLent > 0 && (
              <Text style={styles.statAction}>Toca para cobrar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Lista de deudas */}
        <View style={styles.debtsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Deudas activas</Text>
            <TouchableOpacity
              style={styles.addDebtButton}
              onPress={() => navigation.navigate('AddDebt', { personId })}
            >
              <LinearGradient
                colors={colors.gradientPrimary}
                style={styles.addDebtGradient}
              >
                <Ionicons name="add" size={18} color={colors.white} />
                <Text style={styles.addDebtText}>Nueva</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {activeDebts.length === 0 ? (
            <View style={styles.emptyDebts}>
              <Ionicons name="document-text-outline" size={40} color={colors.textLight} />
              <Text style={styles.emptyDebtsText}>Sin deudas activas</Text>
              <Text style={styles.emptyDebtsSubtext}>
                Agrega una nueva deuda para comenzar
              </Text>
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
            style={styles.modalDismiss}
            activeOpacity={1}
            onPress={() => setShowPaymentModal(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {paymentType === 'owe' ? 'Registrar pago' : 'Registrar cobro'}
              </Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalSubtitle}>
                {paymentType === 'owe'
                  ? `Pagar a ${person.name}`
                  : `Cobrar de ${person.name}`
                }
              </Text>

              <Text style={styles.modalLabel}>Monto</Text>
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
                Maximo: {formatCurrency(paymentType === 'owe' ? totalOwed : totalLent)}
              </Text>

              <Text style={styles.modalLabel}>Nota (opcional)</Text>
              <TextInput
                style={[styles.modalInputContainer, styles.noteInput, shadows.small]}
                value={paymentNote}
                onChangeText={setPaymentNote}
                placeholder="Ej: Pago parcial, transferencia..."
                placeholderTextColor={colors.textLight}
                multiline
              />

              <Text style={styles.distributionNote}>
                El pago se distribuira automaticamente a las deudas mas antiguas
              </Text>

              <GradientButton
                title={paymentType === 'owe' ? 'Registrar pago' : 'Registrar cobro'}
                onPress={handleBulkPayment}
                gradient={paymentType === 'owe' ? 'danger' : 'success'}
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  personName: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    backgroundColor: colors.info + '15',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  typeBadgeText: {
    fontSize: fontSize.xs,
    color: colors.info,
    fontWeight: '500',
  },
  balanceCard: {
    marginHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: spacing.xs,
  },
  balanceValue: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.white,
  },
  quickStats: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    marginTop: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  statValue: {
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  statAction: {
    fontSize: fontSize.xs,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  debtsSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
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
  addDebtButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  addDebtGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  addDebtText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.white,
  },
  emptyDebts: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyDebtsText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  emptyDebtsSubtext: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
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
    marginBottom: spacing.sm,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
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
    minHeight: 60,
    textAlignVertical: 'top',
  },
  modalHint: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  distributionNote: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.lg,
    fontStyle: 'italic',
  },
});
