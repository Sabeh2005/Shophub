import { NextResponse } from 'next/server';
import { queryAll, parseProductRow } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const rows = category
    ? queryAll('SELECT * FROM products WHERE category = ?', category)
    : queryAll('SELECT * FROM products');
  return NextResponse.json(rows.map(parseProductRow));
}
