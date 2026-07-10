import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import { getDb } from '@/lib/db';

interface ColumnInfo { cid: number; name: string; type: string; notnull: number; pk: number; }

function getValidTables(db: Database.Database): string[] {
  const rows = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as { name: string }[];
  return rows.map(r => r.name);
}

function validateTable(db: Database.Database, table: string): string | null {
  const tables = getValidTables(db);
  return tables.includes(table) ? null : `Invalid table: ${table}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const db = getDb();

    if (!action || action === 'tables') {
      return NextResponse.json({ tables: getValidTables(db) });
    }

    if (action === 'table-info') {
      const table = searchParams.get('table');
      if (!table) return NextResponse.json({ error: 'table required' }, { status: 400 });
      const err = validateTable(db, table);
      if (err) return NextResponse.json({ error: err }, { status: 400 });

      const columns = db.prepare(`PRAGMA table_info([${table}])`).all() as ColumnInfo[];
      const count = (db.prepare(`SELECT COUNT(*) as count FROM [${table}]`).get() as { count: number }).count;
      return NextResponse.json({ columns, rowCount: count });
    }

    if (action === 'data') {
      const table = searchParams.get('table');
      const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
      const perPage = Math.min(100, Math.max(1, parseInt(searchParams.get('perPage') || '50')));

      if (!table) return NextResponse.json({ error: 'table required' }, { status: 400 });
      const err = validateTable(db, table);
      if (err) return NextResponse.json({ error: err }, { status: 400 });

      const count = (db.prepare(`SELECT COUNT(*) as count FROM [${table}]`).get() as { count: number }).count;
      const offset = (page - 1) * perPage;
      const rows = db.prepare(`SELECT *, rowid FROM [${table}] ORDER BY rowid DESC LIMIT ? OFFSET ?`).all(perPage, offset);

      return NextResponse.json({ data: rows, total: count, page, perPage });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, table, data, id, sql } = body;
    const db = getDb();

    if (!action) return NextResponse.json({ error: 'action required' }, { status: 400 });

    if (action === 'insert') {
      const err = validateTable(db, table);
      if (err) return NextResponse.json({ error: err }, { status: 400 });

      const entries = Object.entries(data).filter(([k]) => k !== 'rowid');
      if (entries.length === 0) return NextResponse.json({ error: 'No data' }, { status: 400 });

      const cols = entries.map(([k]) => `"${k}"`);
      const vals = entries.map(([, v]) => {
        if (v === null || v === undefined) return null;
        if (typeof v === 'object') return JSON.stringify(v);
        return String(v);
      });
      const ph = vals.map(() => '?');

      const stmt = db.prepare(`INSERT INTO [${table}] (${cols.join(',')}) VALUES (${ph.join(',')})`);
      const result = stmt.run(...vals);
      return NextResponse.json({ success: true, changes: result.changes, lastInsertRowid: result.lastInsertRowid });
    }

    if (action === 'update') {
      const err = validateTable(db, table);
      if (err) return NextResponse.json({ error: err }, { status: 400 });

      const entries = Object.entries(data).filter(([k]) => k !== 'id' && k !== 'rowid');
      if (entries.length === 0) return NextResponse.json({ error: 'No data' }, { status: 400 });

      const setClause = entries.map(([k]) => `"${k}" = ?`).join(',');
      const vals = entries.map(([, v]) => {
        if (v === null || v === undefined) return null;
        if (typeof v === 'object') return JSON.stringify(v);
        return String(v);
      });

      const stmt = db.prepare(`UPDATE [${table}] SET ${setClause} WHERE id = ?`);
      const result = stmt.run(...vals, id);
      return NextResponse.json({ success: true, changes: result.changes });
    }

    if (action === 'delete') {
      const err = validateTable(db, table);
      if (err) return NextResponse.json({ error: err }, { status: 400 });

      const stmt = db.prepare(`DELETE FROM [${table}] WHERE id = ?`);
      const result = stmt.run(id);
      return NextResponse.json({ success: true, changes: result.changes });
    }

    if (action === 'query') {
      if (!sql || typeof sql !== 'string') return NextResponse.json({ error: 'SQL query required' }, { status: 400 });

      const trimmed = sql.trim();
      if (/^\s*(SELECT|PRAGMA|EXPLAIN)\b/i.test(trimmed)) {
        const result = db.prepare(trimmed).all();
        return NextResponse.json({ data: result, count: result.length, type: 'select' });
      } else {
        const result = db.prepare(trimmed).run();
        return NextResponse.json({ changes: result.changes, lastInsertRowid: result.lastInsertRowid, type: 'write' });
      }
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
