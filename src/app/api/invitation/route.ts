export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getGuestByInvitation } from '@/lib/server-api';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    if (!token) return NextResponse.json({ guest: null });

    const guest = await getGuestByInvitation(token);
    return NextResponse.json({ guest });
  } catch (err) {
    console.error('Error in GET /api/invitation:', err);
    return NextResponse.json({ error: 'Gagal mencari undangan' }, { status: 500 });
  }
}
