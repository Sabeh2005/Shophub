import { NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';

export async function POST(request: Request) {
  const { email, password } = await request.json();
  const user = queryOne<{ id: string; name: string; email: string; password: string; role: string; avatar?: string; createdAt: string }>('SELECT * FROM users WHERE email = ? AND password = ?', email, password);
  if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, createdAt: user.createdAt };
  return NextResponse.json({ user: safeUser });
}
