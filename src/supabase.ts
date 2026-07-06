import { createClient } from '@supabase/supabase-js';
import { WeddingSettings, Guest, Wish, Operator } from './types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Default / Seed Data ─────────────────────────────────────────────────────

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
    { id: 'gift-1', type: 'bank' as const, bankName: 'Bank BCA', accountNumber: '1234567890', accountHolder: 'Rama Wijaya' },
    { id: 'gift-2', type: 'bank' as const, bankName: 'Bank Mandiri', accountNumber: '9876543210', accountHolder: 'Sinta Larasati' },
    { id: 'gift-3', type: 'ewallet' as const, bankName: 'GoPay', accountNumber: '081234567890', accountHolder: 'Rama Wijaya' },
    { id: 'gift-4', type: 'ewallet' as const, bankName: 'OVO', accountNumber: '081234567890', accountHolder: 'Sinta Larasati' },
    { id: 'gift-5', type: 'ewallet' as const, bankName: 'Dana', accountNumber: '081234567890', accountHolder: 'Rama Wijaya' },
    { id: 'gift-6', type: 'address' as const, bankName: 'Alamat Kirim Kado', accountNumber: 'Jl. Melati Raya No. 45, Kebayoran Baru, Jakarta Selatan (UP: Rama / Sinta)', accountHolder: 'Penerima Kado Fisik' },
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
  adminPasscode: 'admin123',
};

export const defaultGuests: Guest[] = [
  { id: 'budi', name: 'Budi Santoso', role: 'VIP', allottedSeats: 2, status: 'Pending', actualGuestsCount: 0, wishes: '', isCheckedIn: false },
  { id: 'citra', name: 'Citra Lestari', role: 'VVIP', allottedSeats: 4, status: 'Pending', actualGuestsCount: 0, wishes: '', isCheckedIn: false },
  { id: 'denny', name: 'Denny Wijaya', role: 'Regular', allottedSeats: 1, status: 'Pending', actualGuestsCount: 0, wishes: '', isCheckedIn: false },
  { id: 'eka', name: 'Eka Saputra', role: 'Keluarga', allottedSeats: 5, status: 'Pending', actualGuestsCount: 0, wishes: '', isCheckedIn: false },
  { id: 'fitri', name: 'Fitri Handayani', role: 'Teman', allottedSeats: 2, status: 'Pending', actualGuestsCount: 0, wishes: '', isCheckedIn: false },
];

export const defaultOperators: Operator[] = [
  { id: 'op-1', name: 'Among Tamu Gate A', pin: '1234' },
  { id: 'op-2', name: 'Among Tamu Gate B', pin: '5678' },
];

export const defaultWishes: Wish[] = [
  {
    id: 'wish-1',
    name: 'Budi Santoso',
    text: 'Selamat menempuh hidup baru Rama & Sinta! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'wish-2',
    name: 'Citra Lestari',
    text: 'Happy wedding ya Rama dan Sinta! Lancar sampai hari H, bahagia dunia akhirat selamanyaaa! 🎉💍',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  },
];

// ─── Row Mappers (snake_case DB ↔ camelCase TypeScript) ──────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToGuest(row: any): Guest {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? undefined,
    email: row.email ?? undefined,
    role: row.role,
    allottedSeats: row.allotted_seats,
    status: row.status,
    actualGuestsCount: row.actual_guests_count,
    wishes: row.wishes ?? '',
    isCheckedIn: row.is_checked_in,
    checkInTime: row.check_in_time ?? undefined,
    operatorName: row.operator_name ?? undefined,
  };
}

