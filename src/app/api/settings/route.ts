export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getWeddingSettings, updateWeddingSettings } from '@/lib/server-api';
import { getCurrentSession } from '@/lib/auth';

export async function GET() {
  try {
    const settings = await getWeddingSettings();
    return NextResponse.json(settings);
  } catch (err) {
    console.error('Error in GET /api/settings:', err);
    return NextResponse.json({ error: 'Gagal mengambil settings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const updates = await request.json();
    await updateWeddingSettings(updates);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in POST /api/settings:', err);
    return NextResponse.json({ error: 'Gagal mengupdate settings' }, { status: 500 });
  }
}
