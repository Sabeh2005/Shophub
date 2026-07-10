'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';

export default function VendorSettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });

  const handleSave = () => {
    if (user) {
      updateUser({ ...user, name: form.name, email: form.email });
      alert('Settings saved!');
    }
  };

  if (!user || user.role !== 'vendor') return null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your profile settings</p>

        <div className="mt-8 space-y-6">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Profile Information</h2>
            <div className="space-y-4">
              <Input label="Store Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Input label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              <Button onClick={handleSave}>Save Changes</Button>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Store Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Store Description</label>
                <textarea rows={3} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm" placeholder="Describe your store..." />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" className="rounded accent-emerald-600" defaultChecked />
                <label className="text-sm text-gray-700 dark:text-gray-300">Accept new orders</label>
              </div>
              <Button variant="outline" className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700">Save Store Settings</Button>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Account</h2>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <div className="flex items-center gap-3">
                <Cog6ToothIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Account Type</p>
                  <p className="text-xs text-gray-500">Vendor Account</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-full">Active</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
