export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getAllWishes, addWish } from '@/lib/server-api';

export async function GET() {
  try {
    const wishes = await getAllWishes();
    return NextResponse.json(wishes);
  } catch (err) {
    console.error('Error in GET /api/wishes:', err);
    return NextResponse.json({ error: 'Gagal mengambil ucapan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const wish = await request.json();
    await addWish(wish);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in POST /api/wishes:', err);
    return NextResponse.json({ error: 'Gagal menambah ucapan' }, { status: 500 });
  }
}
