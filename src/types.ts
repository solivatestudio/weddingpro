export interface GiftAccount {
  id: string;
  type: 'bank' | 'ewallet' | 'address'; // bank = rekening, ewallet = dompet digital, address = alamat fisik
  bankName: string;   // Nama bank atau nama e-wallet (GoPay, OVO, Dana, dll)
  accountNumber: string; // Nomor rekening / nomor HP / alamat pengiriman
  accountHolder: string; // Nama pemilik
  qrImageUrl?: string;   // Optional QR code image URL
}

export interface StoryEvent {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface WeddingSettings {
  brideName: string;
  brideShort: string;
  brideParents: string;
  groomName: string;
  groomShort: string;
  groomParents: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:00 - Selesai"
  venue: string; // e.g. "Gedung Sasana Kriya"
  address: string; // Full address
  mapsUrl: string; // Google Maps link
  calendarUrl: string; // Google Calendar or custom calendar link
  gifts: GiftAccount[];
  stories: StoryEvent[];
  gallery: string[]; // List of photo URLs
  mode: 'public' | 'private';
  adminPasscode: string; // Code to access admin dashboard
}

export interface Guest {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role: 'VVIP' | 'VIP' | 'Regular' | 'Keluarga' | 'Teman';
  allottedSeats: number; // max number of guest count allowed to RSVP
  status: 'Pending' | 'Attending' | 'Declined';
  actualGuestsCount: number; // RSVP'd guests count
  wishes: string;
  isCheckedIn: boolean;
  checkInTime?: string; // ISO string
  operatorName?: string; // operator who checked this guest in
  invitationToken?: string; // only returned by the constrained whitelist-search RPC
}

export interface Wish {
  id: string;
  guestId?: string;
  name: string;
  text: string;
  timestamp: string; // ISO string
}

export interface Operator {
  id: string;
  name: string;
  pin: string; // PIN code for login
}
