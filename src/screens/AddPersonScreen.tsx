import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { GradientButton } from '../components';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
import { PersonType } from '../types';

type RootStackParamList = {
  Home: undefined;
  AddPerson: undefined;
  PersonDetail: { personId: string };
};

type AddPersonScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddPerson'>;

interface AddPersonScreenProps {
  navigation: AddPersonScreenNavigationProp;
}

export const AddPersonScreen: React.FC<AddPersonScreenProps> = ({ navigation }) => {
  const { addPerson } = useApp();
  const [name, setName] = useState('');
  const [type, setType] = useState<PersonType>('person');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Ingresa un nombre');
      return;
    }

    setLoading(true);
    try {
      const newPerson = await addPerson(name.trim(), type);
      navigation.replace('PersonDetail', { personId: newPerson.id });
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar');
    } finally {
      setLoading(false);
    }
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
          <Text style={styles.headerTitle}>Nueva Persona</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarPreview}>
            <LinearGradient
              colors={type === 'company' ? colors.gradientOcean : colors.gradientPrimary}
              style={styles.avatarGradient}
            >
              <Ionicons
                name={type === 'company' ? 'business' : 'person'}
                size={40}
                color={colors.white}
              />
            </LinearGradient>
          </View>

          <Text style={styles.label}>Tipo</Text>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                shadows.small,
                type === 'person' && styles.typeButtonActive,
              ]}
              onPress={() => setType('person')}
            >
              {type === 'person' && (
                <LinearGradient
                  colors={colors.gradientPrimary}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              )}
              <Ionicons
                name="person"
                size={24}
                color={type === 'person' ? colors.white : colors.textSecondary}
              />
              <Text style={[
                styles.typeButtonText,
                type === 'person' && styles.typeButtonTextActive
              ]}>
                Persona
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeButton,
                shadows.small,
                type === 'company' && styles.typeButtonActiveCompany,
              ]}
              onPress={() => setType('company')}
            >
              {type === 'company' && (
                <LinearGradient
                  colors={colors.gradientOcean}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              )}
              <Ionicons
                name="business"
                size={24}
                color={type === 'company' ? colors.white : colors.textSecondary}
              />
              <Text style={[
                styles.typeButtonText,
                type === 'company' && styles.typeButtonTextActive
              ]}>
                Empresa
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nombre</Text>
          <View style={[styles.inputContainer, shadows.small]}>
            <Ionicons
              name={type === 'company' ? 'business-outline' : 'person-outline'}
              size={20}
              color={colors.textMuted}
            />
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={type === 'company' ? 'Nombre de la empresa' : 'Nombre de la persona'}
              placeholderTextColor={colors.textLight}
              autoFocus
            />
          </View>

          <View style={styles.buttonContainer}>
            <GradientButton
              title="Guardar y continuar"
              onPress={handleSave}
              loading={loading}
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
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  avatarPreview: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  avatarGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  typeButtonActive: {
    borderWidth: 0,
  },
  typeButtonActiveCompany: {
    borderWidth: 0,
  },
  typeButtonText: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  typeButtonTextActive: {
    color: colors.white,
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
  buttonContainer: {
    marginTop: spacing.xl,
  },
});
