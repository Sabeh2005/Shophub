import { NextResponse } from 'next/server';
import { queryAll, parseOrderRow } from '@/lib/db';

export async function GET() {
  const orders = queryAll<Record<string, unknown>>('SELECT * FROM orders ORDER BY createdAt DESC');
  const result = orders.map(o => {
    const items = queryAll('SELECT * FROM order_items WHERE orderId = ?', o.id as string);
    return { ...parseOrderRow(o), items };
  });
  return NextResponse.json(result);
}
