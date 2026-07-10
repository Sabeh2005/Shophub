'use client';

import { create } from 'zustand';
import { User, CartItem, Order } from './types';
import { users as seedUsers } from './data';

function getStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch { return fallback; }
}

function initUsers(): User[] {
  const stored = getStorage<User[]>('registered_users', []);
  if (stored.length === 0) {
    setStorage('registered_users', seedUsers);
    return seedUsers;
  }
  return stored;
}

function setStorage(key: string, value: unknown) {
  if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
}

interface AuthState {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  updateUser: (user: User) => void;
  addUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getStorage<User | null>('auth_user', null),
  users: initUsers(),
  login: (email, password) => {
    const { users } = get();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) { set({ user }); setStorage('auth_user', user); return true; }
    return false;
  },
  register: (name, email, password) => {
    const { users } = get();
    if (users.find(u => u.email === email)) return false;
    const newUser: User = {
      id: 'u-' + Date.now(), name, email, password,
      role: 'customer', createdAt: new Date().toISOString(),
    };
    const updated = [...users, newUser];
    set({ users: updated, user: newUser });
    setStorage('registered_users', updated);
    setStorage('auth_user', newUser);
    return true;
  },
  logout: () => { set({ user: null }); setStorage('auth_user', null); },
  updateUser: (user) => { set({ user }); setStorage('auth_user', user); },
  addUser: (user) => {
    const { users } = get();
    const updated = [...users, user];
    set({ users: updated });
    setStorage('registered_users', updated);
  },
}));

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  count: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: getStorage<CartItem[]>('cart_items', []),
  addItem: (item) => {
    const { items } = get();
    const existing = items.find(i => i.productId === item.productId);
    if (existing) {
      const updated = items.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i);
      set({ items: updated }); setStorage('cart_items', updated);
    } else {
      const updated = [...items, item];
      set({ items: updated }); setStorage('cart_items', updated);
    }
  },
  removeItem: (productId) => {
    const updated = get().items.filter(i => i.productId !== productId);
    set({ items: updated }); setStorage('cart_items', updated);
  },
  updateQuantity: (productId, quantity) => {
    if (quantity < 1) { get().removeItem(productId); return; }
    const updated = get().items.map(i => i.productId === productId ? { ...i, quantity } : i);
    set({ items: updated }); setStorage('cart_items', updated);
  },
  clearCart: () => { set({ items: [] }); setStorage('cart_items', []); },
  total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (id: string, data: Partial<Order>) => void;
  getUserOrders: (userId: string) => Order[];
  getVendorOrders: (vendorId: string) => Order[];
  setOrders: (orders: Order[]) => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: getStorage<Order[]>('orders_data', []),
  addOrder: (order) => {
    const updated = [...get().orders, order];
    set({ orders: updated }); setStorage('orders_data', updated);
  },
  updateOrder: (id, data) => {
    const updated = get().orders.map(o => o.id === id ? { ...o, ...data, updatedAt: new Date().toISOString() } : o);
    set({ orders: updated }); setStorage('orders_data', updated);
  },
  getUserOrders: (userId) => get().orders.filter(o => o.userId === userId),
  getVendorOrders: (vendorId) => get().orders.filter(o => o.items.some(i => i.vendorId === vendorId)),
  setOrders: (orders) => { set({ orders }); setStorage('orders_data', orders); },
}));
