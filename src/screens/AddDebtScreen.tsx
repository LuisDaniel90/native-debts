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
  StyleSheet,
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
      <SafeAreaView style={styles.notFoundContainer}>
        <Text style={styles.notFoundText}>Persona no encontrada</Text>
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
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nueva Deuda</Text>
          <View style={styles.headerPlaceholder} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Persona seleccionada */}
          <View style={styles.personCard}>
            <Avatar name={person.name} type={person.type} size="small" />
            <Text style={styles.personCardName}>{person.name}</Text>
          </View>

          {/* Tipo de deuda */}
          <Text style={styles.label}>Tipo de deuda</Text>
          <View style={styles.typeButtonsRow}>
            <TouchableOpacity
              style={[styles.typeButton, type === 'lent' && styles.typeButtonLentActive]}
              onPress={() => setType('lent')}
            >
              <Ionicons
                name="arrow-down"
                size={22}
                color={type === 'lent' ? '#FFFFFF' : '#10B981'}
              />
              <Text style={[styles.typeButtonTitle, type === 'lent' && styles.typeButtonTitleActive]}>
                Me debe
              </Text>
              <Text style={[styles.typeButtonSubtitle, type === 'lent' && styles.typeButtonSubtitleActive]}>
                Le preste dinero
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.typeButton, type === 'owe' && styles.typeButtonOweActive]}
              onPress={() => setType('owe')}
            >
              <Ionicons
                name="arrow-up"
                size={22}
                color={type === 'owe' ? '#FFFFFF' : '#EF4444'}
              />
              <Text style={[styles.typeButtonTitle, type === 'owe' && styles.typeButtonTitleActive]}>
                Le debo
              </Text>
              <Text style={[styles.typeButtonSubtitle, type === 'owe' && styles.typeButtonSubtitleActive]}>
                Me presto dinero
              </Text>
            </TouchableOpacity>
          </View>

          {/* Descripcion */}
          <Text style={[styles.label, styles.labelSpacing]}>Descripcion</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="document-text-outline" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="Ej: Prestamo para zapatos"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Monto */}
          <Text style={[styles.label, styles.labelSpacing]}>Monto</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>

          {/* Toggle fecha de vencimiento */}
          <TouchableOpacity
            style={styles.toggleContainer}
            onPress={() => setHasDueDate(!hasDueDate)}
          >
            <View style={styles.toggleLeft}>
              <Ionicons
                name="calendar-outline"
                size={22}
                color={hasDueDate ? '#6366F1' : '#9CA3AF'}
              />
              <Text style={styles.toggleLabel}>Fecha de vencimiento</Text>
            </View>
            <View style={[styles.toggle, hasDueDate && styles.toggleActive]}>
              <View style={[styles.toggleKnob, hasDueDate && styles.toggleKnobActive]} />
            </View>
          </TouchableOpacity>

          {hasDueDate && (
            <View style={styles.dateInputContainer}>
              <Ionicons name="calendar" size={20} color="#6366F1" />
              <TextInput
                style={styles.input}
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
            <Text style={styles.notificationNote}>
              Recibiras una notificacion un dia antes y el dia del vencimiento
            </Text>
          )}

          <View style={styles.buttonContainer}>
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
  headerPlaceholder: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  personCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  labelSpacing: {
    marginTop: 16,
  },
  typeButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  typeButtonLentActive: {
    backgroundColor: '#10B981',
  },
  typeButtonOweActive: {
    backgroundColor: '#EF4444',
  },
  typeButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    color: '#4B5563',
  },
  typeButtonTitleActive: {
    color: '#FFFFFF',
  },
  typeButtonSubtitle: {
    fontSize: 12,
    marginTop: 2,
    color: '#9CA3AF',
  },
  typeButtonSubtitleActive: {
    color: 'rgba(255,255,255,0.7)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#111827',
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  amountInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleLabel: {
    fontSize: 16,
    color: '#111827',
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#D1D5DB',
    padding: 2,
  },
  toggleActive: {
    backgroundColor: '#6366F1',
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  toggleKnobActive: {
    marginLeft: 20,
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 12,
  },
  notificationNote: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginTop: 32,
  },
});
