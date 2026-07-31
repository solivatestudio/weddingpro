// Compat layer replacing @supabase/supabase-js with Neon Serverless API
export {
  getWeddingSettings,
  updateWeddingSettings,
  getAllGuests,
  getGuestById,
  addGuest,
  updateGuest,
  deleteGuest,
  addWish,
  getAllWishes,
  getGuestByInvitation,
  searchWhitelist,
  submitPublicRsvp,
  getAllOperators,
  defaultSettings,
} from './lib/api';

import { Wish } from './types';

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