function guestToRow(guest: Guest): Record<string, unknown> {
  return {
    id: guest.id,
    name: guest.name,
    phone: guest.phone ?? null,
    email: guest.email ?? null,
    role: guest.role,
    allotted_seats: guest.allottedSeats,
    status: guest.status,
    actual_guests_count: guest.actualGuestsCount,
    wishes: guest.wishes ?? '',
    is_checked_in: guest.isCheckedIn,
    check_in_time: guest.checkInTime ?? null,
    operator_name: guest.operatorName ?? null,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToSettings(row: any): WeddingSettings {
  return {
    brideName: row.bride_name,
    brideShort: row.bride_short,
    brideParents: row.bride_parents,
    groomName: row.groom_name,
    groomShort: row.groom_short,
    groomParents: row.groom_parents,
    date: row.date,
    time: row.time,
    venue: row.venue,
    address: row.address,
    mapsUrl: row.maps_url,
    calendarUrl: row.calendar_url,
    gifts: row.gifts ?? [],
    stories: row.stories ?? [],
    gallery: row.gallery ?? [],
    mode: row.mode,
    adminPasscode: row.admin_passcode,
  };
}

function settingsToRow(s: WeddingSettings): Record<string, unknown> {
  return {
    id: 'wedding',
    bride_name: s.brideName,
    bride_short: s.brideShort,
    bride_parents: s.brideParents,
    groom_name: s.groomName,
    groom_short: s.groomShort,
    groom_parents: s.groomParents,
    date: s.date,
    time: s.time,
    venue: s.venue,
    address: s.address,
    maps_url: s.mapsUrl,
    calendar_url: s.calendarUrl,
    gifts: s.gifts,
    stories: s.stories,
    gallery: s.gallery,
    mode: s.mode,
    admin_passcode: s.adminPasscode,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToWish(row: any): Wish {
  return {
    id: row.id,
    guestId: row.guest_id ?? undefined,
    name: row.name,
    text: row.text,
    timestamp: row.timestamp,
  };
}

function wishToRow(wish: Wish): Record<string, unknown> {
  return {
    id: wish.id,
    guest_id: wish.guestId ?? null,
    name: wish.name,
    text: wish.text,
    timestamp: wish.timestamp,
  };
}

// ─── Seed Initial Data ────────────────────────────────────────────────────────

export async function seedInitialData(): Promise<void> {
  // Check if settings already exist
  const { data: existingSettings } = await supabase
    .from('settings')
    .select('id')
    .eq('id', 'wedding')
    .maybeSingle();

  if (existingSettings) {
    console.log('Database already seeded.');
    return;
  }

  console.log('Seeding initial data...');

  // Seed settings
  await supabase.from('settings').insert(settingsToRow(defaultSettings));

  // Seed guests
  for (const guest of defaultGuests) {
    await supabase.from('guests').insert(guestToRow(guest));
  }

  // Seed operators
  for (const op of defaultOperators) {
    await supabase.from('operators').insert({ id: op.id, name: op.name, pin: op.pin });
  }

  // Seed wishes
  for (const wish of defaultWishes) {
    await supabase.from('wishes').insert(wishToRow(wish));
  }

  console.log('Database seeded successfully!');
}

// ─── Settings Functions ───────────────────────────────────────────────────────

export async function getWeddingSettings(): Promise<WeddingSettings> {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 'wedding')
    .maybeSingle();

  if (error) throw error;
  if (data) return rowToSettings(data);
  return defaultSettings;
}

export async function updateWeddingSettings(updates: Partial<WeddingSettings>): Promise<void> {
  // Get current settings first then merge
  const current = await getWeddingSettings();
  const merged = { ...current, ...updates };
  const { error } = await supabase
    .from('settings')
    .upsert(settingsToRow(merged));
  if (error) throw error;
}

// ─── Guest Functions ──────────────────────────────────────────────────────────

export async function getAllGuests(): Promise<Guest[]> {
  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToGuest);
}

export async function getGuestById(id: string): Promise<Guest | null> {
  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? rowToGuest(data) : null;
}

export async function addGuest(guest: Guest): Promise<void> {
  const { error } = await supabase.from('guests').insert(guestToRow(guest));
  if (error) throw error;
}

export async function updateGuest(id: string, updates: Partial<Guest>): Promise<void> {
  // Build only the changed snake_case fields
  const row: Record<string, unknown> = {};
  if (updates.name !== undefined) row.name = updates.name;
  if (updates.phone !== undefined) row.phone = updates.phone ?? null;
  if (updates.email !== undefined) row.email = updates.email ?? null;
  if (updates.role !== undefined) row.role = updates.role;
  if (updates.allottedSeats !== undefined) row.allotted_seats = updates.allottedSeats;
  if (updates.status !== undefined) row.status = updates.status;
  if (updates.actualGuestsCount !== undefined) row.actual_guests_count = updates.actualGuestsCount;
  if (updates.wishes !== undefined) row.wishes = updates.wishes;
  if (updates.isCheckedIn !== undefined) row.is_checked_in = updates.isCheckedIn;
  if (updates.checkInTime !== undefined) row.check_in_time = updates.checkInTime ?? null;
  if (updates.operatorName !== undefined) row.operator_name = updates.operatorName ?? null;

  const { error } = await supabase.from('guests').update(row).eq('id', id);
  if (error) throw error;
}

export async function deleteGuest(id: string): Promise<void> {
  const { error } = await supabase.from('guests').delete().eq('id', id);
  if (error) throw error;
}

// ─── Wish Functions ───────────────────────────────────────────────────────────

export async function addWish(wish: Wish): Promise<void> {
  const { error } = await supabase.from('wishes').insert(wishToRow(wish));
  if (error) throw error;
}

export async function getAllWishes(): Promise<Wish[]> {
  const { data, error } = await supabase
    .from('wishes')
    .select('*')
    .order('timestamp', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(rowToWish);
}

// ─── Operator Functions ───────────────────────────────────────────────────────

export async function getAllOperators(): Promise<Operator[]> {
  const { data, error } = await supabase.from('operators').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, name: row.name, pin: row.pin }));
}

export async function addOperator(op: Operator): Promise<void> {
  const { error } = await supabase.from('operators').insert({ id: op.id, name: op.name, pin: op.pin });
  if (error) throw error;
}

export async function deleteOperator(id: string): Promise<void> {
  const { error } = await supabase.from('operators').delete().eq('id', id);
  if (error) throw error;
}
