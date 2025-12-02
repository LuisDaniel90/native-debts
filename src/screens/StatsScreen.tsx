import React from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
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

  const progressPercent = totalOriginal > 0 ? (totalPaid / totalOriginal) * 100 : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Estadisticas</Text>
        <Text style={styles.headerSubtitle}>Resumen de tus finanzas</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <View style={[styles.balanceCard, { backgroundColor: balance >= 0 ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.balanceLabel}>Balance Total</Text>
          <Text style={styles.balanceAmount}>
            {balance >= 0 ? '+' : ''}{formatCurrency(balance)}
          </Text>
          <Text style={styles.balanceDescription}>
            {balance >= 0
              ? 'Tienes saldo a favor'
              : 'Debes mas de lo que te deben'
            }
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStatsRow}>
          <View style={styles.quickStatCard}>
            <View style={styles.quickStatIconRed}>
              <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.quickStatLabel}>Total que debo</Text>
            <Text style={styles.quickStatAmountRed}>
              {formatCurrency(totalOwed)}
            </Text>
          </View>

          <View style={styles.quickStatCard}>
            <View style={styles.quickStatIconGreen}>
              <Ionicons name="arrow-down" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.quickStatLabel}>Total que me deben</Text>
            <Text style={styles.quickStatAmountGreen}>
              {formatCurrency(totalLent)}
            </Text>
          </View>
        </View>

        {/* Metrics Grid */}
        <Text style={styles.sectionTitle}>Metricas</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Ionicons name="people" size={24} color="#6366F1" />
            <Text style={styles.metricValue}>{people.length}</Text>
            <Text style={styles.metricLabel}>Personas</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="document-text" size={24} color="#3B82F6" />
            <Text style={styles.metricValue}>{activeDebts.length}</Text>
            <Text style={styles.metricLabel}>Deudas activas</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.metricValue}>{paidDebts.length}</Text>
            <Text style={styles.metricLabel}>Pagadas</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="alert-circle" size={24} color="#EF4444" />
            <Text style={styles.metricValue}>{overdueDebts.length}</Text>
            <Text style={styles.metricLabel}>Vencidas</Text>
          </View>
        </View>

        {/* Progress Section */}
        <Text style={styles.sectionTitle}>Progreso de pagos</Text>
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Total movido</Text>
            <Text style={styles.progressAmount}>{formatCurrency(totalOriginal)}</Text>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>

          <View style={styles.progressLegend}>
            <View style={styles.progressLegendItem}>
              <View style={styles.progressLegendDotGreen} />
              <Text style={styles.progressLegendLabel}>Pagado</Text>
              <Text style={styles.progressLegendValue}>{formatCurrency(totalPaid)}</Text>
            </View>
            <View style={styles.progressLegendItem}>
              <View style={styles.progressLegendDotGray} />
              <Text style={styles.progressLegendLabel}>Pendiente</Text>
              <Text style={styles.progressLegendValue}>{formatCurrency(totalOriginal - totalPaid)}</Text>
            </View>
          </View>
        </View>

        {/* Distribution */}
        <Text style={styles.sectionTitle}>Distribucion</Text>
        <View style={styles.distributionCard}>
          <View style={styles.distributionRow}>
            <View style={styles.distributionLeft}>
              <View style={styles.distributionDotRed} />
              <Text style={styles.distributionLabel}>Deudas que debo</Text>
            </View>
            <View style={styles.distributionRight}>
              <Text style={styles.distributionCount}>{owedDebts.length}</Text>
              <Text style={styles.distributionAmount}>{formatCurrency(totalOwed)}</Text>
            </View>
          </View>

          <View style={styles.distributionDivider} />

          <View style={styles.distributionRow}>
            <View style={styles.distributionLeft}>
              <View style={styles.distributionDotGreen} />
              <Text style={styles.distributionLabel}>Deudas que me deben</Text>
            </View>
            <View style={styles.distributionRight}>
              <Text style={styles.distributionCount}>{lentDebts.length}</Text>
              <Text style={styles.distributionAmount}>{formatCurrency(totalLent)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  balanceCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginVertical: 8,
  },
  balanceDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  quickStatsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  quickStatIconRed: {
    width: 44,
    height: 44,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickStatIconGreen: {
    width: 44,
    height: 44,
    backgroundColor: '#10B981',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
    textAlign: 'center',
  },
  quickStatAmountRed: {
    fontSize: 18,
    fontWeight: '700',
    color: '#EF4444',
  },
  quickStatAmountGreen: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  metricCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginVertical: 8,
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  progressAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  progressBarContainer: {
    marginBottom: 12,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  progressLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  progressLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  progressLegendDotGreen: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  progressLegendDotGray: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  progressLegendLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressLegendValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  distributionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  distributionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distributionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  distributionDotRed: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#EF4444',
  },
  distributionDotGreen: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  distributionLabel: {
    fontSize: 16,
    color: '#111827',
  },
  distributionRight: {
    alignItems: 'flex-end',
  },
  distributionCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  distributionAmount: {
    fontSize: 14,
    color: '#6B7280',
  },
  distributionDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
});
