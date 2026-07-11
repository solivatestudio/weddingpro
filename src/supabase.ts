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
  // Authentication is handled by Supabase Auth; never embed an admin secret.
  adminPasscode: '',
};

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
    role: row.role ?? 'Regular',
    allottedSeats: row.allotted_seats ?? 1,
    status: row.status ?? 'Pending',
    actualGuestsCount: row.actual_guests_count ?? 0,
    wishes: row.wishes ?? '',
    isCheckedIn: row.is_checked_in ?? false,
    checkInTime: row.check_in_time ?? undefined,
    operatorName: row.operator_name ?? undefined,
    invitationToken: row.invitation_token ?? undefined,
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

// ─── Settings Functions ───────────────────────────────────────────────────────

export async function getWeddingSettings(): Promise<WeddingSettings> {
  const { data, error } = await supabase.rpc('get_public_wedding_settings');

  if (error) throw error;
  if (data) return { ...rowToSettings(data), adminPasscode: '' };
  throw new Error('Pengaturan undangan belum dikonfigurasi.');
}

export async function updateWeddingSettings(updates: Partial<WeddingSettings>): Promise<void> {
  // Staff may create the first settings row in a brand-new project.
  const { data: existing, error: readError } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 'wedding')
    .maybeSingle();
  if (readError) throw readError;
  const current = existing ? rowToSettings(existing) : defaultSettings;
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
  const { data, error } = await supabase.rpc('get_public_wishes');
  if (error) throw error;
  return (data ?? []).map(rowToWish);
}

export async function getGuestByInvitation(token: string): Promise<Guest | null> {
  const { data, error } = await supabase.rpc('get_guest_by_invitation', { p_token: token });
  if (error) throw error;
  return data?.[0] ? rowToGuest(data[0]) : null;
}

export async function searchWhitelist(query: string): Promise<Guest[]> {
  if (query.trim().length < 3) return [];
  const { data, error } = await supabase.rpc('search_whitelist', { p_query: query });
  if (error) throw error;
  return (data ?? []).map(rowToGuest);
}

export async function submitPublicRsvp(input: {
  name: string;
  status: Guest['status'];
  guestCount: number;
  wish?: string;
  invitationToken?: string;
}): Promise<Guest> {
  const { data, error } = await supabase.rpc('submit_rsvp', {
    p_name: input.name,
    p_status: input.status,
    p_guest_count: input.guestCount,
    p_wish: input.wish ?? null,
    p_invitation_token: input.invitationToken ?? null,
  });
  if (error) throw error;
  if (!data?.[0]) throw new Error('RSVP tidak dapat disimpan.');
  return rowToGuest(data[0]);
}

// ─── Operator Functions ───────────────────────────────────────────────────────

export async function getAllOperators(): Promise<Operator[]> {
  const { data, error } = await supabase.from('operators').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, name: row.name, pin: row.pin }));
}
