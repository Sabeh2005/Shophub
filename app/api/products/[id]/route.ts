import { NextResponse } from 'next/server';
import { queryOne, parseProductRow } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = queryOne('SELECT * FROM products WHERE id = ?', id);
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(parseProductRow(product));
}
