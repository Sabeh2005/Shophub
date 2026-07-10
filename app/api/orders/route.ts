import { NextResponse } from 'next/server';
import { getDb, queryAll, queryOne, parseOrderRow } from '@/lib/db';
import type { OrderItem } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const orders = userId
    ? queryAll<Record<string, unknown>>('SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC', userId)
    : queryAll<Record<string, unknown>>('SELECT * FROM orders ORDER BY createdAt DESC');
  const result = orders.map(o => {
    const items = queryAll<OrderItem & Record<string, unknown>>('SELECT * FROM order_items WHERE orderId = ?', o.id as string);
    return { ...parseOrderRow(o), items };
  });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const data = await request.json();
  const db = getDb();
  const id = 'ord-' + Date.now();
  const createdAt = new Date().toISOString();
  db.prepare(`INSERT INTO orders (id, userId, userName, userEmail, total, status, shippingAddress, paymentMethod, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.userId, data.userName, data.userEmail, data.total, data.status || 'pending',
    JSON.stringify(data.shippingAddress), data.paymentMethod, createdAt, createdAt
  );
  const insertItem = db.prepare('INSERT INTO order_items (id, orderId, productId, name, price, quantity, image, vendorId, vendorName) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (const item of (data.items || [])) {
    insertItem.run('oi-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), id, item.productId, item.name, item.price, item.quantity, item.image, item.vendorId || '', item.vendorName || '');
  }
  const order = queryOne<Record<string, unknown>>('SELECT * FROM orders WHERE id = ?', id)!;
  const items = queryAll<OrderItem & Record<string, unknown>>('SELECT * FROM order_items WHERE orderId = ?', id);
  return NextResponse.json({ ...parseOrderRow(order), items }, { status: 201 });
}
