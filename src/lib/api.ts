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

export async function getWeddingSettings(): Promise<WeddingSettings> {
  try {
    const res = await fetch('/api/settings');
    if (!res.ok) return defaultSettings;
    return await res.json();
  } catch {
    return defaultSettings;
  }
}

export async function updateWeddingSettings(updates: Partial<WeddingSettings>): Promise<void> {
  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Gagal mengupdate settings');
  }
}

export async function getAllGuests(): Promise<Guest[]> {
  try {
    const res = await fetch('/api/guests');
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getGuestById(id: string): Promise<Guest | null> {
  const guests = await getAllGuests();
  return guests.find((g) => g.id === id) || null;
}

export async function addGuest(guest: Guest): Promise<void> {
  const res = await fetch('/api/guests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(guest),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Gagal menambah tamu');
  }
}

export async function updateGuest(id: string, updates: Partial<Guest>): Promise<void> {
  const res = await fetch('/api/guests', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, updates }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Gagal merubah data tamu');
  }
}

export async function deleteGuest(id: string): Promise<void> {
  const res = await fetch(`/api/guests?id=${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Gagal menghapus tamu');
  }
}

export async function addWish(wish: Wish): Promise<void> {
  const res = await fetch('/api/wishes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(wish),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Gagal menambah ucapan');
  }
}

export async function getAllWishes(): Promise<Wish[]> {
  try {
    const res = await fetch('/api/wishes');
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getGuestByInvitation(token: string): Promise<Guest | null> {
  try {
    const res = await fetch(`/api/invitation?token=${encodeURIComponent(token)}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.guest || null;
  } catch {
    return null;
  }
}

export async function searchWhitelist(query: string): Promise<Guest[]> {
  if (!query || query.trim().length < 3) return [];
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.guests || [];
  } catch {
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
  const res = await fetch('/api/rsvp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok || !data.guest) {
    throw new Error(data.error || 'Gagal mengirim RSVP');
  }
  return data.guest;
}

export async function getAllOperators(): Promise<Operator[]> {
  try {
    const res = await fetch('/api/operators');
    if (!res.ok) return [];
    const data = await res.json();
    return data.operators || [];
  } catch {
    return [];
  }
}
