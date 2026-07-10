import { NextResponse } from 'next/server';
import { queryAll } from '@/lib/db';

export async function GET() {
  const vendors = queryAll<{ id: string; name: string; email: string; role: string; avatar?: string; createdAt: string }>('SELECT id, name, email, role, avatar, createdAt FROM users WHERE role = ?', 'vendor');
  return NextResponse.json(vendors);
}
