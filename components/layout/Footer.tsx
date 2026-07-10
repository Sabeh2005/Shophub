import Link from 'next/link';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';

export function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-black text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <ShoppingBagIcon className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white">ShopHub</span>
            </Link>
            <p className="text-sm text-gray-400">Your premier destination for quality products at unbeatable prices.</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2">
              {['Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports'].map(cat => (
                <li key={cat}><Link href={`/products?category=${cat}`} className="text-sm hover:text-violet-400 transition-colors">{cat}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-2">
              {['Help Center', 'Shipping Info', 'Returns', 'Contact Us'].map(item => (
                <li key={item}><Link href="#" className="text-sm hover:text-violet-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-2">
              {['About Us', 'Careers', 'Privacy Policy', 'Terms of Service'].map(item => (
                <li key={item}><Link href="#" className="text-sm hover:text-violet-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">&copy; 2025 ShopHub. All rights reserved.</p>
          <div className="flex gap-4">
            {['Twitter', 'Instagram', 'Facebook', 'YouTube'].map(s => (
              <Link key={s} href="#" className="text-sm text-gray-500 hover:text-violet-400 transition-colors">{s}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
