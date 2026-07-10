import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
  const { name, email, password } = await request.json();
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
  if (existing) return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
  const id = 'u-' + Date.now();
  const createdAt = new Date().toISOString();
  db.prepare('INSERT INTO users (id, name, email, password, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, email, password, 'customer', createdAt);
  const user = { id, name, email, role: 'customer', createdAt };
  return NextResponse.json({ user }, { status: 201 });
}
