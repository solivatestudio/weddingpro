# WebNikah

WebNikah adalah aplikasi undangan pernikahan digital modern yang dibangun dengan React, Vite, TypeScript, dan Supabase. Aplikasi ini memungkinkan tamu melihat undangan online, mengisi RSVP, meninggalkan ucapan, serta admin mengelola tamu, daftar ucapan, dan proses check-in menggunakan QR code.

## Fitur Utama

- Tampilan undangan pernikahan yang elegan dan interaktif
- Form RSVP untuk konfirmasi kehadiran tamu
- Fitur ucapan dan doa restu dari tamu
- Dashboard admin untuk mengelola tamu, status kehadiran, dan pengaturan acara
- Scanner QR code untuk check-in tamu
- Integrasi real-time dengan Supabase
- Dukungan mode publik dan mode privat untuk undangan

## Teknologi yang Digunakan

- React 19
- Vite
- TypeScript
- Tailwind CSS
- Motion (animasi)
- Supabase
- Lucide React
- HTML5 QR Code

## Prerequisites

Pastikan perangkat Anda telah menginstal:

- Node.js 18+
- npm atau pnpm

## Instalasi

1. Clone repository ini
2. Masuk ke folder project
3. Install dependency

```bash
npm install
```

4. Salin file environment contoh

```bash
cp .env.example .env
```

5. Isi konfigurasi Supabase di file `.env`

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```

## Menjalankan Aplikasi

Development server:

```bash
npm run dev
```

Aplikasi akan berjalan di:

```bash
http://localhost:3000
```

## Build

Untuk membangun aplikasi untuk production:

```bash
npm run build
```

## Lint / Type Check

```bash
npm run lint
```

## Struktur Project

```text
src/
  components/       # Komponen UI seperti undangan, form RSVP, dashboard admin
  App.tsx           # Root aplikasi
  supabase.ts       # Integrasi Supabase dan seeding data
  types.ts          # Definisi tipe data
```

## Penggunaan Admin

Aplikasi ini memiliki fitur login admin dengan passcode default yang dapat diubah melalui dashboard admin atau data setting. Untuk operator, PIN operator juga dapat dibuat melalui dashboard admin.

## Catatan

- Data awal seperti pengaturan acara, tamu contoh, operator, dan ucapan awal akan di-seed ke Supabase saat aplikasi pertama kali dijalankan.
- Pastikan tabel yang dibutuhkan di Supabase sudah tersedia sesuai skema yang dipakai oleh aplikasi.

## Lisensi

Project ini dibuat untuk kebutuhan undangan digital dan dapat dikembangkan lebih lanjut sesuai kebutuhan.

