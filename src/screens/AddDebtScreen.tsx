import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Button, Avatar } from '../components';
import { DebtType } from '../types';
import { scheduleDebtReminder, scheduleDueDateNotification, requestPermissions } from '../services/notifications';

type RootStackParamList = {
  Home: undefined;
  PersonDetail: { personId: string };
  AddDebt: { personId: string };
  DebtDetail: { debtId: string };
};

type AddDebtScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddDebt'>;
type AddDebtScreenRouteProp = RouteProp<RootStackParamList, 'AddDebt'>;

interface AddDebtScreenProps {
  navigation: AddDebtScreenNavigationProp;
  route: AddDebtScreenRouteProp;
}

export const AddDebtScreen: React.FC<AddDebtScreenProps> = ({ navigation, route }) => {
  const { personId } = route.params;
  const { getPersonById, addDebt } = useApp();
  const person = getPersonById(personId);

  const [type, setType] = useState<DebtType>('lent');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [hasDueDate, setHasDueDate] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);

  if (!person) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Persona no encontrada</Text>
      </SafeAreaView>
    );
  }

  const handleSave = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Ingresa una descripcion');
      return;
    }

    const numericAmount = parseFloat(amount.replace(/[^0-9.]/g, ''));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Error', 'Ingresa un monto valido');
      return;
    }

    let finalDueDate: string | undefined;
    if (hasDueDate && dueDate) {
      const dateMatch = dueDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (!dateMatch) {
        Alert.alert('Error', 'Formato de fecha invalido. Usa DD/MM/YYYY');
        return;
      }
      const [, day, month, year] = dateMatch;
      const parsedDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      if (isNaN(parsedDate.getTime())) {
        Alert.alert('Error', 'Fecha invalida');
        return;
      }
      finalDueDate = parsedDate.toISOString();
    }

    setLoading(true);
    try {
      await addDebt(personId, type, description.trim(), numericAmount, finalDueDate);

      if (finalDueDate) {
        const hasPermissions = await requestPermissions();
        if (hasPermissions) {
          const debt = {
            id: 'temp',
            personId,
            type,
            description: description.trim(),
            originalAmount: numericAmount,
            currentBalance: numericAmount,
            dueDate: finalDueDate,
            createdAt: new Date().toISOString(),
            payments: [],
            archived: false,
          };
          await scheduleDebtReminder(debt, person.name, 1);
          await scheduleDueDateNotification(debt, person.name);
        }
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la deuda');
    } finally {
      setLoading(false);
    }
  };

  const formatDateInput = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    let formatted = '';
    if (cleaned.length > 0) {
      formatted = cleaned.substring(0, 2);
    }
    if (cleaned.length > 2) {
      formatted += '/' + cleaned.substring(2, 4);
    }
    if (cleaned.length > 4) {
      formatted += '/' + cleaned.substring(4, 8);
    }
    setDueDate(formatted);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row justify-between items-center px-4 py-4">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center"
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">Nueva Deuda</Text>
          <View className="w-10" />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Persona seleccionada */}
          <View className="flex-row items-center bg-white rounded-xl p-4 mb-6 shadow-sm">
            <Avatar name={person.name} type={person.type} size="small" />
            <Text className="text-base font-semibold text-gray-900 ml-3">{person.name}</Text>
          </View>

          {/* Tipo de deuda */}
          <Text className="text-sm font-semibold text-gray-500 mb-2">Tipo de deuda</Text>
          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              className={`flex-1 items-center py-5 rounded-xl ${type === 'lent' ? 'bg-emerald-500' : 'bg-white'}`}
              onPress={() => setType('lent')}
            >
              <Ionicons
                name="arrow-down"
                size={22}
                color={type === 'lent' ? '#FFFFFF' : '#10B981'}
              />
              <Text className={`text-base font-semibold mt-2 ${type === 'lent' ? 'text-white' : 'text-gray-600'}`}>
                Me debe
              </Text>
              <Text className={`text-xs mt-0.5 ${type === 'lent' ? 'text-white/70' : 'text-gray-400'}`}>
                Le preste dinero
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`flex-1 items-center py-5 rounded-xl ${type === 'owe' ? 'bg-red-500' : 'bg-white'}`}
              onPress={() => setType('owe')}
            >
              <Ionicons
                name="arrow-up"
                size={22}
                color={type === 'owe' ? '#FFFFFF' : '#EF4444'}
              />
              <Text className={`text-base font-semibold mt-2 ${type === 'owe' ? 'text-white' : 'text-gray-600'}`}>
                Le debo
              </Text>
              <Text className={`text-xs mt-0.5 ${type === 'owe' ? 'text-white/70' : 'text-gray-400'}`}>
                Me presto dinero
              </Text>
            </TouchableOpacity>
          </View>

          {/* Descripcion */}
          <Text className="text-sm font-semibold text-gray-500 mb-2 mt-4">Descripcion</Text>
          <View className="flex-row items-center bg-white rounded-xl px-4 gap-2">
            <Ionicons name="document-text-outline" size={20} color="#9CA3AF" />
            <TextInput
              className="flex-1 py-4 text-base text-gray-900"
              value={description}
              onChangeText={setDescription}
              placeholder="Ej: Prestamo para zapatos"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Monto */}
          <Text className="text-sm font-semibold text-gray-500 mb-2 mt-4">Monto</Text>
          <View className="flex-row items-center bg-white rounded-xl px-4 gap-2">
            <Text className="text-xl font-semibold text-gray-400">$</Text>
            <TextInput
              className="flex-1 py-4 text-xl font-semibold text-gray-900"
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>

          {/* Toggle fecha de vencimiento */}
          <TouchableOpacity
            className="flex-row justify-between items-center bg-white rounded-xl p-4 mt-6"
            onPress={() => setHasDueDate(!hasDueDate)}
          >
            <View className="flex-row items-center gap-2">
              <Ionicons
                name="calendar-outline"
                size={22}
                color={hasDueDate ? '#6366F1' : '#9CA3AF'}
              />
              <Text className="text-base text-gray-900">Fecha de vencimiento</Text>
            </View>
            <View className={`w-12 h-7 rounded-full p-0.5 ${hasDueDate ? 'bg-primary' : 'bg-gray-300'}`}>
              <View
                className={`w-6 h-6 rounded-full bg-white ${hasDueDate ? 'ml-5' : 'ml-0'}`}
              />
            </View>
          </TouchableOpacity>

          {hasDueDate && (
            <View className="flex-row items-center bg-white rounded-xl px-4 gap-2 mt-3">
              <Ionicons name="calendar" size={20} color="#6366F1" />
              <TextInput
                className="flex-1 py-4 text-base text-gray-900"
                value={dueDate}
                onChangeText={formatDateInput}
                placeholder="DD/MM/YYYY"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
          )}

          {hasDueDate && (
            <Text className="text-xs text-gray-400 text-center mt-2 italic">
              Recibiras una notificacion un dia antes y el dia del vencimiento
            </Text>
          )}

          <View className="mt-8">
            <Button
              title="Guardar deuda"
              onPress={handleSave}
              loading={loading}
              variant={type === 'lent' ? 'success' : 'danger'}
              fullWidth
              size="large"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
