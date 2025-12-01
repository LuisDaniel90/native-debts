import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { DebtMiniCard, EmptyState, Avatar } from '../components';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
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
        style={[styles.debtCard, shadows.small, isOverdue && styles.overdueCard]}
        onPress={() => navigation.navigate('DebtDetail', { debtId: debt.id })}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={isOwed ? colors.gradientDanger : colors.gradientSuccess}
          style={styles.cardIndicator}
        />

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.personInfo}>
              <Avatar name={person.name} type={person.type} size="small" />
              <View style={styles.personDetails}>
                <Text style={styles.personName}>{person.name}</Text>
                <Text style={styles.debtDescription} numberOfLines={1}>
                  {debt.description}
                </Text>
              </View>
            </View>

            <View style={styles.amountContainer}>
              <Text style={[styles.amount, { color: isOwed ? colors.danger : colors.success }]}>
                {formatCurrency(debt.currentBalance)}
              </Text>
              <Text style={[styles.typeLabel, { color: isOwed ? colors.danger : colors.success }]}>
                {isOwed ? 'Debo' : 'Me debe'}
              </Text>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <View style={styles.dateContainer}>
              <Ionicons
                name={isOverdue ? 'alert-circle' : 'calendar'}
                size={16}
                color={isOverdue ? colors.danger : colors.warning}
              />
              <Text style={[styles.dueDate, isOverdue && styles.overdueDateText]}>
                {formatDate(debt.dueDate!)}
              </Text>
            </View>

            <View style={[
              styles.daysRemaining,
              isOverdue ? styles.daysOverdue : daysRemaining <= 3 ? styles.daysUrgent : styles.daysNormal
            ]}>
              <Text style={styles.daysText}>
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
        <Text style={styles.title}>Vencimientos</Text>
        <Text style={styles.subtitle}>Proximos 30 dias</Text>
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
                    styles.countBadge,
                    (item as any).title === 'Vencidas' && styles.countBadgeOverdue
                  ]}>
                    <Text style={styles.countText}>{(item as any).count}</Text>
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
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  countBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginLeft: spacing.sm,
  },
  countBadgeOverdue: {
    backgroundColor: colors.danger,
  },
  countText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.white,
  },
  debtCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  overdueCard: {
    borderWidth: 1,
    borderColor: colors.danger + '30',
  },
  cardIndicator: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  personInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  personDetails: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  personName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  debtDescription: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  typeLabel: {
    fontSize: fontSize.xs,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dueDate: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  overdueDateText: {
    color: colors.danger,
  },
  daysRemaining: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  daysNormal: {
    backgroundColor: colors.primary + '15',
  },
  daysUrgent: {
    backgroundColor: colors.warning + '20',
  },
  daysOverdue: {
    backgroundColor: colors.danger + '15',
  },
  daysText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
