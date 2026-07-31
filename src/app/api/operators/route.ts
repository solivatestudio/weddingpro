export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const rows = await sql`SELECT id, name, pin FROM operators ORDER BY created_at ASC`;
    return NextResponse.json({ operators: rows });
  } catch (err) {
    console.error('Error fetching operators:', err);
    return NextResponse.json({ error: 'Gagal mengambil data operator.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const body = await request.json();
    const { action, operatorCode, name, pin } = body;

    if (action === 'create') {
      if (!name || !pin) {
        return NextResponse.json({ error: 'Nama dan PIN operator wajib diisi.' }, { status: 400 });
      }
      const id = operatorCode || 'op-' + Math.random().toString(36).substring(2, 9);
      await sql`
        INSERT INTO operators (id, name, pin)
        VALUES (${id}, ${name}, ${pin})
      `;
      return NextResponse.json({ success: true, operator: { id, name, pin: '' } });
    }

    if (action === 'revoke' || action === 'delete') {
      if (!operatorCode) {
        return NextResponse.json({ error: 'ID Operator wajib diisi.' }, { status: 400 });
      }
      await sql`DELETE FROM operators WHERE id = ${operatorCode}`;
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Aksi tidak valid.' }, { status: 400 });
  } catch (err) {
    console.error('Error managing operator:', err);
    return NextResponse.json({ error: 'Gagal memproses operator.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID Operator wajib diisi.' }, { status: 400 });
    }

    await sql`DELETE FROM operators WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error deleting operator:', err);
    return NextResponse.json({ error: 'Gagal menghapus operator.' }, { status: 500 });
  }
}
