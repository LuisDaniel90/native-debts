import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme';
import { formatCurrency } from '../utils/format';

export const StatsScreen: React.FC = () => {
  const { debts, people, getTotalOwed, getTotalLent } = useApp();

  const totalOwed = getTotalOwed();
  const totalLent = getTotalLent();
  const balance = totalLent - totalOwed;

  const activeDebts = debts.filter(d => d.currentBalance > 0);
  const paidDebts = debts.filter(d => d.currentBalance === 0);
  const debtsWithDueDate = activeDebts.filter(d => d.dueDate);
  const overdueDebts = debtsWithDueDate.filter(d => new Date(d.dueDate!) < new Date());

  const totalOriginal = debts.reduce((sum, d) => sum + d.originalAmount, 0);
  const totalPaid = debts.reduce((sum, d) => sum + (d.originalAmount - d.currentBalance), 0);

  const owedDebts = activeDebts.filter(d => d.type === 'owe');
  const lentDebts = activeDebts.filter(d => d.type === 'lent');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Estadisticas</Text>
        <Text style={styles.subtitle}>Resumen de tus finanzas</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <LinearGradient
          colors={balance >= 0 ? colors.gradientSuccess : colors.gradientDanger}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.balanceCard, shadows.large]}
        >
          <Text style={styles.balanceLabel}>Balance Total</Text>
          <Text style={styles.balanceValue}>
            {balance >= 0 ? '+' : ''}{formatCurrency(balance)}
          </Text>
          <Text style={styles.balanceDescription}>
            {balance >= 0
              ? 'Tienes saldo a favor'
              : 'Debes mas de lo que te deben'
            }
          </Text>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.quickStatsRow}>
          <View style={[styles.quickStatCard, shadows.small]}>
            <LinearGradient
              colors={colors.gradientDanger}
              style={styles.quickStatIcon}
            >
              <Ionicons name="arrow-up" size={20} color={colors.white} />
            </LinearGradient>
            <Text style={styles.quickStatLabel}>Total que debo</Text>
            <Text style={[styles.quickStatValue, { color: colors.danger }]}>
              {formatCurrency(totalOwed)}
            </Text>
          </View>

          <View style={[styles.quickStatCard, shadows.small]}>
            <LinearGradient
              colors={colors.gradientSuccess}
              style={styles.quickStatIcon}
            >
              <Ionicons name="arrow-down" size={20} color={colors.white} />
            </LinearGradient>
            <Text style={styles.quickStatLabel}>Total que me deben</Text>
            <Text style={[styles.quickStatValue, { color: colors.success }]}>
              {formatCurrency(totalLent)}
            </Text>
          </View>
        </View>

        {/* Metrics Grid */}
        <Text style={styles.sectionTitle}>Metricas</Text>
        <View style={styles.metricsGrid}>
          <View style={[styles.metricCard, shadows.small]}>
            <Ionicons name="people" size={24} color={colors.primary} />
            <Text style={styles.metricValue}>{people.length}</Text>
            <Text style={styles.metricLabel}>Personas</Text>
          </View>

          <View style={[styles.metricCard, shadows.small]}>
            <Ionicons name="document-text" size={24} color={colors.info} />
            <Text style={styles.metricValue}>{activeDebts.length}</Text>
            <Text style={styles.metricLabel}>Deudas activas</Text>
          </View>

          <View style={[styles.metricCard, shadows.small]}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={styles.metricValue}>{paidDebts.length}</Text>
            <Text style={styles.metricLabel}>Pagadas</Text>
          </View>

          <View style={[styles.metricCard, shadows.small]}>
            <Ionicons name="alert-circle" size={24} color={colors.danger} />
            <Text style={styles.metricValue}>{overdueDebts.length}</Text>
            <Text style={styles.metricLabel}>Vencidas</Text>
          </View>
        </View>

        {/* Progress Section */}
        <Text style={styles.sectionTitle}>Progreso de pagos</Text>
        <View style={[styles.progressCard, shadows.small]}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Total movido</Text>
            <Text style={styles.progressAmount}>{formatCurrency(totalOriginal)}</Text>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={colors.gradientSuccess}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.progressFill,
                  { width: `${totalOriginal > 0 ? (totalPaid / totalOriginal) * 100 : 0}%` }
                ]}
              />
            </View>
          </View>

          <View style={styles.progressStats}>
            <View style={styles.progressStatItem}>
              <View style={[styles.progressDot, { backgroundColor: colors.success }]} />
              <Text style={styles.progressStatLabel}>Pagado</Text>
              <Text style={styles.progressStatValue}>{formatCurrency(totalPaid)}</Text>
            </View>
            <View style={styles.progressStatItem}>
              <View style={[styles.progressDot, { backgroundColor: colors.border }]} />
              <Text style={styles.progressStatLabel}>Pendiente</Text>
              <Text style={styles.progressStatValue}>{formatCurrency(totalOriginal - totalPaid)}</Text>
            </View>
          </View>
        </View>

        {/* Distribution */}
        <Text style={styles.sectionTitle}>Distribucion</Text>
        <View style={[styles.distributionCard, shadows.small]}>
          <View style={styles.distributionItem}>
            <View style={styles.distributionHeader}>
              <View style={[styles.distributionDot, { backgroundColor: colors.danger }]} />
              <Text style={styles.distributionLabel}>Deudas que debo</Text>
            </View>
            <View style={styles.distributionValue}>
              <Text style={styles.distributionCount}>{owedDebts.length}</Text>
              <Text style={styles.distributionAmount}>{formatCurrency(totalOwed)}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.distributionItem}>
            <View style={styles.distributionHeader}>
              <View style={[styles.distributionDot, { backgroundColor: colors.success }]} />
              <Text style={styles.distributionLabel}>Deudas que me deben</Text>
            </View>
            <View style={styles.distributionValue}>
              <Text style={styles.distributionCount}>{lentDebts.length}</Text>
              <Text style={styles.distributionAmount}>{formatCurrency(totalLent)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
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
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  balanceCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  balanceLabel: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  balanceValue: {
    fontSize: fontSize.xxxl,
    fontWeight: '700',
    color: colors.white,
    marginVertical: spacing.sm,
  },
  balanceDescription: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  quickStatsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  quickStatCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
  },
  quickStatIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  quickStatLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  quickStatValue: {
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  metricCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: spacing.sm,
  },
  metricLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  progressAmount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  progressBarContainer: {
    marginBottom: spacing.md,
  },
  progressBar: {
    height: 12,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  progressStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  progressStatLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  progressStatValue: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  distributionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  distributionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distributionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  distributionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  distributionLabel: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  distributionValue: {
    alignItems: 'flex-end',
  },
  distributionCount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  distributionAmount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  bottomSpacing: {
    height: spacing.xxl,
  },
});
