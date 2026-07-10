'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ShoppingBagIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { Order } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
  processing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
  shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/orders?userId=${user.id}`)
      .then(r => r.json())
      .then(data => setOrders(Array.isArray(data) ? data : data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Orders</h1>
        <p className="text-gray-500 mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
      </motion.div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : orders.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-16 text-center">
          <ShoppingBagIcon className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">No orders yet</h2>
          <p className="mt-2 text-gray-500">Start shopping to see your orders here</p>
          <Link href="/products" className="inline-block mt-6 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25">
            Browse Products
          </Link>
        </motion.div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order, i) => (
            <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-sm text-gray-500">Order #{order.id}</span>
                  <span className="text-xs text-gray-400 ml-3">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <span className={`px-2.5 py-1 text-xs font-medium rounded-full capitalize ${statusColors[order.status] || ''}`}>{order.status}</span>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {order.items.map(item => (
                  <div key={item.productId} className="flex items-center gap-2 shrink-0">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900">
                      <Image src={item.image} alt="" width={48} height={48} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-sm">
                      <p className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-[120px]">{item.name}</p>
                      <p className="text-gray-500">x{item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatPrice(order.total)}</span>
                <Link href={`/orders/${order.id}`}
                  className="flex items-center gap-1 text-sm font-medium text-violet-600 dark:text-violet-400 hover:text-violet-700 transition-colors">
                  View Details <ChevronRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
