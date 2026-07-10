'use client';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingBagIcon, HeartIcon, StarIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/lib/store';
import { useState } from 'react';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const addItem = useCartStore(s => s.addItem);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ productId: product.id, name: product.name, price: product.price, image: product.images[0], quantity: 1, vendorId: product.vendorId, vendorName: product.vendorName });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/products/${product.id}`} className="group block">
        <div className="relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1">
          <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-900">
            <Image src={product.images[0]} alt={product.name} width={400} height={400} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            {product.comparePrice && (
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-gradient-to-r from-red-500 to-rose-500 text-white text-xs font-bold rounded-lg">
                {Math.round((1 - product.price / product.comparePrice) * 100)}% OFF
              </span>
            )}
            <button onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }} className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl hover:bg-white dark:hover:bg-gray-800 transition-all shadow-lg">
              {wishlisted ? <HeartIconSolid className="w-4 h-4 text-red-500" /> : <HeartIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
            </button>
            {added && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-white dark:bg-gray-800 rounded-full p-3">
                  <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </motion.div>
              </motion.div>
            )}
          </div>
          <div className="p-4 space-y-2">
            <p className="text-xs font-medium text-violet-600 dark:text-violet-400 uppercase tracking-wider">{product.category}</p>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm line-clamp-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center gap-1">
              <StarIcon className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{product.rating}</span>
              <span className="text-xs text-gray-400">({product.reviewCount})</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatPrice(product.price)}</span>
                {product.comparePrice && (
                  <span className="text-sm text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleAdd}
                className="p-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25"
              >
                <ShoppingBagIcon className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
