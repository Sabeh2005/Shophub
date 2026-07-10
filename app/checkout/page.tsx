'use client';
import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { CreditCardIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useCartStore, useOrderStore, useAuthStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { addOrder } = useOrderStore();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', street: '', city: '', state: '', zip: '', country: 'US' });
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (items.length === 0 && !placed) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Nothing to Checkout</h2>
          <p className="text-gray-500 mb-6">Your cart is empty</p>
          <Link href="/products" className="text-violet-600 font-medium">Go Shopping</Link>
        </div>
      </div>
    );
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name) errs.name = 'Required';
    if (!form.email) errs.email = 'Required';
    if (!form.street) errs.street = 'Required';
    if (!form.city) errs.city = 'Required';
    if (!form.state) errs.state = 'Required';
    if (!form.zip) errs.zip = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setPlacing(true);
    const order = {
      userId: user?.id || 'guest',
      userName: form.name,
      userEmail: form.email,
      items: items.map(i => ({ ...i })),
      total: total(),
      shippingAddress: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country },
      paymentMethod: paymentMethod === 'credit-card' ? 'Credit Card' : 'PayPal',
    };
    try {
      const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
      const data = await res.json();
      addOrder(data);
      clearCart();
      setPlaced(true);
    } catch (err) {
      console.error('Order failed', err);
    }
    setPlacing(false);
  };

  if (placed) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
            <svg className="w-10 h-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">Order Placed! 🎉</h2>
          <p className="text-gray-500 mb-8">Your order has been placed successfully. You will receive a confirmation email shortly.</p>
          <div className="flex gap-4 justify-center">
            <Link href="/" className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">Continue Shopping</Link>
            <Link href="/" className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg">View Orders</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipping Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} error={errors.name} />
              <Input label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} error={errors.email} />
              <div className="sm:col-span-2">
                <Input label="Street Address" value={form.street} onChange={e => setForm({ ...form, street: e.target.value })} error={errors.street} />
              </div>
              <Input label="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} error={errors.city} />
              <Input label="State" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} error={errors.state} />
              <Input label="ZIP Code" value={form.zip} onChange={e => setForm({ ...form, zip: e.target.value })} error={errors.zip} />
              <Input label="Country" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Payment Method</h2>
            <div className="space-y-3">
              {[
                { value: 'credit-card', label: 'Credit Card', icon: CreditCardIcon },
                { value: 'paypal', label: 'PayPal', icon: LockClosedIcon },
              ].map(m => (
                <label key={m.value} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === m.value ? 'border-violet-600 bg-violet-50 dark:bg-violet-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}>
                  <input type="radio" name="payment" value={m.value} checked={paymentMethod === m.value} onChange={e => setPaymentMethod(e.target.value)} className="text-violet-600 accent-violet-600" />
                  <m.icon className="w-5 h-5 text-gray-500" />
                  <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{m.label}</span>
                </label>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
          <div className="sticky top-24 p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item.productId} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900 flex-shrink-0">
                    <Image src={item.image} alt="" width={48} height={48} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>{formatPrice(total())}</span></div>
              <div className="flex justify-between text-sm text-gray-500"><span>Shipping</span><span className="text-emerald-600">Free</span></div>
              <div className="border-t border-gray-100 dark:border-gray-700 pt-2 flex justify-between text-lg font-bold text-gray-900 dark:text-gray-100">
                <span>Total</span><span>{formatPrice(total())}</span>
              </div>
            </div>
            <Button onClick={handlePlaceOrder} loading={placing} className="w-full mt-6" size="lg">
              <LockClosedIcon className="w-4 h-4" /> Place Order
            </Button>
            <p className="text-xs text-gray-400 text-center mt-3">Your payment is secure and encrypted</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
