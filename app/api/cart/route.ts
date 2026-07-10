import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();
  const items = db.prepare('SELECT * FROM products WHERE inStock = 1 LIMIT 0').all();
  return NextResponse.json(items);
}
