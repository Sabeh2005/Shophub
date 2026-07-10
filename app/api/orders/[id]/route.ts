import { NextResponse } from 'next/server';
import { queryOne, queryAll, parseOrderRow } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = queryOne('SELECT * FROM orders WHERE id = ?', id);
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const items = queryAll('SELECT * FROM order_items WHERE orderId = ?', id);
  return NextResponse.json({ ...parseOrderRow(order), items });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await request.json();
  const db = (await import('@/lib/db')).getDb();
  const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(id);
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const updates: string[] = [];
  const values: unknown[] = [];
  for (const [key, val] of Object.entries(data)) {
    if (key === 'status') { updates.push(`${key} = ?`); values.push(val); }
  }
  updates.push("updatedAt = ?");
  values.push(new Date().toISOString());
  values.push(id);
  db.prepare(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  const updated = queryOne<Record<string, unknown>>('SELECT * FROM orders WHERE id = ?', id)!;
  return NextResponse.json(parseOrderRow(updated));
}
