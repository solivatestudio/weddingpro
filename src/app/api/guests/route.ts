export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getAllGuests, addGuest, updateGuest, deleteGuest } from '@/lib/server-api';
import { getCurrentSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }
    const guests = await getAllGuests();
    return NextResponse.json(guests);
  } catch (err) {
    console.error('Error in GET /api/guests:', err);
    return NextResponse.json({ error: 'Gagal mengambil data tamu' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const guest = await request.json();
    await addGuest(guest);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in POST /api/guests:', err);
    return NextResponse.json({ error: 'Gagal menambah tamu' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const { id, updates } = await request.json();
    if (!id) return NextResponse.json({ error: 'ID Tamu wajib diisi' }, { status: 400 });

    await updateGuest(id, updates);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in PUT /api/guests:', err);
    return NextResponse.json({ error: 'Gagal merubah data tamu' }, { status: 500 });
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
    if (!id) return NextResponse.json({ error: 'ID Tamu wajib diisi' }, { status: 400 });

    await deleteGuest(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in DELETE /api/guests:', err);
    return NextResponse.json({ error: 'Gagal menghapus tamu' }, { status: 500 });
  }
}
