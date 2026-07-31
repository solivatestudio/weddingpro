export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, session: null });
  }

  return NextResponse.json({
    authenticated: true,
    session,
    isStaff: true,
    isAdmin: session.role === 'admin',
  });
}
