'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChartBarIcon, CubeIcon, ShoppingCartIcon, UsersIcon, BuildingStorefrontIcon, ServerStackIcon, ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';

const sidebarLinks = [
  { href: '/admin', label: 'Dashboard', icon: ChartBarIcon },
  { href: '/admin/products', label: 'Products', icon: CubeIcon },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCartIcon },
  { href: '/admin/vendors', label: 'Vendors', icon: BuildingStorefrontIcon },
  { href: '/admin/users', label: 'Users', icon: UsersIcon },
  { href: '/admin/database', label: 'Database', icon: ServerStackIcon },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/auth/login');
    }
  }, [user, router]);

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden lg:flex w-64 flex-col bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-gray-100">Admin Panel</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarLinks.map(link => (
            <Link key={link.href} href={link.href}
              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-700 dark:hover:text-violet-400 transition-all">
              <link.icon className="w-5 h-5" />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-100 dark:border-gray-700">
          <Link href="/" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-500 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all">
            <ChevronLeftIcon className="w-4 h-4" /> Back to Store
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between px-6">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="font-bold text-gray-900 dark:text-gray-100">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <span className="text-sm text-gray-500">Welcome, <span className="font-medium text-gray-900 dark:text-gray-100">{user?.name}</span></span>
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          {children}
        </div>
      </div>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 z-30">
        <div className="flex justify-around p-2">
          {sidebarLinks.map(link => (
            <Link key={link.href} href={link.href}
              className="flex flex-col items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
              <link.icon className="w-5 h-5" />
              <span>{link.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
