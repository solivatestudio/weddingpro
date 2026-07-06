import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Download, RefreshCw, QrCode, Calendar, Info } from 'lucide-react';
import { Guest, WeddingSettings } from '../types';
import { addGuest, updateGuest, addWish } from '../supabase';

interface RSVPFormProps {
  settings: WeddingSettings;
  guest: Guest | null;
  onRsvped: (updatedGuest: Guest) => void;
}

export default function RSVPForm({ settings, guest, onRsvped }: RSVPFormProps) {
  const [status, setStatus] = useState<'Pending' | 'Attending' | 'Declined'>('Pending');
  const [guestCount, setGuestCount] = useState(1);
  const [wishesText, setWishesText] = useState('');
  const [guestName, setGuestName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedGuest, setSubmittedGuest] = useState<Guest | null>(null);

  // Load existing RSVP state if whitelisted guest is present
  useEffect(() => {
    if (guest) {
      setGuestName(guest.name);
      setStatus(guest.status);
      setGuestCount(guest.actualGuestsCount > 0 ? guest.actualGuestsCount : 1);
      setWishesText(guest.wishes || '');
      if (guest.status !== 'Pending') {
        setSubmittedGuest(guest);
      }
    }
  }, [guest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'Pending') {
      alert("Silakan pilih konfirmasi kehadiran Anda.");
      return;
    }

    setIsSubmitting(true);
    try {
      let finalGuest: Guest;

      if (guest && guest.id) {
        // Whitelisted Guest Flow (has a real Firestore ID)
        finalGuest = {
          ...guest,
          status,
          actualGuestsCount: status === 'Attending' ? guestCount : 0,
          wishes: wishesText,
        };
        await updateGuest(guest.id, finalGuest);
      } else {
        // Public Mode Guest Flow (no ID, or free-name mode guest)
        const guestId = 'gst-' + Math.random().toString(36).substring(2, 9);
        finalGuest = {
          id: guestId,
          name: (guest?.name || guestName.trim()) || 'Tamu Kehormatan',
          role: 'Regular',
          allottedSeats: 5, // Public guests have a soft cap of 5
          status,
          actualGuestsCount: status === 'Attending' ? guestCount : 0,
          wishes: wishesText,
          isCheckedIn: false,
        };
        await addGuest(finalGuest);
      }

      // Also add to global wishes collection if wishes exist
      if (wishesText.trim()) {
        const wishId = 'wish-' + Math.random().toString(36).substring(2, 9);
        await addWish({
          id: wishId,
          guestId: finalGuest.id,
          name: finalGuest.name,
          text: wishesText.trim(),
          timestamp: new Date().toISOString()
        });
      }

      setSubmittedGuest(finalGuest);
      onRsvped(finalGuest);
    } catch (error) {
      console.error("Gagal melakukan RSVP:", error);
      alert("Terjadi kesalahan. Silakan coba beberapa saat lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetRsvp = () => {
    setSubmittedGuest(null);
    setStatus('Pending');
  };

  const qrCodeUrl = submittedGuest 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${submittedGuest.id}&color=2c2c2c&bgcolor=ffffff`
    : '';

  return (
    <div className="w-full max-w-xl mx-auto glass-card rounded-[32px] p-6 md:p-8 shadow-2xl border border-white/50 text-slate-800 relative overflow-hidden">
      <AnimatePresence mode="wait">
        {!submittedGuest ? (
          // RSVP FORM SCREEN
          <motion.form
            key="rsvp-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-6 text-left"
          >
            <div className="text-center mb-6">
              <h3 className="text-2xl font-serif text-slate-900 mb-2 font-medium">Konfirmasi Kehadiran</h3>
              <p className="text-xs text-slate-500">Bantu kami mempersiapkan kenyamanan momen sakral ini</p>
            </div>

            {/* Guest Name input (only shown when no guest object exists at all) */}
            {!guest && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama lengkap Anda..."
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full border border-white/60 rounded-xl bg-white/30 px-4 py-3 text-sm outline-none text-slate-800 focus:bg-white/50 focus:border-rose-400 transition-all placeholder:text-slate-400"
                />
              </div>
            )}

            {guest && guest.id && (
              <div className="bg-rose-500/10 border border-rose-200/40 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900/80 leading-relaxed">
                  Halo <strong className="text-slate-900 font-bold">{guest.name}</strong>, nama Anda telah terdaftar di daftar tamu undangan khusus kami. Anda berhak mengonfirmasi kehadiran hingga <strong className="text-slate-900 font-bold">{guest.allottedSeats} Pax/Orang</strong>.
                </div>
              </div>
            )}

            {guest && !guest.id && (
              <div className="bg-rose-500/10 border border-rose-200/40 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900/80 leading-relaxed">
                  Selamat datang, <strong className="text-slate-900 font-bold">{guest.name}</strong>! Silakan isi konfirmasi kehadiran Anda di bawah ini.
                </div>
              </div>
            )}

            {/* Status Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Konfirmasi Kehadiran</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('Attending')}
                  className={`py-3.5 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    status === 'Attending'
                      ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/20'
                      : 'bg-white/40 border-white/60 text-slate-700 hover:border-rose-400 backdrop-blur-sm'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>Hadir</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('Declined')}
                  className={`py-3.5 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    status === 'Declined'
                      ? 'bg-slate-800 text-white border-slate-800 shadow-md shadow-slate-900/20'
                      : 'bg-white/40 border-white/60 text-slate-700 hover:border-rose-400 backdrop-blur-sm'
                  }`}
                >
                  <X className="w-4 h-4" />
                  <span>Tidak Hadir</span>
                </button>
              </div>
            </div>

            {/* Attendance Quota Dropdown (Only visible if attending) */}
            {status === 'Attending' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2 overflow-hidden"
              >
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Jumlah Tamu yang Hadir</label>
                <select
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full border border-white/60 rounded-xl bg-white/30 px-4 py-3.5 text-sm outline-none text-slate-800 focus:bg-white/50 focus:border-rose-400 transition-all"
                >
                  {Array.from({ length: guest ? guest.allottedSeats : 5 }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} Orang / Pax
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400">
                  *Batas maksimal kapasitas RSVP Anda adalah {guest ? guest.allottedSeats : 5} orang.
                </p>
              </motion.div>
            )}

            {/* Wishes Textarea */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pesan &amp; Ucapan Doa Restu</label>
              <textarea
                placeholder="Tulis ucapan selamat dan doa restu Anda untuk kedua mempelai di sini..."
                value={wishesText}
                onChange={(e) => setWishesText(e.target.value)}
                rows={4}
                className="w-full border border-white/60 rounded-xl bg-white/30 px-4 py-3.5 text-sm outline-none text-slate-800 focus:bg-white/50 focus:border-rose-400 transition-all resize-none placeholder:text-slate-400"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-300 shadow-md shadow-slate-950/15 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-rose-300" />
                  <span>Mengirim RSVP...</span>
                </>
              ) : (
                <span>Kirim Konfirmasi RSVP</span>
              )}
            </button>
          </motion.form>
        ) : (
          // E-TICKET & QR CODE DISPLAY SCREEN
          <motion.div
            key="e-ticket"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center space-y-6"
          >
            {/* Header Ticket design */}
            <div className="border-b border-dashed border-white/60 pb-5 relative">
              <div className="w-4 h-4 bg-rose-200/40 rounded-full absolute -bottom-2 -left-10 border-r border-white/20"></div>
              <div className="w-4 h-4 bg-rose-200/40 rounded-full absolute -bottom-2 -right-10 border-l border-white/20"></div>
              
              <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-700 flex items-center justify-center mx-auto mb-3 border border-rose-200/30">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-lg uppercase tracking-[0.2em] font-serif font-semibold text-slate-900">E-Ticket Undangan</h3>
              <p className="text-[10px] text-rose-800/60 mt-1 font-bold">THE WEDDING OF {settings.groomShort.toUpperCase()} &amp; {settings.brideShort.toUpperCase()}</p>
            </div>

            {/* Main Ticket body */}
            <div className="bg-white/50 backdrop-blur border border-white/60 rounded-2xl p-6 shadow-md max-w-xs mx-auto space-y-4">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Nama Tamu</p>
                <p className="text-base font-serif font-bold text-slate-950">{submittedGuest.name}</p>
                <span className="inline-block mt-1 text-[9px] uppercase tracking-wider bg-rose-500/10 text-rose-700 px-2.5 py-0.5 rounded font-bold">
                  {submittedGuest.role}
                </span>
              </div>

              {/* QR Image */}
              <div className="bg-white/60 p-4 rounded-xl border border-white inline-block">
                <img
                  src={qrCodeUrl}
                  alt="Check-in QR Code"
                  referrerPolicy="no-referrer"
                  className="w-44 h-44 mx-auto object-contain bg-white rounded-lg p-2 shadow-sm"
                />
              </div>

              {/* Details table */}
              <div className="grid grid-cols-2 gap-2 text-left pt-2 border-t border-white/60">
                <div>
                  <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Konfirmasi</p>
                  <p className="text-xs font-bold text-rose-700">
                    {submittedGuest.status === 'Attending' ? 'Hadir ✅' : 'Tidak Hadir ❌'}
                  </p>
                </div>
                {submittedGuest.status === 'Attending' && (
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Jumlah Tamu</p>
                    <p className="text-xs font-bold text-slate-800">{submittedGuest.actualGuestsCount} Orang / Pax</p>
                  </div>
                )}
              </div>
            </div>

            {/* Ticket Footer / Instructions */}
            <div className="space-y-4">
              <div className="bg-rose-500/10 border border-rose-200/40 rounded-xl p-4 text-xs text-rose-950 leading-relaxed text-left max-w-sm mx-auto flex gap-3">
                <Calendar className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-900 font-bold">Penting:</strong> Simpan QR Code ini (screenshot atau unduh). Tunjukkan ke petugas <em>among tamu</em> saat memasuki venue untuk proses check-in cepat.
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 justify-center max-w-sm mx-auto">
                <a
                  href={qrCodeUrl}
                  download={`QR_CheckIn_${submittedGuest.name}.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-900 text-slate-900 hover:bg-slate-900/5 font-bold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-wider text-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh QR Code</span>
                </a>
                <button
                  onClick={handleResetRsvp}
                  className="flex-1 py-3 px-4 rounded-xl bg-white/40 border border-white/60 hover:bg-white/60 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-wider cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Ubah RSVP Anda</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
