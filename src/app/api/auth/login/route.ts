export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { setSessionCookie, verifyPassword, UserSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!password) {
      return NextResponse.json({ error: 'Passcode / Password wajib diisi.' }, { status: 400 });
    }

    const input = (email || '').trim();

    const settingsRows = await sql`SELECT admin_passcode FROM settings WHERE id = 'wedding' LIMIT 1`;
    const adminPasscode = settingsRows[0]?.admin_passcode;

    // Check admin passcode (only if adminPasscode is configured and not empty)
    if (adminPasscode && adminPasscode.trim() !== '' && (password === adminPasscode || input === adminPasscode)) {
      const session: UserSession = {
        userId: 'admin-root',
        email: input.includes('@') ? input : 'admin@weddingpro.local',
        role: 'admin',
        name: 'Administrator',
      };
      await setSessionCookie(session);
      return NextResponse.json({ success: true, session });
    }

    // Check operator PIN
    const operatorRows = await sql`
      SELECT id, name, pin FROM operators 
      WHERE (id = ${input} OR LOWER(name) = ${input.toLowerCase()}) AND pin = ${password}
      LIMIT 1
    `;

    if (operatorRows.length > 0) {
      const op = operatorRows[0];
      const session: UserSession = {
        userId: op.id,
        email: `${op.id}@operator.weddingpro.local`,
        role: 'operator',
        name: op.name,
        operatorCode: op.id,
      };
      await setSessionCookie(session);
      return NextResponse.json({ success: true, session });
    }

    // Check user table with bcrypt verification (or fallback if plain)
    const userRows = await sql`
      SELECT id, email, password_hash, role, name, operator_code 
      FROM users 
      WHERE LOWER(email) = ${input.toLowerCase()} OR operator_code = ${input}
      LIMIT 1
    `;

    if (userRows.length > 0) {
      const u = userRows[0];
      let isValidPassword = false;
      if (u.password_hash && u.password_hash.startsWith('$2')) {
        isValidPassword = await verifyPassword(password, u.password_hash);
      } else {
        isValidPassword = u.password_hash === password;
      }

      if (isValidPassword) {
        const session: UserSession = {
          userId: u.id,
          email: u.email,
          role: u.role as 'admin' | 'operator',
          name: u.name,
          operatorCode: u.operator_code ?? undefined,
        };
        await setSessionCookie(session);
        return NextResponse.json({ success: true, session });
      }
    }

    return NextResponse.json({ error: 'Passcode atau kredensial yang dimasukkan salah.' }, { status: 401 });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server saat login.' }, { status: 500 });
  }
}
