"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { TrendingUp, AlertTriangle, Truck } from 'lucide-react';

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

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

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

  if (loading) return <div className="p-6">Loading dashboard...</div>;
  if (!stats) return <div className="p-6 text-red-500">Failed to load dashboard data.</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Owner Dashboard</h2>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">Today&apos;s Sales (Paid)</h3>
            <p className="text-3xl font-bold text-gray-900">ZMW {stats.todaysSalesAmount.toFixed(2)}</p>
          </div>
          <div className="p-3 bg-green-100 text-green-600 rounded-full">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">Pending Dispatches</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.pendingDispatchesCount}</p>
          </div>
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Truck size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">Low Stock Alerts</h3>
            <p className="text-3xl font-bold text-red-600">{stats.lowStockCount}</p>
          </div>
          <div className="p-3 bg-red-100 text-red-600 rounded-full">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold mb-4">Recent Sales Activity</h3>
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Invoice</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Date</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Amount</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {stats.recentSales.map(sale => (
              <tr key={sale.id}>
                <td className="py-3 text-sm font-medium">{sale.invoiceNumber}</td>
                <td className="py-3 text-sm text-gray-500">{new Date(sale.createdAt).toLocaleDateString()}</td>
                <td className="py-3 text-sm">ZMW {sale.totalAmount.toFixed(2)}</td>
                <td className="py-3 text-sm">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full
                    ${sale.status === 'PAID' ? 'bg-green-100 text-green-800' :
                      sale.status === 'DISPATCHED' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                    {sale.status}
                  </span>
                </td>
              </tr>
            ))}
            {stats.recentSales.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-center text-gray-500 text-sm">No recent activity found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}