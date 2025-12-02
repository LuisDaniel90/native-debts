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
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">Nueva Persona</Text>
          <View className="w-10" />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar Preview */}
          <View className="items-center my-8">
            <View className={`w-24 h-24 rounded-full items-center justify-center ${type === 'company' ? 'bg-blue-500' : 'bg-primary'}`}>
              <Ionicons
                name={type === 'company' ? 'business' : 'person'}
                size={40}
                color="#FFFFFF"
              />
            </View>
          </View>

          {/* Tipo */}
          <Text className="text-sm font-medium text-gray-500 mb-3">Tipo</Text>
          <View className="flex-row gap-3 mb-6">
            <TouchableOpacity
              className={`flex-1 flex-row items-center justify-center gap-2 py-4 rounded-xl ${type === 'person' ? 'bg-primary' : 'bg-white'}`}
              onPress={() => setType('person')}
            >
              <Ionicons
                name="person"
                size={22}
                color={type === 'person' ? '#FFFFFF' : '#6B7280'}
              />
              <Text className={`text-base font-medium ${type === 'person' ? 'text-white' : 'text-gray-500'}`}>
                Persona
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`flex-1 flex-row items-center justify-center gap-2 py-4 rounded-xl ${type === 'company' ? 'bg-blue-500' : 'bg-white'}`}
              onPress={() => setType('company')}
            >
              <Ionicons
                name="business"
                size={22}
                color={type === 'company' ? '#FFFFFF' : '#6B7280'}
              />
              <Text className={`text-base font-medium ${type === 'company' ? 'text-white' : 'text-gray-500'}`}>
                Empresa
              </Text>
            </TouchableOpacity>
          </View>

          {/* Nombre */}
          <Text className="text-sm font-medium text-gray-500 mb-3">Nombre</Text>
          <View className="flex-row items-center bg-white rounded-xl px-4 mb-8">
            <Ionicons
              name={type === 'company' ? 'business-outline' : 'person-outline'}
              size={20}
              color="#9CA3AF"
            />
            <TextInput
              className="flex-1 py-4 ml-3 text-base text-gray-900"
              value={name}
              onChangeText={setName}
              placeholder={type === 'company' ? 'Nombre de la empresa' : 'Nombre de la persona'}
              placeholderTextColor="#9CA3AF"
              autoFocus
            />
          </View>

          {/* Botón Guardar */}
          <TouchableOpacity
            className={`py-4 rounded-xl items-center ${loading ? 'bg-gray-300' : 'bg-gray-900'}`}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white text-base font-semibold">Guardar y continuar</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
