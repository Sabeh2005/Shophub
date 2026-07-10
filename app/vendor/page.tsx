'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CubeIcon, ShoppingCartIcon, CurrencyDollarIcon, StarIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import { useAuthStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import type { Product, AdminOrderRow } from '@/lib/types';

export default function VendorDashboard() {
  const { user } = useAuthStore();
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [myOrders, setMyOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch(`/api/vendor/products?vendorId=${user.id}`).then(r => r.json()).then(d => setMyProducts(d || [])).catch(() => {}),
      fetch('/api/admin/orders').then(r => r.json()).then(d => setMyOrders((d || []).filter((o: AdminOrderRow) => o.items?.some((i) => i.vendorId === user.id)))).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  const revenue = myOrders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.total, 0);
  const avgRating = myProducts.length > 0 ? (myProducts.reduce((s, p) => s + p.rating, 0) / myProducts.length).toFixed(1) : '0.0';

  const stats = [
    { label: 'My Products', value: myProducts.length, icon: CubeIcon, color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Orders Received', value: myOrders.length, icon: ShoppingCartIcon, color: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Revenue', value: `$${revenue.toLocaleString()}`, icon: CurrencyDollarIcon, color: 'from-violet-500 to-indigo-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
    { label: 'Avg Rating', value: avgRating, icon: StarIcon, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Vendor Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage your store and products</p>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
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

          <div className="grid lg:grid-cols-2 gap-6 mt-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">My Products</h2>
              <div className="space-y-3">
                {myProducts.slice(0, 5).map((product, i) => (
                  <motion.div key={product.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900 flex-shrink-0">
                      <Image src={product.images[0]} alt="" width={48} height={48} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">{formatPrice(product.price)} - {product.quantity} in stock</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${product.inStock ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                      {product.inStock ? 'Active' : 'Inactive'}
                    </span>
                  </motion.div>
                ))}
                {myProducts.length === 0 && <p className="text-sm text-gray-500 text-center py-6">No products yet</p>}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Orders</h2>
              <div className="space-y-3">
                {myOrders.slice(0, 5).map((order: AdminOrderRow, i: number) => (
                  <motion.div key={order.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">#{order.id.slice(0, 8)}</span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">{order.status}</span>
                    </div>
                    <p className="text-xs text-gray-500">{order.userName} - ${order.total.toFixed(2)}</p>
                  </motion.div>
                ))}
                {myOrders.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-6">No orders received yet</p>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
