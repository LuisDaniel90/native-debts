import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { EmptyState, Avatar } from '../components';
import { formatCurrency, formatDate } from '../utils/format';
import { Debt } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Calendar: undefined;
  DebtDetail: { debtId: string };
};

type CalendarScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Calendar'>;

interface CalendarScreenProps {
  navigation: CalendarScreenNavigationProp;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({ navigation }) => {
  const { debts, getPersonById } = useApp();
  const [upcomingDebts, setUpcomingDebts] = useState<Debt[]>([]);
  const [overdueDebts, setOverdueDebts] = useState<Debt[]>([]);

  useEffect(() => {
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    const debtsWithDueDate = debts.filter(d => d.dueDate && d.currentBalance > 0);

    const overdue = debtsWithDueDate
      .filter(d => new Date(d.dueDate!) < now)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

    const upcoming = debtsWithDueDate
      .filter(d => {
        const dueDate = new Date(d.dueDate!);
        return dueDate >= now && dueDate <= thirtyDaysFromNow;
      })
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

    setOverdueDebts(overdue);
    setUpcomingDebts(upcoming);
  }, [debts]);

  const getDaysRemaining = (dueDate: string) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const renderDebtItem = (debt: Debt, isOverdue: boolean = false) => {
    const person = getPersonById(debt.personId);
    if (!person) return null;

    const daysRemaining = getDaysRemaining(debt.dueDate!);
    const isOwed = debt.type === 'owe';

    return (
      <TouchableOpacity
        key={debt.id}
        style={[styles.debtCard, isOverdue && styles.debtCardOverdue]}
        onPress={() => navigation.navigate('DebtDetail', { debtId: debt.id })}
        activeOpacity={0.7}
      >
        <View style={[styles.debtIndicator, { backgroundColor: isOwed ? '#EF4444' : '#10B981' }]} />

        <View style={styles.debtContent}>
          <View style={styles.debtHeader}>
            <View style={styles.debtPersonInfo}>
              <Avatar name={person.name} type={person.type} size="small" />
              <View style={styles.debtPersonDetails}>
                <Text style={styles.debtPersonName}>{person.name}</Text>
                <Text style={styles.debtDescription} numberOfLines={1}>
                  {debt.description}
                </Text>
              </View>
            </View>

            <View style={styles.debtAmountContainer}>
              <Text style={[styles.debtAmount, { color: isOwed ? '#EF4444' : '#10B981' }]}>
                {formatCurrency(debt.currentBalance)}
              </Text>
              <Text style={[styles.debtType, { color: isOwed ? '#EF4444' : '#10B981' }]}>
                {isOwed ? 'Debo' : 'Me debe'}
              </Text>
            </View>
          </View>

          <View style={styles.debtFooter}>
            <View style={styles.debtDateInfo}>
              <Ionicons
                name={isOverdue ? 'alert-circle' : 'calendar'}
                size={16}
                color={isOverdue ? '#EF4444' : '#F59E0B'}
              />
              <Text style={[styles.debtDate, isOverdue && styles.debtDateOverdue]}>
                {formatDate(debt.dueDate!)}
              </Text>
            </View>

            <View style={[
              styles.daysRemaining,
              isOverdue ? styles.daysRemainingOverdue :
              daysRemaining <= 3 ? styles.daysRemainingWarning : styles.daysRemainingNormal
            ]}>
              <Text style={styles.daysRemainingText}>
                {isOverdue
                  ? `${Math.abs(daysRemaining)} dias vencido`
                  : daysRemaining === 0
                    ? 'Hoy'
                    : daysRemaining === 1
                      ? 'Manana'
                      : `${daysRemaining} dias`
                }
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const hasContent = overdueDebts.length > 0 || upcomingDebts.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Vencimientos</Text>
        <Text style={styles.headerSubtitle}>Proximos 30 dias</Text>
      </View>

      {!hasContent ? (
        <EmptyState
          icon="calendar-outline"
          title="Sin vencimientos"
          message="No tienes deudas con fecha de vencimiento proxima"
        />
      ) : (
        <FlatList
          data={[
            ...(overdueDebts.length > 0 ? [{ type: 'header', title: 'Vencidas', count: overdueDebts.length }] : []),
            ...overdueDebts.map(d => ({ type: 'debt', debt: d, overdue: true })),
            ...(upcomingDebts.length > 0 ? [{ type: 'header', title: 'Proximas', count: upcomingDebts.length }] : []),
            ...upcomingDebts.map(d => ({ type: 'debt', debt: d, overdue: false })),
          ]}
          keyExtractor={(item, index) => item.type === 'header' ? `header-${index}` : (item as any).debt.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{(item as any).title}</Text>
                  <View style={[
                    styles.sectionCount,
                    (item as any).title === 'Vencidas' ? styles.sectionCountOverdue : styles.sectionCountNormal
                  ]}>
                    <Text style={styles.sectionCountText}>{(item as any).count}</Text>
                  </View>
                </View>
              );
            }
            return renderDebtItem((item as any).debt, (item as any).overdue);
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  sectionCount: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  sectionCountOverdue: {
    backgroundColor: '#EF4444',
  },
  sectionCountNormal: {
    backgroundColor: '#6366F1',
  },
  sectionCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  debtCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  debtCardOverdue: {
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  debtIndicator: {
    width: 4,
  },
  debtContent: {
    flex: 1,
    padding: 16,
  },
  debtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  debtPersonInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  debtPersonDetails: {
    marginLeft: 8,
    flex: 1,
  },
  debtPersonName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  debtDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  debtAmountContainer: {
    alignItems: 'flex-end',
  },
  debtAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  debtType: {
    fontSize: 12,
    fontWeight: '500',
  },
  debtFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  debtDateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  debtDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  debtDateOverdue: {
    color: '#EF4444',
  },
  daysRemaining: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  daysRemainingOverdue: {
    backgroundColor: '#FEE2E2',
  },
  daysRemainingWarning: {
    backgroundColor: '#FEF3C7',
  },
  daysRemainingNormal: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  daysRemainingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
});
