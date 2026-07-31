export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { submitPublicRsvp } from '@/lib/server-api';

export async function POST(request: Request) {
  try {
    const input = await request.json();
    const guest = await submitPublicRsvp(input);
    return NextResponse.json({ success: true, guest });
  } catch (err) {
    console.error('Error in POST /api/rsvp:', err);
    return NextResponse.json({ error: 'Gagal mengirim RSVP' }, { status: 500 });
  }
}
