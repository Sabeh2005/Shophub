import { NextResponse } from 'next/server';
import { queryAll, queryOne, getDb, parseProductRow } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const vendorId = searchParams.get('vendorId');
  const rows = vendorId
    ? queryAll('SELECT * FROM products WHERE vendorId = ? ORDER BY createdAt DESC', vendorId)
    : queryAll('SELECT * FROM products ORDER BY createdAt DESC');
  return NextResponse.json(rows.map(parseProductRow));
}

export async function POST(request: Request) {
  const data = await request.json();
  const db = getDb();
  const id = 'p-' + Date.now();
  const createdAt = new Date().toISOString();
  db.prepare(`INSERT INTO products (id, name, description, price, comparePrice, images, category, tags, vendorId, vendorName, rating, reviewCount, inStock, quantity, featured, specifications, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.name, data.description, data.price, data.comparePrice || null,
    JSON.stringify(data.images || []), data.category, JSON.stringify(data.tags || []),
    data.vendorId, data.vendorName,
    0, 0, data.inStock ? 1 : 0, data.quantity || 1, data.featured ? 1 : 0,
    data.specifications ? JSON.stringify(data.specifications) : null, createdAt
  );
  const product = queryOne('SELECT * FROM products WHERE id = ?', id);
  return NextResponse.json(product ? parseProductRow(product) : null, { status: 201 });
}
