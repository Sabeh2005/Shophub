'use client';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FunnelIcon } from '@heroicons/react/24/outline';
import { categories } from '@/lib/data';
import { Product } from '@/lib/types';
import { ProductGrid } from '@/components/product/ProductGrid';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Suspense } from 'react';

function ProductsPageContent() {
  const urlSearchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState(() => ({
    category: urlSearchParams?.get('category') || '',
    search: urlSearchParams?.get('search') || '',
  }));

  const syncFiltersToUrl = useCallback((newFilters: typeof filters) => {
    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.search) params.set('search', newFilters.search);
    router.replace(`${pathname}${params.toString() ? '?' + params.toString() : ''}`, { scroll: false });
  }, [router, pathname]);

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => setAllProducts(data || []))
      .catch(() => {});
  }, []);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = [...allProducts];
    if (filters.category) result = result.filter(p => p.category === filters.category);
    if (filters.search) result = result.filter(p => p.name.toLowerCase().includes(filters.search.toLowerCase()));
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
    else result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return result;
  }, [allProducts, filters, priceRange, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {filters.category || 'All Products'}
        </h1>
        <p className="text-gray-500 mt-2">{filtered.length} products found</p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8">
        <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={`lg:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="sticky top-24 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-3">Categories</h3>
              <div className="space-y-1">
                <button onClick={() => { const next = { ...filters, category: '' }; setFilters(next); syncFiltersToUrl(next); }} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${!filters.category ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                  All Categories
                </button>
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => { const next = { ...filters, category: cat.name }; setFilters(next); syncFiltersToUrl(next); }} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${filters.category === cat.name ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-3">Price Range</h3>
              <div className="space-y-3 px-1">
                <div className="flex items-center gap-2">
                  <input type="range" min={0} max={1000} step={10} value={priceRange[0]} onChange={e => setPriceRange([Number(e.target.value), Math.max(Number(e.target.value), priceRange[1])])} className="w-full accent-violet-600" />
                  <input type="range" min={0} max={1000} step={10} value={priceRange[1]} onChange={e => setPriceRange([Math.min(priceRange[0], Number(e.target.value)), Number(e.target.value)])} className="w-full accent-violet-600" />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-3">Sort By</h3>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50">
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </motion.aside>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <button onClick={() => setShowFilters(!showFilters)} className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium">
              <FunnelIcon className="w-4 h-4" /> Filters
            </button>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm">
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low</option>
              <option value="price-desc">Price: High</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {filtered.length > 0 ? (
            <ProductGrid products={filtered} />
          ) : (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No products found</p>
              <button onClick={() => { const next = { category: '', search: '' }; setFilters(next); syncFiltersToUrl(next); setPriceRange([0, 1000]); }} className="mt-4 text-violet-600 hover:text-violet-700 font-medium">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-80 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  );
}
