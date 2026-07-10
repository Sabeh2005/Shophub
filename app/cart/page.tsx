'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ShoppingBagIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useCartStore } from '@/lib/store';
import { CartItemCard } from '@/components/cart/CartItem';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items, clearCart, total, count } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <ShoppingBagIcon className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Your Cart is Empty</h2>
          <p className="text-gray-500 mb-6">Looks like you haven&apos;t added anything yet</p>
          <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg">
            Start Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Shopping Cart</h1>
          <p className="text-gray-500 mt-1">{count()} items in your cart</p>
        </div>
        <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">Clear All</button>
      </div>

      <div className="space-y-4">
        {items.map(item => (
          <CartItemCard key={item.productId} item={item} />
        ))}
      </div>

      <motion.div layout className="mt-8 p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>{formatPrice(total())}</span></div>
          <div className="flex justify-between text-sm text-gray-500"><span>Shipping</span><span className="text-emerald-600 font-medium">Free</span></div>
          <div className="border-t border-gray-100 dark:border-gray-700 pt-2 flex justify-between text-lg font-bold text-gray-900 dark:text-gray-100">
            <span>Total</span><span>{formatPrice(total())}</span>
          </div>
        </div>
        <div className="flex gap-4">
          <Link href="/products" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all text-sm">
            <ArrowLeftIcon className="w-4 h-4" /> Continue Shopping
          </Link>
          <Link href="/checkout" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25 text-sm">
            Proceed to Checkout
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
