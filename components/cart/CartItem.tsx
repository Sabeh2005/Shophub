'use client';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { TrashIcon, MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { CartItem as CartItemType } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/lib/store';
import Link from 'next/link';

export function CartItemCard({ item }: { item: CartItemType }) {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <motion.div layout exit={{ opacity: 0, x: -100 }} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
      <Link href={`/products/${item.productId}`} className="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 flex-shrink-0">
        <Image src={item.image} alt={item.name} width={80} height={80} className="w-full h-full object-cover" />
      </Link>
      <div className="flex-1 min-w-0">
        <Link href={`/products/${item.productId}`} className="text-sm font-semibold text-gray-900 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors line-clamp-1">
          {item.name}
        </Link>
        <p className="text-sm font-bold text-violet-600 dark:text-violet-400 mt-1">{formatPrice(item.price)}</p>
      </div>
      <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-900 rounded-xl p-1">
        <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
          <MinusIcon className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
        </button>
        <span className="w-8 text-center text-sm font-semibold text-gray-900 dark:text-gray-100">{item.quantity}</span>
        <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
          <PlusIcon className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
      <div className="text-right min-w-[80px]">
        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatPrice(item.price * item.quantity)}</p>
      </div>
      <button onClick={() => removeItem(item.productId)} className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
        <TrashIcon className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
