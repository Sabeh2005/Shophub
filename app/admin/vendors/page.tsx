'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { BuildingStorefrontIcon } from '@heroicons/react/24/outline';
import type { Product } from '@/lib/types';

interface VendorRow { id: string; name: string; email: string; role: string; createdAt: string; }

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/users').then(r => r.json()).then(d => setVendors((d || []).filter((u: VendorRow) => u.role === 'vendor'))).catch(() => {}),
      fetch('/api/admin/products').then(r => r.json()).then(d => setProducts(d || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Vendors</h1>
        <p className="text-gray-500 mt-1">{vendors.length} vendors</p>
      </div>

      {loading ? (
        <div className="grid gap-4">
          {[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : vendors.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No vendors found</div>
      ) : (
      <div className="grid gap-4">
        {vendors.map((vendor, i) => {
          const vendorProducts = products.filter(p => p.vendorId === vendor.id);
          return (
            <motion.div key={vendor.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                    <BuildingStorefrontIcon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{vendor.name}</h3>
                    <p className="text-sm text-gray-500">{vendor.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{vendorProducts.length}</p>
                    <p className="text-xs text-gray-500">Products</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      ${vendorProducts.reduce((s, p) => s + p.price * p.quantity, 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">Inventory Value</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                {vendorProducts.slice(0, 4).map(p => (
                  <div key={p.id} className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900">
                    <Image src={p.images[0]} alt="" width={48} height={48} className="w-full h-full object-cover" />
                  </div>
                ))}
                {vendorProducts.length > 4 && (
                  <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm font-medium text-gray-500">
                    +{vendorProducts.length - 4}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
      )}
    </div>
  );
}
