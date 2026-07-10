'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CubeIcon, ShoppingCartIcon, UsersIcon, BuildingStorefrontIcon, CurrencyDollarIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';
import type { AdminOrderRow } from '@/lib/types';

const statusColors: Record<string, string> = { pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300', confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300', processing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300', shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300', delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300', cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' };

export default function AdminDashboard() {
const [productCount, setProductCount] = useState(0);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [allOrders, setAllOrders] = useState<AdminOrderRow[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [vendorCount, setVendorCount] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/products').then(r => r.json()).then(d => setProductCount((d || []).length)).catch(() => {}),
      fetch('/api/admin/orders').then(r => r.json()).then(d => { setAllOrders(d || []); setOrders((d || []).slice(0, 5)); setRevenue((d || []).reduce((s: number, o: AdminOrderRow) => s + o.total, 0)); }).catch(() => {}),
      fetch('/api/admin/users').then(r => r.json()).then(d => { setUserCount((d || []).length); setVendorCount((d || []).filter((u: { role: string }) => u.role === 'vendor').length); }).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Total Products', value: productCount, icon: CubeIcon, color: 'from-violet-500 to-indigo-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
    { label: 'Total Orders', value: allOrders.length, icon: ShoppingCartIcon, color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Total Users', value: userCount, icon: UsersIcon, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Total Vendors', value: vendorCount, icon: BuildingStorefrontIcon, color: 'from-rose-500 to-pink-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    { label: 'Total Revenue', value: `$${revenue.toLocaleString()}`, icon: CurrencyDollarIcon, color: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Avg. Order Value', value: `$${(revenue / (allOrders.length || 1)).toFixed(2)}`, icon: ArrowTrendingUpIcon, color: 'from-purple-500 to-fuchsia-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  ];

  if (loading) return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your store</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Orders</h2>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left p-4 font-medium text-gray-500">Order</th>
                  <th className="text-left p-4 font-medium text-gray-500">Customer</th>
                  <th className="text-left p-4 font-medium text-gray-500">Items</th>
                  <th className="text-left p-4 font-medium text-gray-500">Total</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order: AdminOrderRow) => (
                  <tr key={order.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="p-4 font-medium text-gray-900 dark:text-gray-100">#{order.id.slice(0, 8)}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{order.userName}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{order.items?.length || 0}</td>
                    <td className="p-4 font-medium text-gray-900 dark:text-gray-100">${(order.total || 0).toFixed(2)}</td>
                    <td className="p-4"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || ''}`}>{order.status}</span></td>
                    <td className="p-4 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
