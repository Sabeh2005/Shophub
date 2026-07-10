'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useAuthStore } from '@/lib/store';
import { Badge } from '@/components/ui/Badge';
import { formatPrice } from '@/lib/utils';
import type { AdminOrderRow, AdminOrderItem } from '@/lib/types';

const statusColors: Record<string, 'warning' | 'info' | 'default' | 'success' | 'danger'> = {
  pending: 'warning', confirmed: 'info', processing: 'info', shipped: 'default', delivered: 'success', cancelled: 'danger',
};

export default function VendorOrdersPage() {
  const { user } = useAuthStore();
  const [myOrders, setMyOrders] = useState<AdminOrderRow[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch('/api/admin/orders')
      .then(r => r.json())
      .then(data => setMyOrders((data || []).filter((o: AdminOrderRow) => o.items?.some((i) => i.vendorId === user.id))))
      .catch(() => {});
  }, [user]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      setMyOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (err) { console.error(err); }
  };

  if (user?.role !== 'vendor') return null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Orders</h1>
        <p className="text-gray-500 mt-1">{myOrders.length} orders for your products</p>
      </div>

      <div className="space-y-3">
        {myOrders.map((order, i) => (
          <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">#{order.id.slice(0, 8)}</span>
                <span className="text-xs text-gray-500 ml-3">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={statusColors[order.status]}>{order.status}</Badge>
                <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}
                  className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              {(order.items as AdminOrderItem[]).filter(item => item.vendorId === user?.id).map((item: AdminOrderItem) => (
                <div key={item.productId} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
                    <Image src={item.image} alt="" width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</p>
                    <p className="text-xs text-gray-500">{formatPrice(item.price)} x {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <p className="text-sm text-gray-500">Customer: <span className="font-medium text-gray-900 dark:text-gray-100">{order.userName}</span></p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Total: {formatPrice(order.total)}</p>
            </div>
          </motion.div>
        ))}
        {myOrders.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500">No orders yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
