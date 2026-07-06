// Script to seed Supabase with initial data via REST API
// Run with: npx tsx scripts/seed-supabase.ts

const SUPABASE_URL = 'https://isfztdhflzszthcnlddo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzZnp0ZGhmbHpzenRoY25sZGRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMyNzYzNzAsImV4cCI6MjA5ODg1MjM3MH0.VxdAjNRLQ77Mub3WO4cDxpMEprRRDlsaB4ZdmH4Lmm0';

const headers = {
  'Content-Type': 'application/json',
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
  'Prefer': 'resolution=merge-duplicates',
};

async function upsert(table: string, data: unknown) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { ...headers, 'Prefer': 'resolution=merge-duplicates' },
    body: JSON.stringify(data),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`❌ Failed to upsert ${table}:`, text);
  } else {
    console.log(`✅ Seeded ${table}`);
  }
}

async function main() {
  console.log('🌱 Seeding Supabase database...\n');

  // 1. Settings
  await upsert('settings', {
    id: 'wedding',
    bride_name: 'Sinta Larasati, S.Kom.',
    bride_short: 'Sinta',
    bride_parents: 'Putri dari Bpk. Ir. H. Bambang Wijaya & Ibu Hj. Siti Aminah',
    groom_name: 'Rama Wijaya, S.T.',
    groom_short: 'Rama',
    groom_parents: 'Putra dari Bpk. Dr. H. Ahmad Sunaryo & Ibu Hj. Sri Rahayu',
    date: '2026-10-18',
    time: '10:00 - 13:00 WIB (Akad) & 13:00 - 17:00 WIB (Resepsi)',
    venue: 'Gedung Sasana Kriya, TMII',
    address: 'Jl. Raya Taman Mini, Jakarta Timur, DKI Jakarta',
    maps_url: 'https://maps.app.goo.gl/W5zZzKxK1W77TjH78',
    calendar_url: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Rama+and+Sinta&dates=20261018T030000Z/20261018T100000Z',
    gifts: [
      { id: 'gift-1', bankName: 'Bank BCA', accountNumber: '1234567890', accountHolder: 'Rama Wijaya' },
      { id: 'gift-2', bankName: 'Bank Mandiri', accountNumber: '9876543210', accountHolder: 'Sinta Larasati' },
      { id: 'gift-3', bankName: 'Alamat Kirim Kado', accountNumber: 'Jl. Melati Raya No. 45, Kebayoran Baru, Jakarta Selatan', accountHolder: 'Penerima Kado Fisik' },
    ],
    stories: [
      { id: 'story-1', year: '2021', title: 'Pertama Bertemu', description: 'Kami dipertemukan dalam satu tim proyek kolaborasi di kampus. Berawal dari diskusi tugas, obrolan kami berkembang menjadi obrolan hangat setiap harinya.' },
      { id: 'story-2', year: '2023', title: 'Menjalin Komitmen', description: 'Setelah menyelesaikan masa studi, kami memutuskan untuk berkomitmen melangkah bersama demi masa depan yang searah dan penuh harapan.' },
      { id: 'story-3', year: '2026', title: 'Lamaran & Pertunangan', description: 'Dengan restu kedua orang tua, kami mengikat janji suci pertunangan pada bulan Maret, sebagai langkah pasti menuju jenjang pernikahan.' },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=600',
    ],
    mode: 'private',
    admin_passcode: 'admin123',
  });

  // 2. Guests
  const guests = [
    { id: 'budi', name: 'Budi Santoso', role: 'VIP', allotted_seats: 2, status: 'Pending', actual_guests_count: 0, wishes: '', is_checked_in: false },
    { id: 'citra', name: 'Citra Lestari', role: 'VVIP', allotted_seats: 4, status: 'Pending', actual_guests_count: 0, wishes: '', is_checked_in: false },
    { id: 'denny', name: 'Denny Wijaya', role: 'Regular', allotted_seats: 1, status: 'Pending', actual_guests_count: 0, wishes: '', is_checked_in: false },
    { id: 'eka', name: 'Eka Saputra', role: 'Keluarga', allotted_seats: 5, status: 'Pending', actual_guests_count: 0, wishes: '', is_checked_in: false },
    { id: 'fitri', name: 'Fitri Handayani', role: 'Teman', allotted_seats: 2, status: 'Pending', actual_guests_count: 0, wishes: '', is_checked_in: false },
  ];
  await upsert('guests', guests);

  // 3. Operators
  const operators = [
    { id: 'op-1', name: 'Among Tamu Gate A', pin: '1234' },
    { id: 'op-2', name: 'Among Tamu Gate B', pin: '5678' },
  ];
  await upsert('operators', operators);

  // 4. Wishes
  const wishes = [
    { id: 'wish-1', name: 'Budi Santoso', text: 'Selamat menempuh hidup baru Rama & Sinta! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.', timestamp: new Date(Date.now() - 7200000).toISOString() },
    { id: 'wish-2', name: 'Citra Lestari', text: 'Happy wedding ya Rama dan Sinta! Lancar sampai hari H, bahagia dunia akhirat selamanyaaa! 🎉💍', timestamp: new Date(Date.now() - 3600000).toISOString() },
  ];
  await upsert('wishes', wishes);

  console.log('\n🎉 Database seeded successfully!');
}

main().catch(console.error);
