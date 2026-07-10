'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { StarIcon, ShoppingBagIcon, HeartIcon, TruckIcon, ShieldCheckIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/lib/store';
import { ProductGrid } from '@/components/product/ProductGrid';
import Link from 'next/link';

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore(s => s.addItem);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    fetch(`/api/products/${params.id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setProduct(null); setLoading(false); return; }
        setProduct(data);
        setSelectedImage(0);
        fetch(`/api/products?category=${data.category}`)
          .then(r => r.json())
          .then(all => setRelated((all || []).filter((p: Product) => p.id !== data.id).slice(0, 4)))
          .catch(() => {});
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="space-y-4 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
          <div className="space-y-4"><div className="h-8 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /><div className="h-4 w-1/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /><div className="h-12 w-1/3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /><div className="h-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></div>
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center"><p className="text-gray-500 text-lg">Product not found</p><Link href="/products" className="text-violet-600 mt-4 inline-block">Back to products</Link></div>
    </div>
  );

  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;

  const handleAdd = () => {
    addItem({ productId: product.id, name: product.name, price: product.price, image: product.images[0], quantity, vendorId: product.vendorId, vendorName: product.vendorName });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/products" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-violet-600 mb-6 transition-colors">
        <ArrowLeftIcon className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid lg:grid-cols-2 gap-12">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-900 mb-4">
            <Image src={product.images[selectedImage]} alt={product.name} width={600} height={600} className="w-full h-full object-cover" />
            {discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1.5 bg-gradient-to-r from-red-500 to-rose-500 text-white text-sm font-bold rounded-lg">-{discount}%</span>
            )}
            <button onClick={() => setWishlisted(!wishlisted)} className="absolute top-4 right-4 p-2.5 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl hover:bg-white transition-all shadow-lg">
              {wishlisted ? <HeartIconSolid className="w-5 h-5 text-red-500" /> : <HeartIcon className="w-5 h-5 text-gray-600" />}
            </button>
          </div>
          <div className="flex gap-3">
            {product.images.map((img, i) => (
              <button key={i} onClick={() => setSelectedImage(i)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-violet-600' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <Image src={img} alt="" width={80} height={80} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
          <span className="text-sm font-medium text-violet-600 dark:text-violet-400 uppercase tracking-wider">{product.category}</span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{product.name}</h1>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map(i => (
                <StarIcon key={i} className={`w-4 h-4 ${i <= Math.floor(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
              ))}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{product.rating}</span>
            <span className="text-sm text-gray-400">({product.reviewCount} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mt-6">
            <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{formatPrice(product.price)}</span>
            {product.comparePrice && <span className="text-xl text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>}
            {discount > 0 && <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm font-bold rounded-lg">Save {formatPrice(product.comparePrice! - product.price)}</span>}
          </div>

          <p className="mt-6 text-gray-600 dark:text-gray-400 leading-relaxed">{product.description}</p>

          {product.specifications && (
            <div className="mt-6 space-y-2">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Specifications</h3>
              <div className="grid grid-cols-2 gap-2">
                {product.specifications.map((spec, i) => (
                  <div key={i} className="flex justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                    <span className="text-gray-500">{spec.label}</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mt-8">
            <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800 rounded-xl p-1">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-400">-</button>
              <span className="w-10 text-center font-semibold text-gray-900 dark:text-gray-100">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-400">+</button>
            </div>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAdd} className="flex-1 inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/30">
              {added ? (
                <><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Added!</>
              ) : (
                <><ShoppingBagIcon className="w-5 h-5" /> Add to Cart</>
              )}
            </motion.button>
          </div>

          <div className="flex items-center gap-6 mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <TruckIcon className="w-4 h-4 text-violet-600" /> Free Shipping
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <ShieldCheckIcon className="w-4 h-4 text-violet-600" /> 2 Year Warranty
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-500">Sold by <span className="font-medium text-gray-900 dark:text-gray-100">{product.vendorName}</span></p>
        </motion.div>
      </div>

      {product.reviewCount > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Customer Reviews</h2>
          <p className="text-gray-500">{product.reviewCount} reviews</p>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Related Products</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
