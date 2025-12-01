import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { GradientButton, Avatar } from '../components';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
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
  const { getPersonById, addDebt, getDebtById } = useApp();
  const person = getPersonById(personId);

  const [type, setType] = useState<DebtType>('lent');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [hasDueDate, setHasDueDate] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);

  if (!person) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Persona no encontrada</Text>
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
      // Validar formato de fecha DD/MM/YYYY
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

      // Programar notificaciones si hay fecha de vencimiento
      if (finalDueDate) {
        const hasPermissions = await requestPermissions();
        if (hasPermissions) {
          // Obtener la deuda recien creada (la mas reciente)
          // Nota: En produccion seria mejor retornar el ID de addDebt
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
    // Auto-formatear a DD/MM/YYYY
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
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nueva Deuda</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Persona seleccionada */}
          <View style={styles.personPreview}>
            <Avatar name={person.name} type={person.type} size="small" />
            <Text style={styles.personName}>{person.name}</Text>
          </View>

          {/* Tipo de deuda */}
          <Text style={styles.label}>Tipo de deuda</Text>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[styles.typeButton, shadows.small]}
              onPress={() => setType('lent')}
            >
              {type === 'lent' && (
                <LinearGradient
                  colors={colors.gradientSuccess}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <Ionicons
                name="arrow-down"
                size={22}
                color={type === 'lent' ? colors.white : colors.success}
              />
              <Text style={[
                styles.typeButtonText,
                { color: type === 'lent' ? colors.white : colors.textSecondary }
              ]}>
                Me debe
              </Text>
              <Text style={[
                styles.typeButtonSubtext,
                { color: type === 'lent' ? 'rgba(255,255,255,0.7)' : colors.textMuted }
              ]}>
                Le preste dinero
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.typeButton, shadows.small]}
              onPress={() => setType('owe')}
            >
              {type === 'owe' && (
                <LinearGradient
                  colors={colors.gradientDanger}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <Ionicons
                name="arrow-up"
                size={22}
                color={type === 'owe' ? colors.white : colors.danger}
              />
              <Text style={[
                styles.typeButtonText,
                { color: type === 'owe' ? colors.white : colors.textSecondary }
              ]}>
                Le debo
              </Text>
              <Text style={[
                styles.typeButtonSubtext,
                { color: type === 'owe' ? 'rgba(255,255,255,0.7)' : colors.textMuted }
              ]}>
                Me presto dinero
              </Text>
            </TouchableOpacity>
          </View>

          {/* Descripcion */}
          <Text style={styles.label}>Descripcion</Text>
          <View style={[styles.inputContainer, shadows.small]}>
            <Ionicons name="document-text-outline" size={20} color={colors.textMuted} />
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="Ej: Prestamo para zapatos"
              placeholderTextColor={colors.textLight}
            />
          </View>

          {/* Monto */}
          <Text style={styles.label}>Monto</Text>
          <View style={[styles.inputContainer, shadows.small]}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={[styles.input, styles.amountInput]}
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={colors.textLight}
              keyboardType="numeric"
            />
          </View>

          {/* Fecha de vencimiento */}
          <TouchableOpacity
            style={styles.dueDateToggle}
            onPress={() => setHasDueDate(!hasDueDate)}
          >
            <View style={styles.dueDateToggleLeft}>
              <Ionicons
                name="calendar-outline"
                size={22}
                color={hasDueDate ? colors.primary : colors.textMuted}
              />
              <Text style={styles.dueDateToggleText}>Fecha de vencimiento</Text>
            </View>
            <View style={[
              styles.toggle,
              hasDueDate && styles.toggleActive
            ]}>
              <View style={[
                styles.toggleKnob,
                hasDueDate && styles.toggleKnobActive
              ]} />
            </View>
          </TouchableOpacity>

          {hasDueDate && (
            <View style={[styles.inputContainer, shadows.small]}>
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <TextInput
                style={styles.input}
                value={dueDate}
                onChangeText={formatDateInput}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.textLight}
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
            <GradientButton
              title="Guardar deuda"
              onPress={handleSave}
              loading={loading}
              gradient={type === 'lent' ? 'success' : 'danger'}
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
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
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
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  personPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...shadows.small,
  },
  personName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  typeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  typeButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  typeButtonSubtext: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  currencySymbol: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.textMuted,
  },
  amountInput: {
    fontSize: fontSize.xl,
    fontWeight: '600',
  },
  dueDateToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    ...shadows.small,
  },
  dueDateToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dueDateToggleText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    padding: 2,
  },
  toggleActive: {
    backgroundColor: colors.primary,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  toggleKnobActive: {
    transform: [{ translateX: 22 }],
  },
  notificationNote: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
});
