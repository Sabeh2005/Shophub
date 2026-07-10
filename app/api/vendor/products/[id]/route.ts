import { NextResponse } from 'next/server';
import { queryOne, getDb, parseProductRow } from '@/lib/db';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await request.json();
  const db = getDb();
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  db.prepare(`UPDATE products SET name = ?, description = ?, price = ?, comparePrice = ?, images = ?, category = ?, tags = ?, inStock = ?, quantity = ?, specifications = ? WHERE id = ?`).run(
    data.name, data.description, data.price, data.comparePrice || null,
    JSON.stringify(data.images || []), data.category, JSON.stringify(data.tags || []),
    data.inStock ? 1 : 0, data.quantity || 1,
    data.specifications ? JSON.stringify(data.specifications) : null, id
  );
  const product = queryOne('SELECT * FROM products WHERE id = ?', id);
  return NextResponse.json(product ? parseProductRow(product) : null);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
