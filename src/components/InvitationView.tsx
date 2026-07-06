import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Volume2, VolumeX, Calendar, MapPin, Gift, Clock, 
  ChevronDown, Copy, Check, ExternalLink, Heart, Music
} from 'lucide-react';
import { Guest, WeddingSettings, Wish } from '../types';
import RSVPForm from './RSVPForm';
import WishesList from './WishesList';

interface InvitationViewProps {
  settings: WeddingSettings;
  guest: Guest | null;
  wishes: Wish[];
  onRsvped: (updatedGuest: Guest) => void;
  onNavigateToAdmin: () => void;
}

export default function InvitationView({ 
  settings, 
  guest, 
  wishes, 
  onRsvped, 
  onNavigateToAdmin 
}: InvitationViewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize and autoplay music (with browser interaction fallback)
  useEffect(() => {
    audioRef.current = new Audio('https://cdn.pixabay.com/audio/2026/04/21/audio_5156f39958.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0.4;
    
    // Auto-play attempt
    const playPromise = audioRef.current.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        setIsPlaying(true);
      }).catch(() => {
        console.log("Autoplay blocked by browser. User interaction required.");
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => console.log(err));
    }
    setIsPlaying(!isPlaying);
  };

  // Countdown timer calculation
  useEffect(() => {
    const weddingDate = new Date(`${settings.date}T10:00:00`).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = weddingDate - now;

      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [settings.date]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="text-slate-800 min-h-screen relative font-sans selection:bg-rose-500/10 overflow-x-hidden bg-transparent">
      
      {/* Floating Audio Toggle */}
      <button
        onClick={toggleMusic}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-white/40 backdrop-blur-md text-rose-700 shadow-xl hover:shadow-2xl hover:scale-105 border border-white/60 flex items-center justify-center transition-all duration-300 cursor-pointer"
      >
        {isPlaying ? (
          <div className="relative">
            <Volume2 className="w-5 h-5 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
          </div>
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </button>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-between px-6 py-16 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1920')] bg-cover bg-center opacity-10 filter sepia"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/30 via-transparent to-white/40 backdrop-blur-[2px]"></div>
        
        <div className="z-10 mt-12 space-y-3">
          <span className="text-[10px] uppercase tracking-[0.4em] text-rose-800 font-bold">Walimatul 'Ursy</span>
          <div className="w-8 h-[1px] bg-rose-300/60 mx-auto"></div>
        </div>

        <div className="z-10 max-w-xl space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2 }}
            className="text-6xl md:text-7xl font-serif font-extralight tracking-wide text-slate-900"
          >
            {settings.groomShort} <span className="font-light text-rose-400">&amp;</span> {settings.brideShort}
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="text-xs tracking-[0.25em] uppercase text-slate-500 font-bold"
          >
            SABTU, 18 OKTOBER 2026 • GEDUNG SASANA KRIYA
          </motion.p>
          
          {guest && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="inline-block px-6 py-3 glass-card border border-white/50 rounded-[24px] shadow-sm mt-4"
            >
              <p className="text-[10px] text-rose-800/60 uppercase tracking-widest font-bold">Kepada Yth. Saudara/i:</p>
              <p className="text-sm font-serif font-bold text-slate-950 mt-1">{guest.name}</p>
            </motion.div>
          )}
        </div>

        <div className="z-10 flex flex-col items-center gap-2 animate-bounce cursor-pointer mt-12">
          <span className="text-[9px] uppercase tracking-[0.3em] text-rose-800 font-bold">Scroll Down</span>
          <ChevronDown className="w-4 h-4 text-rose-500" />
        </div>
      </section>

      {/* Quran / Beautiful Quote Section */}
      <section className="py-20 px-6 max-w-4xl mx-auto text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-rose-100/10 font-serif text-[180px] select-none pointer-events-none font-extrabold z-0">
          💍
        </div>
        <div className="relative z-10 glass-card rounded-[32px] p-8 md:p-12 border border-white/50 shadow-lg max-w-2xl mx-auto space-y-6">
          <Heart className="w-8 h-8 text-rose-500 mx-auto animate-pulse" />
          <p className="text-sm font-serif italic text-slate-800 leading-relaxed max-w-lg mx-auto">
            &ldquo;Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berpikir.&rdquo;
          </p>
          <span className="inline-block text-xs tracking-wider text-rose-800 font-bold font-mono bg-rose-500/10 px-3 py-1 rounded-full">— Q.S. Ar-Rum: 21</span>
        </div>
      </section>

      {/* Profil Mempelai Section */}
      <section className="py-24 px-6 relative border-y border-white/40 bg-transparent">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-16">
          
          {/* Groom Profile */}
          <div className="flex-1 text-center md:text-right space-y-4">
            <div className="w-40 h-40 rounded-full mx-auto md:mr-0 border-4 border-white overflow-hidden shadow-xl shadow-rose-950/5">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400" 
                alt={settings.groomName} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover filter sepia-[20%]"
              />
            </div>
            <h3 className="text-2xl font-serif text-slate-900 font-semibold">{settings.groomName}</h3>
            <p className="text-xs tracking-[0.1em] text-rose-700 font-bold uppercase">{settings.groomShort}</p>
            <p className="text-xs text-slate-500 leading-relaxed">{settings.groomParents}</p>
          </div>

          {/* Central Heart separator */}
          <div className="flex flex-col items-center gap-2 text-rose-400">
            <div className="w-[1px] h-12 bg-rose-300/40"></div>
            <span className="font-serif text-3xl font-light italic text-rose-500">&amp;</span>
            <div className="w-[1px] h-12 bg-rose-300/40"></div>
          </div>

          {/* Bride Profile */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="w-40 h-40 rounded-full mx-auto md:ml-0 border-4 border-white overflow-hidden shadow-xl shadow-rose-950/5">
              <img 
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400" 
                alt={settings.brideName} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover filter sepia-[20%]"
              />
            </div>
            <h3 className="text-2xl font-serif text-slate-900 font-semibold">{settings.brideName}</h3>
            <p className="text-xs tracking-[0.1em] text-rose-700 font-bold uppercase">{settings.brideShort}</p>
            <p className="text-xs text-slate-500 leading-relaxed">{settings.brideParents}</p>
          </div>

        </div>
      </section>

      {/* Love Story / Timeline (Optional but highly recommended) */}
      {settings.stories && settings.stories.length > 0 && (
        <section className="py-24 px-6 max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] text-rose-800 font-bold">Love Journey</span>
            <h2 className="text-3xl font-serif text-slate-900 mt-2 font-medium">Kisah Kasih Kami</h2>
            <p className="text-xs text-slate-500 mt-1">Sederet cerita perjalanan cinta kami hingga ke pelaminan</p>
          </div>

          <div className="relative border-l border-white/50 pl-8 space-y-12">
            {settings.stories.map((story) => (
              <div key={story.id} className="relative">
                {/* Timeline dot */}
                <div className="absolute -left-[44px] top-1.5 w-7 h-7 rounded-full bg-rose-500 border-2 border-white flex items-center justify-center text-[10px] text-white shadow-md font-mono font-bold">
                  ♥
                </div>
                
                <div className="space-y-2">
                  <span className="inline-block px-3 py-1 bg-rose-500/10 text-rose-700 rounded-lg text-xs font-bold font-mono">{story.year}</span>
                  <h4 className="text-lg font-serif font-bold text-slate-950">{story.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed glass-card border border-white/50 p-5 rounded-2xl shadow-sm">{story.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Event Details Section */}
      <section className="py-24 px-6 bg-transparent border-y border-white/40 relative">
        <div className="max-w-4xl mx-auto space-y-16">
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-[0.3em] text-rose-800 font-bold">The Celebration</span>
            <h2 className="text-3xl font-serif text-slate-900 mt-2 font-medium">Waktu &amp; Tempat Acara</h2>
            <p className="text-xs text-slate-500 mt-1">Kami sangat berharap kehadiran Bapak/Ibu/Saudara/i</p>
          </div>

          {/* Countdown Timer */}
          <div className="grid grid-cols-4 gap-3 max-w-md mx-auto text-center">
            {[
              { label: 'Hari', val: timeLeft.days },
              { label: 'Jam', val: timeLeft.hours },
              { label: 'Menit', val: timeLeft.minutes },
              { label: 'Detik', val: timeLeft.seconds }
            ].map((t, idx) => (
              <div key={idx} className="bg-white/75 backdrop-blur-md border border-white/60 rounded-2xl p-4 shadow-md">
                <p className="text-2xl md:text-3xl font-serif font-bold text-rose-700">{t.val.toString().padStart(2, '0')}</p>
                <p className="text-[9px] uppercase tracking-widest text-slate-500 mt-1 font-bold">{t.label}</p>
              </div>
            ))}
          </div>

          {/* Event Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Card 1: Akad Nikah */}
            <div className="glass-card border border-white/50 rounded-[32px] p-8 text-center space-y-4 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/10 rounded-bl-full flex items-center justify-center text-xs">💍</div>
              <h4 className="text-xl font-serif font-semibold text-slate-900">Akad Nikah</h4>
              <div className="w-8 h-[1px] bg-rose-300/60 mx-auto"></div>
              
              <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                <div className="flex items-center justify-center gap-1.5 text-slate-800 font-bold">
                  <Calendar className="w-4 h-4 text-rose-500" />
                  <span>Minggu, 18 Oktober 2026</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-slate-800 font-bold">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span>Pukul 10:00 - 12:00 WIB</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 mt-3 text-center">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-semibold text-slate-800">{settings.venue}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 px-4">{settings.address}</p>
              </div>
            </div>

            {/* Card 2: Resepsi Pernikahan */}
            <div className="glass-card border border-white/50 rounded-[32px] p-8 text-center space-y-4 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/10 rounded-bl-full flex items-center justify-center text-xs">🥂</div>
              <h4 className="text-xl font-serif font-semibold text-slate-900">Resepsi Pernikahan</h4>
              <div className="w-8 h-[1px] bg-rose-300/60 mx-auto"></div>

              <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                <div className="flex items-center justify-center gap-1.5 text-slate-800 font-bold">
                  <Calendar className="w-4 h-4 text-rose-500" />
                  <span>Minggu, 18 Oktober 2026</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-slate-800 font-bold">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span>Pukul 13:00 - 17:00 WIB</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 mt-3 text-center">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-semibold text-slate-800">{settings.venue}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 px-4">{settings.address}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3.5 px-6 rounded-full bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-slate-950/15"
            >
              <MapPin className="w-4 h-4 text-rose-300" />
              <span>Buka Google Maps</span>
            </a>
            <a
              href={settings.calendarUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3.5 px-6 rounded-full bg-white/40 border border-white/60 hover:bg-white/70 text-slate-800 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all backdrop-blur-sm shadow-sm"
            >
              <Calendar className="w-4 h-4 text-rose-700" />
              <span>Tambahkan ke Kalender</span>
            </a>
          </div>

        </div>
      </section>

      {/* Photo Gallery Section */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-[10px] uppercase tracking-[0.3em] text-rose-800 font-bold">Moments of Love</span>
          <h2 className="text-3xl font-serif text-slate-900 mt-2 font-medium">Galeri Pre-wedding</h2>
          <p className="text-xs text-slate-500 mt-1">Tangkapan cinta dan senyum kami sebelum bersatu</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {settings.gallery.map((img, i) => (
            <div 
              key={i} 
              onClick={() => setActivePhoto(img)}
              className="group aspect-[3/4] overflow-hidden rounded-2xl border border-white/50 shadow-md cursor-pointer relative"
            >
              <img 
                src={img} 
                alt="Gallery" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 filter sepia-[10%] group-hover:sepia-0" 
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs backdrop-blur-[2px]">
                Zoom In
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <img 
            src={activePhoto} 
            alt="Expanded gallery" 
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl border border-white/20" 
          />
        </div>
      )}

      {/* RSVP Section */}
      <section id="rsvp-section" className="py-24 px-6 bg-transparent border-y border-white/40 relative">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          <RSVPForm settings={settings} guest={guest} onRsvped={onRsvped} />
        </div>
      </section>

      {/* Digital Gift / Wedding Gift */}
      <section className="py-24 px-6 bg-transparent relative">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-[0.3em] text-rose-800 font-bold">Wedding Gift</span>
            <h2 className="text-3xl font-serif text-slate-900 mt-2 font-medium">Kado Digital</h2>
            <p className="text-xs text-slate-500 mt-1">Bagi Anda yang ingin mengirimkan ucapan syukur berupa kado digital</p>
          </div>

          {/* Bank Transfers */}
          {settings.gifts.filter(g => g.type === 'bank' || !g.type).length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-500/15 flex items-center justify-center">
                  <span className="text-xs">🏦</span>
                </div>
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-blue-800">Transfer Bank</h3>
                <div className="flex-1 h-px bg-blue-200/50"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {settings.gifts.filter(g => g.type === 'bank' || !g.type).map((gift) => (
                  <div key={gift.id} className="glass-card border border-blue-100/60 rounded-[28px] p-6 shadow-lg flex flex-col justify-between items-center text-center space-y-4 hover:shadow-xl transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-700 flex items-center justify-center text-xl font-bold font-serif">
                      🏦
                    </div>
                    <div>
                      <h4 className="text-[10px] text-blue-500/80 uppercase tracking-widest font-bold font-mono">{gift.bankName}</h4>
                      <p className="text-xl font-mono font-bold text-slate-950 mt-1 tracking-wider">{gift.accountNumber}</p>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">a.n. {gift.accountHolder}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(gift.accountNumber, gift.id)}
                      className="py-2.5 px-4 w-full rounded-xl border border-blue-200/60 bg-blue-50/40 text-xs text-blue-800 font-bold flex items-center justify-center gap-1.5 hover:bg-blue-100/60 backdrop-blur-sm transition-all cursor-pointer"
                    >
                      {copiedId === gift.id ? (
                        <><Check className="w-3.5 h-3.5 text-emerald-600 animate-bounce" /><span className="text-emerald-700">Salin Berhasil!</span></>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" /><span>Salin Nomor Rekening</span></>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* E-Wallets */}
          {settings.gifts.filter(g => g.type === 'ewallet').length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                  <span className="text-xs">💳</span>
                </div>
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">Dompet Digital</h3>
                <div className="flex-1 h-px bg-emerald-200/50"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {settings.gifts.filter(g => g.type === 'ewallet').map((gift) => {
                  const walletStyle: Record<string, { bg: string; text: string; border: string; emoji: string }> = {
                    'gopay':  { bg: 'bg-[#00AED6]/10', text: 'text-[#00AED6]', border: 'border-[#00AED6]/20', emoji: '🟦' },
                    'ovo':    { bg: 'bg-[#4C3494]/10', text: 'text-[#4C3494]', border: 'border-[#4C3494]/20', emoji: '🟣' },
                    'dana':   { bg: 'bg-[#118EEA]/10', text: 'text-[#118EEA]', border: 'border-[#118EEA]/20', emoji: '🔵' },
                    'shopeepay': { bg: 'bg-orange-500/10', text: 'text-orange-600', border: 'border-orange-200/50', emoji: '🟠' },
                    'linkaja':   { bg: 'bg-red-500/10',    text: 'text-red-600',    border: 'border-red-200/50',    emoji: '🔴' },
                  };
                  const key = gift.bankName.toLowerCase().replace(/\s/g, '');
                  const style = walletStyle[key] ?? { bg: 'bg-emerald-500/10', text: 'text-emerald-700', border: 'border-emerald-200/50', emoji: '💳' };
                  return (
                    <div key={gift.id} className={`glass-card border ${style.border} rounded-[28px] p-6 shadow-lg flex flex-col justify-between items-center text-center space-y-4 hover:shadow-xl transition-all`}>
                      <div className={`w-12 h-12 rounded-2xl ${style.bg} flex items-center justify-center text-2xl`}>
                        {style.emoji}
                      </div>
                      <div>
                        <h4 className={`text-sm font-black tracking-tight ${style.text}`}>{gift.bankName}</h4>
                        <p className="text-base font-mono font-bold text-slate-950 mt-1">{gift.accountNumber}</p>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium">a.n. {gift.accountHolder}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(gift.accountNumber, gift.id)}
                        className={`py-2.5 px-4 w-full rounded-xl border ${style.border} ${style.bg} text-xs ${style.text} font-bold flex items-center justify-center gap-1.5 hover:opacity-80 backdrop-blur-sm transition-all cursor-pointer`}
                      >
                        {copiedId === gift.id ? (
                          <><Check className="w-3.5 h-3.5 text-emerald-600 animate-bounce" /><span className="text-emerald-700">Salin Berhasil!</span></>
                        ) : (
                          <><Copy className="w-3.5 h-3.5" /><span>Salin Nomor</span></>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Physical Address */}
          {settings.gifts.filter(g => g.type === 'address').length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-500/15 flex items-center justify-center">
                  <span className="text-xs">📦</span>
                </div>
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-amber-800">Pengiriman Fisik</h3>
                <div className="flex-1 h-px bg-amber-200/50"></div>
              </div>
              {settings.gifts.filter(g => g.type === 'address').map((gift) => (
                <div key={gift.id} className="glass-card border border-amber-100/60 rounded-[28px] p-6 shadow-lg flex flex-col md:flex-row items-center gap-5 hover:shadow-xl transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-2xl shrink-0">📦</div>
                  <div className="flex-1 text-center md:text-left">
                    <h4 className="text-[10px] text-amber-700/70 uppercase tracking-widest font-bold font-mono">{gift.bankName}</h4>
                    <p className="text-sm font-medium text-slate-800 mt-1 leading-relaxed">{gift.accountNumber}</p>
                    <p className="text-xs text-slate-500 mt-0.5">UP: {gift.accountHolder}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(gift.accountNumber, gift.id)}
                    className="py-2.5 px-5 rounded-xl border border-amber-200/60 bg-amber-50/40 text-xs text-amber-800 font-bold flex items-center justify-center gap-1.5 hover:bg-amber-100/60 transition-all cursor-pointer shrink-0"
                  >
                    {copiedId === gift.id ? (
                      <><Check className="w-3.5 h-3.5 text-emerald-600 animate-bounce" /><span className="text-emerald-700">Disalin!</span></>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /><span>Salin Alamat</span></>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* Wall of Wishes Section */}
      <section className="py-24 px-6 bg-transparent border-t border-white/30">
        <WishesList wishes={wishes} />
      </section>

      {/* Elegant Footer with Admin Dashboard link */}
      <footer className="py-16 px-6 bg-transparent border-t border-white/30 text-center space-y-4">
        <div className="flex justify-center items-center gap-1.5 text-rose-700 text-xl font-serif font-bold">
          <span>{settings.groomShort}</span>
          <span className="text-xs text-rose-500 animate-pulse">♥</span>
          <span>{settings.brideShort}</span>
        </div>
        <p className="text-[10px] text-slate-500 tracking-wider">
          Terima kasih atas segala doa restu &amp; dukungan Anda.<br />
          © 2026 - Digital Wedding Invitation. All rights reserved.
        </p>

        {/* Administrative backdoor shortcut for easy platform evaluation */}
        <div className="pt-6 border-t border-white/20 max-w-xs mx-auto">
          <button
            onClick={onNavigateToAdmin}
            className="px-4 py-2 rounded-xl bg-white/30 border border-white/60 text-slate-600 hover:bg-white/60 backdrop-blur-sm text-[10px] uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 mx-auto transition-all cursor-pointer"
          >
            <span>Masuk Dashboard Panitia</span>
            <ExternalLink className="w-3 h-3 text-rose-500" />
          </button>
        </div>
      </footer>

    </div>
  );
}
