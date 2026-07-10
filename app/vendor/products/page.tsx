'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { Product } from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { formatPrice } from '@/lib/utils';

export default function VendorProductsPage() {
  const { user } = useAuthStore();
  const [productList, setProductList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<Product>>({});
  const [, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/vendor/products?vendorId=${user.id}`)
      .then(r => r.json())
      .then(data => setProductList(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', price: 0, category: 'Electronics', images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'], inStock: true, quantity: 1, tags: [] });
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm(product);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (editing) {
        const res = await fetch(`/api/vendor/products/${editing.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const updated = await res.json();
        setProductList(prev => prev.map(p => p.id === editing.id ? updated : p));
      } else {
        const res = await fetch('/api/vendor/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, vendorId: user.id, vendorName: user.name }) });
        const created = await res.json();
        setProductList(prev => [created, ...prev]);
      }
    } catch (err) { console.error(err); }
    setSaving(false);
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      await fetch(`/api/vendor/products/${id}`, { method: 'DELETE' });
      setProductList(prev => prev.filter(p => p.id !== id));
    } catch (err) { console.error(err); }
  };

  if (user?.role !== 'vendor') return null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Products</h1>
          <p className="text-gray-500 mt-1">{productList.length} products</p>
        </div>
        <Button onClick={openCreate} icon={<PlusIcon className="w-4 h-4" />}>Add Product</Button>
      </div>

      {loading ? (
        <div className="grid gap-4">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : productList.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No products yet. Click "Add Product" to get started.</div>
      ) : (
      <div className="grid gap-4">
        {productList.map((product, i) => (
          <motion.div key={product.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 flex-shrink-0">
              <Image src={product.images[0]} alt="" width={64} height={64} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{product.name}</h3>
              <p className="text-sm text-gray-500">{product.category} - {formatPrice(product.price)}</p>
              <p className="text-xs text-gray-400">Stock: {product.quantity} units</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={product.inStock ? 'success' : 'danger'}>{product.inStock ? 'Active' : 'Inactive'}</Badge>
              <button onClick={() => openEdit(product)} className="p-2 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all">
                <PencilIcon className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(product.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'} size="lg">
        <div className="space-y-4">
          <Input label="Product Name" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all duration-200" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price" type="number" value={form.price || 0} onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select value={form.category || ''} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all duration-200">
                <option>Electronics</option><option>Fashion</option><option>Home & Living</option><option>Beauty</option><option>Sports</option><option>Books</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Quantity" type="number" value={form.quantity || 1} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} />
            <div className="col-span-2">
              <ImageUploader images={form.images || []} onChange={imgs => setForm({ ...form, images: imgs })} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={form.inStock ?? true} onChange={e => setForm({ ...form, inStock: e.target.checked })} className="rounded accent-emerald-600" />
            <label className="text-sm text-gray-700 dark:text-gray-300">Active (In Stock)</label>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">{editing ? 'Update' : 'Add'} Product</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
