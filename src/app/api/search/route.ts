export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { searchWhitelist } from '@/lib/server-api';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';
    const guests = await searchWhitelist(q);
    return NextResponse.json({ guests });
  } catch (err) {
    console.error('Error in GET /api/search:', err);
    return NextResponse.json({ error: 'Gagal pencarian' }, { status: 500 });
  }
}
