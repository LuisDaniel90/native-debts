import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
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
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nueva Persona</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: type === 'company' ? '#3B82F6' : '#6366F1' }]}>
              <Ionicons name={type === 'company' ? 'business' : 'person'} size={40} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.label}>Tipo</Text>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[styles.typeButton, type === 'person' && styles.typeButtonActive]}
              onPress={() => setType('person')}
            >
              <Ionicons name="person" size={22} color={type === 'person' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.typeButtonText, type === 'person' && styles.typeButtonTextActive]}>Persona</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.typeButton, type === 'company' && styles.typeButtonCompanyActive]}
              onPress={() => setType('company')}
            >
              <Ionicons name="business" size={22} color={type === 'company' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.typeButtonText, type === 'company' && styles.typeButtonTextActive]}>Empresa</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nombre</Text>
          <View style={styles.inputContainer}>
            <Ionicons name={type === 'company' ? 'business-outline' : 'person-outline'} size={20} color="#9CA3AF" />
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={type === 'company' ? 'Nombre de la empresa' : 'Nombre de la persona'}
              placeholderTextColor="#9CA3AF"
              autoFocus
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Guardar y continuar</Text>
            )}
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  avatarContainer: {
    alignItems: 'center',
    marginVertical: 32,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  typeButtonActive: {
    backgroundColor: '#6366F1',
  },
  typeButtonCompanyActive: {
    backgroundColor: '#3B82F6',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  typeButtonTextActive: {
    color: '#FFFFFF',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    marginLeft: 12,
    fontSize: 16,
    color: '#111827',
  },
  saveButton: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
