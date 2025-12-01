import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { PersonCard, SummaryCard, EmptyState } from '../components';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
import { PersonWithDebts } from '../types';

type RootStackParamList = {
  Home: undefined;
  AddPerson: undefined;
  PersonDetail: { personId: string };
};

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { loading, getTotalOwed, getTotalLent, getPeopleWithDebts } = useApp();

  const peopleWithDebts = getPeopleWithDebts();
  const activePeople = peopleWithDebts.filter(p => p.debts.some(d => d.currentBalance > 0));

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola!</Text>
          <Text style={styles.title}>Mis Finanzas</Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, shadows.medium]}
          onPress={() => navigation.navigate('AddPerson')}
        >
          <LinearGradient
            colors={colors.gradientPrimary}
            style={styles.addButtonGradient}
          >
            <Ionicons name="person-add" size={20} color={colors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <FlatList
        data={activePeople}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.summarySection}>
            <SummaryCard totalOwed={getTotalOwed()} totalLent={getTotalLent()} />

            {activePeople.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Personas</Text>
                <Text style={styles.sectionCount}>{activePeople.length} activas</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <PersonCard
            person={item}
            onPress={() => navigation.navigate('PersonDetail', { personId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="Sin personas registradas"
            message="Agrega una persona o empresa para comenzar a registrar tus deudas y prestamos"
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  greeting: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  addButton: {
    borderRadius: borderRadius.md,
  },
  addButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  summarySection: {
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sectionCount: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
});
