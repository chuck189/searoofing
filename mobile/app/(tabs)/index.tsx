import { useState, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/lib/axios';

interface DashboardStats {
  todaysSalesAmount: number;
  pendingDispatchesCount: number;
  lowStockCount: number;
  recentSales: {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    createdAt: string;
    status: string;
  }[];
}

export default function DashboardScreen() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  if (loading && !stats) {
    return (
      <View style={styles.center}>
        <Text>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchStats} />}
    >
      <View style={styles.cardsRow}>
        <View style={styles.card}>
          <Ionicons name="cash-outline" size={24} color="#16a34a" />
          <Text style={styles.cardLabel}>Today's Sales</Text>
          <Text style={styles.cardValue}>ZMW {stats?.todaysSalesAmount.toFixed(2) || '0.00'}</Text>
        </View>
        <View style={styles.card}>
          <Ionicons name="car-outline" size={24} color="#2563eb" />
          <Text style={styles.cardLabel}>Dispatches</Text>
          <Text style={[styles.cardValue, { color: '#2563eb' }]}>{stats?.pendingDispatchesCount || 0}</Text>
        </View>
      </View>

      <View style={[styles.card, styles.fullCard]}>
        <View style={styles.cardHeaderRow}>
            <Ionicons name="warning-outline" size={24} color="#dc2626" />
            <Text style={styles.cardLabel}>Low Stock Alerts</Text>
        </View>
        <Text style={[styles.cardValue, { color: '#dc2626', marginTop: 5 }]}>{stats?.lowStockCount || 0} Items</Text>
      </View>

      <Text style={styles.sectionTitle}>Recent Activity</Text>
      <View style={styles.listCard}>
        {stats?.recentSales.map((sale) => (
          <View key={sale.id} style={styles.listItem}>
            <View>
              <Text style={styles.listTitle}>{sale.invoiceNumber}</Text>
              <Text style={styles.listSubtitle}>{new Date(sale.createdAt).toLocaleDateString()}</Text>
            </View>
            <View style={styles.listRight}>
              <Text style={styles.listTitle}>ZMW {sale.totalAmount.toFixed(2)}</Text>
              <Text style={[
                  styles.statusBadge,
                  sale.status === 'PAID' ? styles.statusPaid :
                  sale.status === 'DISPATCHED' ? styles.statusDispatched : styles.statusPending
                ]}>
                {sale.status}
              </Text>
            </View>
          </View>
        ))}
        {stats?.recentSales.length === 0 && (
          <Text style={styles.emptyText}>No recent activity.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 15,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  fullCard: {
    width: '100%',
    marginBottom: 20,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardLabel: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 5,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#374151',
  },
  listCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 30,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  listTitle: {
    fontWeight: 'bold',
    color: '#111827',
  },
  listSubtitle: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
  },
  listRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
    overflow: 'hidden',
  },
  statusPaid: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  statusDispatched: {
    backgroundColor: '#f3e8ff',
    color: '#6b21a8',
  },
  statusPending: {
    backgroundColor: '#fef9c3',
    color: '#854d0e',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: 10,
  }
});