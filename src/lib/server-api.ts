import { sql } from '@/lib/db';
import { WeddingSettings, Guest, Wish, Operator } from '@/types';

export const defaultSettings: WeddingSettings = {
  brideName: 'Sinta Larasati, S.Kom.',
  brideShort: 'Sinta',
  brideParents: 'Putri dari Bpk. Ir. H. Bambang Wijaya & Ibu Hj. Siti Aminah',
  groomName: 'Rama Wijaya, S.T.',
  groomShort: 'Rama',
  groomParents: 'Putra dari Bpk. Dr. H. Ahmad Sunaryo & Ibu Hj. Sri Rahayu',
  date: '2026-10-18',
  time: '10:00 - 13:00 WIB (Akad) & 13:00 - 17:00 WIB (Resepsi)',
  venue: 'Gedung Sasana Kriya, TMII',
  address: 'Jl. Raya Taman Mini, Jakarta Timur, DKI Jakarta',
  mapsUrl: 'https://maps.app.goo.gl/W5zZzKxK1W77TjH78',
  calendarUrl:
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Rama+and+Sinta&dates=20261018T030000Z/20261018T100000Z&details=Undangan+Pernikahan+Rama+and+Sinta+di+Gedung+Sasana+Kriya+TMII&location=Gedung+Sasana+Kriya+TMII',
  gifts: [
    { id: 'gift-1', type: 'bank', bankName: 'Bank BCA', accountNumber: '1234567890', accountHolder: 'Rama Wijaya' },
    { id: 'gift-2', type: 'bank', bankName: 'Bank Mandiri', accountNumber: '9876543210', accountHolder: 'Sinta Larasati' },
    { id: 'gift-3', type: 'ewallet', bankName: 'GoPay', accountNumber: '081234567890', accountHolder: 'Rama Wijaya' },
    { id: 'gift-4', type: 'ewallet', bankName: 'OVO', accountNumber: '081234567890', accountHolder: 'Sinta Larasati' },
    { id: 'gift-5', type: 'ewallet', bankName: 'Dana', accountNumber: '081234567890', accountHolder: 'Rama Wijaya' },
    { id: 'gift-6', type: 'address', bankName: 'Alamat Kirim Kado', accountNumber: 'Jl. Melati Raya No. 45, Kebayoran Baru, Jakarta Selatan (UP: Rama / Sinta)', accountHolder: 'Penerima Kado Fisik' },
  ],
  stories: [
    {
      id: 'story-1',
      year: '2021',
      title: 'Pertama Bertemu',
      description:
        'Kami dipertemukan dalam satu tim proyek kolaborasi di kampus. Berawal dari diskusi tugas, obrolan kami berkembang menjadi obrolan hangat setiap harinya.',
    },
    {
      id: 'story-2',
      year: '2023',
      title: 'Menjalin Komitmen',
      description:
        'Setelah menyelesaikan masa studi, kami memutuskan untuk berkomitmen melangkah bersama demi masa depan yang searah dan penuh harapan.',
    },
    {
      id: 'story-3',
      year: '2026',
      title: 'Lamaran & Pertunangan',
      description:
        'Dengan restu kedua orang tua, kami mengikat janji suci pertunangan pada bulan Maret, sebagai langkah pasti menuju jenjang pernikahan.',
    },
  ],
  gallery: [
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=600',
  ],
  mode: 'private',
  adminPasscode: '',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToGuest(row: any): Guest {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? undefined,
    email: row.email ?? undefined,
    role: row.role ?? 'Regular',
    allottedSeats: row.allotted_seats ?? 1,
    status: row.status ?? 'Pending',
    actualGuestsCount: row.actual_guests_count ?? 0,
    wishes: row.wishes ?? '',
    isCheckedIn: row.is_checked_in ?? false,
    checkInTime: row.check_in_time ? new Date(row.check_in_time).toISOString() : undefined,
    operatorName: row.operator_name ?? undefined,
    invitationToken: row.invitation_token ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToSettings(row: any): WeddingSettings {
  let gifts = row.gifts;
  let stories = row.stories;
  let gallery = row.gallery;
  if (typeof gifts === 'string') try { gifts = JSON.parse(gifts); } catch {}
  if (typeof stories === 'string') try { stories = JSON.parse(stories); } catch {}
  if (typeof gallery === 'string') try { gallery = JSON.parse(gallery); } catch {}

  const rawDate = row.date;
  const formattedDate = rawDate instanceof Date
    ? rawDate.toISOString().split('T')[0]
    : typeof rawDate === 'string' && rawDate.includes('T')
      ? rawDate.split('T')[0]
      : (rawDate || defaultSettings.date);

  return {
    brideName: row.bride_name ?? defaultSettings.brideName,
    brideShort: row.bride_short ?? defaultSettings.brideShort,
    brideParents: row.bride_parents ?? defaultSettings.brideParents,
    groomName: row.groom_name ?? defaultSettings.groomName,
    groomShort: row.groom_short ?? defaultSettings.groomShort,
    groomParents: row.groom_parents ?? defaultSettings.groomParents,
    date: formattedDate,
    time: row.time ?? defaultSettings.time,
    venue: row.venue ?? defaultSettings.venue,
    address: row.address ?? defaultSettings.address,
    mapsUrl: row.maps_url ?? defaultSettings.mapsUrl,
    calendarUrl: row.calendar_url ?? defaultSettings.calendarUrl,
    gifts: Array.isArray(gifts) ? gifts : defaultSettings.gifts,
    stories: Array.isArray(stories) ? stories : defaultSettings.stories,
    gallery: Array.isArray(gallery) ? gallery : defaultSettings.gallery,
    mode: row.mode ?? 'private',
    adminPasscode: '',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToWish(row: any): Wish {
  return {
    id: row.id,
    guestId: row.guest_id ?? undefined,
    name: row.name,
    text: row.text,
    timestamp: row.timestamp ? new Date(row.timestamp).toISOString() : new Date().toISOString(),
  };
}

export async function getWeddingSettings(): Promise<WeddingSettings> {
  try {
    const rows = await sql`SELECT * FROM settings WHERE id = 'wedding' LIMIT 1`;
    if (rows.length > 0) return rowToSettings(rows[0]);
  } catch (err) {
    console.error('Error in getWeddingSettings:', err);
  }
  return defaultSettings;
}

export async function updateWeddingSettings(updates: Partial<WeddingSettings>): Promise<void> {
  const current = await getWeddingSettings();
  const merged = { ...current, ...updates };

  const giftsJson = JSON.stringify(merged.gifts || []);
  const storiesJson = JSON.stringify(merged.stories || []);
  const galleryJson = JSON.stringify(merged.gallery || []);

  await sql`
    INSERT INTO settings (
      id, bride_name, bride_short, bride_parents, groom_name, groom_short, groom_parents,
      date, time, venue, address, maps_url, calendar_url, gifts, stories, gallery, mode, admin_passcode
    ) VALUES (
      'wedding', ${merged.brideName}, ${merged.brideShort}, ${merged.brideParents},
      ${merged.groomName}, ${merged.groomShort}, ${merged.groomParents},
      ${merged.date}, ${merged.time}, ${merged.venue}, ${merged.address},
      ${merged.mapsUrl}, ${merged.calendarUrl}, ${giftsJson}::jsonb, ${storiesJson}::jsonb, ${galleryJson}::jsonb,
      ${merged.mode}, ${merged.adminPasscode || ''}
    )
    ON CONFLICT (id) DO UPDATE SET
      bride_name = EXCLUDED.bride_name,
      bride_short = EXCLUDED.bride_short,
      bride_parents = EXCLUDED.bride_parents,
      groom_name = EXCLUDED.groom_name,
      groom_short = EXCLUDED.groom_short,
      groom_parents = EXCLUDED.groom_parents,
      date = EXCLUDED.date,
      time = EXCLUDED.time,
      venue = EXCLUDED.venue,
      address = EXCLUDED.address,
      maps_url = EXCLUDED.maps_url,
      calendar_url = EXCLUDED.calendar_url,
      gifts = EXCLUDED.gifts,
      stories = EXCLUDED.stories,
      gallery = EXCLUDED.gallery,
      mode = EXCLUDED.mode,
      admin_passcode = CASE WHEN EXCLUDED.admin_passcode != '' THEN EXCLUDED.admin_passcode ELSE settings.admin_passcode END
  `;
}

export async function getAllGuests(): Promise<Guest[]> {
  try {
    const rows = await sql`SELECT * FROM guests ORDER BY created_at ASC`;
    return rows.map(rowToGuest);
  } catch (err) {
    console.error('Error fetching guests:', err);
    return [];
  }
}

export async function getGuestById(id: string): Promise<Guest | null> {
  try {
    const rows = await sql`SELECT * FROM guests WHERE id = ${id} LIMIT 1`;
    if (rows.length > 0) return rowToGuest(rows[0]);
  } catch (err) {
    console.error('Error fetching guest by id:', err);
  }
  return null;
}

export async function addGuest(guest: Guest): Promise<void> {
  await sql`
    INSERT INTO guests (
      id, name, phone, email, role, allotted_seats, status, actual_guests_count, wishes, is_checked_in, check_in_time, operator_name
    ) VALUES (
      ${guest.id}, ${guest.name}, ${guest.phone ?? null}, ${guest.email ?? null}, ${guest.role},
      ${guest.allottedSeats}, ${guest.status}, ${guest.actualGuestsCount}, ${guest.wishes ?? ''},
      ${guest.isCheckedIn}, ${guest.checkInTime ?? null}, ${guest.operatorName ?? null}
    )
  `;
}

export async function updateGuest(id: string, updates: Partial<Guest>): Promise<void> {
  const current = await getGuestById(id);
  if (!current) throw new Error('Tamu tidak ditemukan.');

  const name = updates.name !== undefined ? updates.name : current.name;
  const phone = updates.phone !== undefined ? (updates.phone ?? null) : (current.phone ?? null);
  const email = updates.email !== undefined ? (updates.email ?? null) : (current.email ?? null);
  const role = updates.role !== undefined ? updates.role : current.role;
  const allottedSeats = updates.allottedSeats !== undefined ? updates.allottedSeats : current.allottedSeats;
  const status = updates.status !== undefined ? updates.status : current.status;
  const actualGuestsCount = updates.actualGuestsCount !== undefined ? updates.actualGuestsCount : current.actualGuestsCount;
  const wishes = updates.wishes !== undefined ? updates.wishes : current.wishes;
  const isCheckedIn = updates.isCheckedIn !== undefined ? updates.isCheckedIn : current.isCheckedIn;
  const checkInTime = updates.checkInTime !== undefined ? (updates.checkInTime ?? null) : (current.checkInTime ?? null);
  const operatorName = updates.operatorName !== undefined ? (updates.operatorName ?? null) : (current.operatorName ?? null);

  await sql`
    UPDATE guests SET
      name = ${name},
      phone = ${phone},
      email = ${email},
      role = ${role},
      allotted_seats = ${allottedSeats},
      status = ${status},
      actual_guests_count = ${actualGuestsCount},
      wishes = ${wishes},
      is_checked_in = ${isCheckedIn},
      check_in_time = ${checkInTime},
      operator_name = ${operatorName}
    WHERE id = ${id}
  `;
}

export async function deleteGuest(id: string): Promise<void> {
  await sql`DELETE FROM guests WHERE id = ${id}`;
}

export async function addWish(wish: Wish): Promise<void> {
  await sql`
    INSERT INTO wishes (id, guest_id, name, text, "timestamp")
    VALUES (
      ${wish.id}, ${wish.guestId ?? null}, ${wish.name}, ${wish.text}, ${wish.timestamp}
    )
  `;
}

export async function getAllWishes(): Promise<Wish[]> {
  try {
    const rows = await sql`SELECT * FROM wishes ORDER BY "timestamp" DESC`;
    return rows.map(rowToWish);
  } catch (err) {
    console.error('Error fetching wishes:', err);
    return [];
  }
}

export async function getGuestByInvitation(token: string): Promise<Guest | null> {
  try {
    const rows = await sql`SELECT * FROM guests WHERE invitation_token::text = ${token} LIMIT 1`;
    if (rows.length > 0) return rowToGuest(rows[0]);
  } catch (err) {
    console.error('Error fetching guest by invitation token:', err);
  }
  return null;
}

export async function searchWhitelist(query: string): Promise<Guest[]> {
  if (!query || query.trim().length < 3) return [];
  const q = `%${query.trim()}%`;
  try {
    const rows = await sql`
      SELECT * FROM guests 
      WHERE LOWER(name) LIKE LOWER(${q}) OR LOWER(COALESCE(phone, '')) LIKE LOWER(${q})
      LIMIT 10
    `;
    return rows.map(rowToGuest);
  } catch (err) {
    console.error('Error searching whitelist:', err);
    return [];
  }
}

export async function submitPublicRsvp(input: {
  name: string;
  status: Guest['status'];
  guestCount: number;
  wish?: string;
  invitationToken?: string;
}): Promise<Guest> {
  let guest: Guest | null = null;

  if (input.invitationToken) {
    guest = await getGuestByInvitation(input.invitationToken);
  }

  if (!guest) {
    const matches = await sql`SELECT * FROM guests WHERE LOWER(name) = LOWER(${input.name.trim()}) LIMIT 1`;
    if (matches.length > 0) {
      guest = rowToGuest(matches[0]);
    }
  }

  if (guest) {
    await updateGuest(guest.id, {
      status: input.status,
      actualGuestsCount: input.status === 'Attending' ? input.guestCount : 0,
      wishes: input.wish ? input.wish : guest.wishes,
    });

    if (input.wish && input.wish.trim()) {
      await addWish({
        id: 'wish-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        guestId: guest.id,
        name: guest.name,
        text: input.wish.trim(),
        timestamp: new Date().toISOString(),
      });
    }

    const updated = await getGuestById(guest.id);
    if (updated) return updated;
  }

  const newGuestId = 'gst-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
  const newGuest: Guest = {
    id: newGuestId,
    name: input.name.trim(),
    role: 'Regular',
    allottedSeats: input.guestCount,
    status: input.status,
    actualGuestsCount: input.status === 'Attending' ? input.guestCount : 0,
    wishes: input.wish ?? '',
    isCheckedIn: false,
  };

  await addGuest(newGuest);

  if (input.wish && input.wish.trim()) {
    await addWish({
      id: 'wish-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      guestId: newGuestId,
      name: input.name.trim(),
      text: input.wish.trim(),
      timestamp: new Date().toISOString(),
    });
  }

  return newGuest;
}

export async function getAllOperators(): Promise<Operator[]> {
  try {
    const rows = await sql`SELECT id, name, pin FROM operators ORDER BY created_at ASC`;
    return rows.map((row: any) => ({ id: row.id, name: row.name, pin: row.pin }));
  } catch (err) {
    console.error('Error fetching operators:', err);
    return [];
  }
}
