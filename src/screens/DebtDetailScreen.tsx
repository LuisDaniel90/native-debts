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
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Deuda no encontrada</Text>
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
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 py-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 items-center justify-center"
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900">Detalle de deuda</Text>
        <TouchableOpacity onPress={handleArchiveDebt} className="w-10 h-10 items-center justify-center">
          <Ionicons
            name={debt.archived ? "refresh-outline" : "archive-outline"}
            size={22}
            color={debt.archived ? "#10B981" : "#F59E0B"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Card principal */}
        <View className={`mx-4 rounded-2xl p-5 ${isOwed ? 'bg-red-500' : 'bg-emerald-500'}`}>
          {/* Header del card */}
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
              <Ionicons
                name={isOwed ? 'arrow-up' : 'arrow-down'}
                size={14}
                color="#FFFFFF"
              />
              <Text className="text-sm font-semibold text-white">
                {isOwed ? 'Le debo' : 'Me debe'}
              </Text>
            </View>
            <View className="flex-row gap-1">
              {debt.archived && (
                <View className="flex-row items-center gap-1 bg-black/30 px-2 py-1 rounded-full">
                  <Ionicons name="archive" size={14} color="#FFFFFF" />
                  <Text className="text-sm font-semibold text-white">Archivado</Text>
                </View>
              )}
              {isPaid && (
                <View className="flex-row items-center gap-1 bg-white/30 px-2 py-1 rounded-full">
                  <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                  <Text className="text-sm font-semibold text-white">Pagado</Text>
                </View>
              )}
            </View>
          </View>

          {/* Persona */}
          <View className="flex-row items-center mb-2">
            <Avatar name={person.name} type={person.type} size="small" />
            <Text className="text-lg font-semibold text-white ml-2">{person.name}</Text>
          </View>

          <Text className="text-base text-white/90 mb-4">{debt.description}</Text>

          {/* Montos */}
          <View className="mb-3">
            <View className="flex-row justify-between items-baseline">
              <Text className="text-sm text-white/70">Saldo pendiente</Text>
              <Text className="text-3xl font-bold text-white">
                {formatCurrency(debt.currentBalance)}
              </Text>
            </View>
            <Text className="text-sm text-white/70 text-right">
              de {formatCurrency(debt.originalAmount)}
            </Text>
          </View>

          {/* Barra de progreso */}
          <View className="mt-2">
            <View className="h-2 bg-white/30 rounded-full overflow-hidden">
              <View
                className="h-full bg-white rounded-full"
                style={{ width: `${progress}%` }}
              />
            </View>
            <View className="flex-row justify-between mt-2">
              <Text className="text-sm text-white/80">
                {formatCurrency(totalPaid)} pagado
              </Text>
              <Text className="text-sm text-white/80">{progress.toFixed(0)}%</Text>
            </View>
          </View>
        </View>

        {/* Info adicional */}
        <View className="px-4 mt-4 gap-2">
          <View className="flex-row items-center bg-white rounded-xl p-4 gap-3">
            <Ionicons name="calendar-outline" size={20} color="#9CA3AF" />
            <View className="flex-1">
              <Text className="text-xs text-gray-400">Fecha de creacion</Text>
              <Text className="text-base font-semibold text-gray-900">{formatDate(debt.createdAt)}</Text>
            </View>
          </View>

          {hasDueDate && (
            <View className={`flex-row items-center rounded-xl p-4 gap-3 ${isOverdue ? 'bg-red-50' : 'bg-white'}`}>
              <Ionicons
                name="alarm-outline"
                size={20}
                color={isOverdue ? '#EF4444' : '#F59E0B'}
              />
              <View className="flex-1">
                <Text className="text-xs text-gray-400">
                  {isOverdue ? 'Vencido' : 'Fecha de vencimiento'}
                </Text>
                <Text className={`text-base font-semibold ${isOverdue ? 'text-red-500' : 'text-gray-900'}`}>
                  {formatDate(debt.dueDate!)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Pagos */}
        <View className="px-4 pt-6 pb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-semibold text-gray-900">Historial de pagos</Text>
            {!isPaid && (
              <TouchableOpacity
                className={`flex-row items-center px-4 py-2 rounded-xl gap-1 ${isOwed ? 'bg-red-500' : 'bg-emerald-500'}`}
                onPress={() => setShowPaymentModal(true)}
              >
                <Ionicons name="add" size={18} color="#FFFFFF" />
                <Text className="text-sm font-semibold text-white">Pagar</Text>
              </TouchableOpacity>
            )}
          </View>

          {debt.payments.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="wallet-outline" size={40} color="#9CA3AF" />
              <Text className="text-base text-gray-400 mt-4">Sin pagos registrados</Text>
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
          className="flex-1 bg-black/50 justify-end"
        >
          <TouchableOpacity
            className="flex-1"
            activeOpacity={1}
            onPress={() => setShowPaymentModal(false)}
          />
          <View className="bg-white rounded-t-3xl p-6 pb-10">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-900">Registrar pago</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-sm font-semibold text-gray-500 mb-2">Monto del abono</Text>
              <View className="flex-row items-center bg-gray-100 rounded-xl px-4 mb-1">
                <Text className="text-xl font-semibold text-gray-400 mr-2">$</Text>
                <TextInput
                  className="flex-1 text-xl font-semibold text-gray-900 py-4"
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
              <Text className="text-xs text-gray-400 mb-4">
                Saldo pendiente: {formatCurrency(debt.currentBalance)}
              </Text>

              <Text className="text-sm font-semibold text-gray-500 mb-2">Nota (opcional)</Text>
              <TextInput
                className="bg-gray-100 rounded-xl px-4 py-4 text-base text-gray-900"
                value={paymentNote}
                onChangeText={setPaymentNote}
                placeholder="Ej: Pago parcial, transferencia..."
                placeholderTextColor="#9CA3AF"
              />

              <View className="mt-6">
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
