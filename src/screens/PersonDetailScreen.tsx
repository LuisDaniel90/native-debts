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
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Persona no encontrada</Text>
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
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 py-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 items-center justify-center"
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900">Detalle</Text>
        <TouchableOpacity onPress={handleArchive} className="w-10 h-10 items-center justify-center">
          <Ionicons
            name={person.archived ? "refresh-outline" : "archive-outline"}
            size={22}
            color={person.archived ? "#10B981" : "#F59E0B"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Perfil */}
        <View className="items-center py-6">
          <Avatar name={person.name} type={person.type} size="large" />
          <Text className="text-2xl font-bold text-gray-900 mt-4">{person.name}</Text>
          <View className="flex-row gap-2 mt-2">
            {person.type === 'company' && (
              <View className="flex-row items-center gap-1 bg-blue-100 px-3 py-1 rounded-full">
                <Ionicons name="business-outline" size={12} color="#3B82F6" />
                <Text className="text-xs text-blue-500 font-medium">Empresa</Text>
              </View>
            )}
            {person.archived && (
              <View className="flex-row items-center gap-1 bg-amber-100 px-3 py-1 rounded-full">
                <Ionicons name="archive" size={12} color="#F59E0B" />
                <Text className="text-xs text-amber-600 font-medium">Archivado</Text>
              </View>
            )}
          </View>
        </View>

        {/* Balance Card */}
        <View className={`mx-4 rounded-2xl p-5 items-center ${balance >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}>
          <Text className="text-sm text-white/80 mb-1">Balance con {person.name}</Text>
          <Text className="text-xl font-bold text-white">
            {balance >= 0 ? 'Te debe' : 'Le debes'} {formatCurrency(Math.abs(balance))}
          </Text>
        </View>

        {/* Stats Cards */}
        <View className="flex-row px-4 gap-3 mt-4">
          <TouchableOpacity
            className="flex-1 bg-white rounded-2xl p-4 items-center"
            onPress={() => totalOwed > 0 && openPaymentModal('owe')}
            disabled={totalOwed === 0}
          >
            <View className="w-10 h-10 bg-red-100 rounded-xl items-center justify-center mb-2">
              <Ionicons name="arrow-up" size={20} color="#EF4444" />
            </View>
            <Text className="text-sm text-gray-500 mb-1">Le debo</Text>
            <Text className="text-lg font-bold text-red-500">
              {formatCurrency(totalOwed)}
            </Text>
            {totalOwed > 0 && (
              <Text className="text-xs text-primary mt-2">Toca para pagar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 bg-white rounded-2xl p-4 items-center"
            onPress={() => totalLent > 0 && openPaymentModal('lent')}
            disabled={totalLent === 0}
          >
            <View className="w-10 h-10 bg-emerald-100 rounded-xl items-center justify-center mb-2">
              <Ionicons name="arrow-down" size={20} color="#10B981" />
            </View>
            <Text className="text-sm text-gray-500 mb-1">Me debe</Text>
            <Text className="text-lg font-bold text-emerald-500">
              {formatCurrency(totalLent)}
            </Text>
            {totalLent > 0 && (
              <Text className="text-xs text-primary mt-2">Toca para cobrar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Deudas Section */}
        <View className="px-4 pt-6 pb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-semibold text-gray-900">Deudas activas</Text>
            <TouchableOpacity
              className="flex-row items-center bg-primary px-4 py-2 rounded-xl gap-1"
              onPress={() => navigation.navigate('AddDebt', { personId })}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text className="text-sm font-semibold text-white">Nueva</Text>
            </TouchableOpacity>
          </View>

          {activeDebts.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="document-text-outline" size={40} color="#9CA3AF" />
              <Text className="text-base font-semibold text-gray-500 mt-4">Sin deudas activas</Text>
              <Text className="text-sm text-gray-400 mt-1">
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
          className="flex-1 bg-black/50 justify-end"
        >
          <TouchableOpacity
            className="flex-1"
            activeOpacity={1}
            onPress={() => setShowPaymentModal(false)}
          />
          <View className="bg-white rounded-t-3xl p-6 pb-10">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xl font-bold text-gray-900">
                {paymentType === 'owe' ? 'Registrar pago' : 'Registrar cobro'}
              </Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text className="text-base text-gray-500 mb-6">
                {paymentType === 'owe'
                  ? `Pagar a ${person.name}`
                  : `Cobrar de ${person.name}`
                }
              </Text>

              <Text className="text-sm font-semibold text-gray-500 mb-2">Monto</Text>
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
                Maximo: {formatCurrency(paymentType === 'owe' ? totalOwed : totalLent)}
              </Text>

              <Text className="text-sm font-semibold text-gray-500 mb-2">Nota (opcional)</Text>
              <TextInput
                className="bg-gray-100 rounded-xl px-4 py-4 text-base text-gray-900 min-h-[60px]"
                value={paymentNote}
                onChangeText={setPaymentNote}
                placeholder="Ej: Pago parcial, transferencia..."
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
              />

              <Text className="text-xs text-gray-400 text-center my-4 italic">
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
