import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  Search,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { Guest, WeddingSettings } from "../types";

interface CoverScreenProps {
  settings: WeddingSettings;
  guest: Guest | null;
  onOpenInvitation: (guestNameInput: string, guestIdFound: string) => void;
  allGuests: Guest[];
  onNavigateToAdmin: () => void;
}

export default function CoverScreen({
  settings,
  guest,
  onOpenInvitation,
  allGuests,
  onNavigateToAdmin,
}: CoverScreenProps) {
  const [nameInput, setNameInput] = useState("");
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [searchResults, setSearchResults] = useState<Guest[]>([]);
  const [showError, setShowError] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Pre-fill if guest came via URL param
  useEffect(() => {
    if (guest) {
      setSelectedGuest(guest);
      setNameInput(guest.name);
    }
  }, [guest]);

  // Live search against allGuests list
  useEffect(() => {
    if (
      settings.mode === "private" &&
      nameInput.trim().length > 1 &&
      !selectedGuest
    ) {
      const q = nameInput.toLowerCase();
      const filtered = allGuests.filter((g) =>
        g.name.toLowerCase().includes(q),
      );
      setSearchResults(filtered.slice(0, 6));
      setShowDropdown(filtered.length > 0);
    } else {
      setSearchResults([]);
      setShowDropdown(false);
    }
  }, [nameInput, allGuests, settings.mode, selectedGuest]);

  const handleSelectGuest = (g: Guest) => {
    setSelectedGuest(g);
    setNameInput(g.name);
    setSearchResults([]);
    setShowDropdown(false);
    setShowError(false);
  };

  const handleOpen = () => {
    if (settings.mode === "private") {
      if (guest) {
        // Pre-loaded from URL param
        onOpenInvitation(guest.name, guest.id);
      } else if (selectedGuest) {
        // Selected from dropdown
        onOpenInvitation(selectedGuest.name, selectedGuest.id);
      } else {
        // Try exact match fallback
        const exact = allGuests.find(
          (g) => g.name.toLowerCase().trim() === nameInput.toLowerCase().trim(),
        );
        if (exact) {
          onOpenInvitation(exact.name, exact.id);
        } else {
          setShowError(true);
        }
      }
    } else {
      // Public mode: any name accepted
      onOpenInvitation(nameInput.trim() || "Tamu Kehormatan", "");
    }
  };

  return (
    <div className="relative h-dvh overflow-hidden flex flex-col items-center justify-center gap-6 px-6 py-6 text-slate-800 select-none">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] pointer-events-none"></div>

      {/* Top Wedding Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-center z-10 shrink-0"
      >
        <span className="text-xs uppercase tracking-[0.3em] text-rose-800 font-bold">
          The Wedding Invitation
        </span>
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="glass-card rounded-[32px] p-7 md:p-10 flex flex-col justify-center items-center text-center relative overflow-hidden shadow-2xl border border-white/50 w-full max-w-md z-10 shrink-0"
      >
        {/* Monogram */}
        <div className="w-14 h-14 bg-rose-400 rounded-full flex items-center justify-center text-white font-serif text-lg mb-5 shadow-md shadow-rose-500/10 font-medium">
          {settings.groomShort[0]}
          {settings.brideShort[0]}
        </div>

        <p className="text-rose-800 font-serif italic text-lg mb-2">
          The Wedding of
        </p>
        <h1 className="text-4xl md:text-5xl font-serif text-slate-900 mb-3 font-medium">
          {settings.groomShort}{" "}
          <span className="text-rose-400 font-normal">&amp;</span>{" "}
          {settings.brideShort}
        </h1>

        <div className="w-12 h-[1px] bg-rose-300/60 my-4"></div>

        <p className="tracking-[0.2em] uppercase text-[10px] font-bold text-slate-500 mb-6">
          {new Date(settings.date).toLocaleDateString("id-ID", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        {/* Invitation Box */}
        <div className="w-full bg-white/40 backdrop-blur-md border border-white/50 rounded-[20px] p-5 md:p-6 shadow-lg max-w-sm">
          <p className="text-[10px] text-rose-800/70 uppercase tracking-widest font-bold mb-4">
            Undangan Spesial Untuk
          </p>

          {/* ── PRIVATE MODE: search from guest list ── */}
          {settings.mode === "private" && !guest ? (
            <div className="relative mb-4">
              <div
                className={`flex items-center border rounded-xl bg-white/30 backdrop-blur-sm transition-all ${
                  showError
                    ? "border-rose-400 ring-1 ring-rose-400"
                    : "border-white/60 focus-within:border-rose-400 focus-within:ring-1 focus-within:ring-rose-400"
                }`}
              >
                {selectedGuest ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-600 ml-3 shrink-0" />
                ) : (
                  <Search className="w-4 h-4 text-rose-700/60 ml-3 shrink-0" />
                )}
                <input
                  type="text"
                  placeholder="Cari nama Anda di daftar tamu..."
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setSelectedGuest(null);
                    setShowError(false);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleOpen()}
                  className="w-full bg-transparent px-3 py-3 text-sm outline-none text-slate-800 placeholder:text-rose-900/40"
                />
                {selectedGuest && (
                  <span className="mr-3 text-[9px] uppercase tracking-wider text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded font-bold shrink-0">
                    ✓ Terdaftar
                  </span>
                )}
              </div>

              {/* Autocomplete Dropdown */}
              <AnimatePresence>
                {showDropdown && searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-md border border-white/70 rounded-2xl shadow-2xl z-30 overflow-hidden text-left max-h-[40vh] overflow-y-auto"
                  >
                    {searchResults.map((g, idx) => (
                      <button
                        key={g.id}
                        onClick={() => handleSelectGuest(g)}
                        className={`w-full px-4 py-3 text-sm hover:bg-rose-500/5 transition-colors flex justify-between items-center text-left ${
                          idx < searchResults.length - 1
                            ? "border-b border-gray-100/80"
                            : ""
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {g.name}
                          </p>
                          <span
                            className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold ${
                              g.role === "VVIP"
                                ? "bg-amber-500/15 text-amber-700"
                                : g.role === "VIP"
                                  ? "bg-violet-500/15 text-violet-700"
                                  : g.role === "Keluarga"
                                    ? "bg-rose-500/15 text-rose-700"
                                    : "bg-slate-500/10 text-slate-600"
                            }`}
                          >
                            {g.role}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error: not found */}
              <AnimatePresence>
                {showError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 flex items-start gap-2 bg-rose-500/10 text-rose-800 border border-rose-200/50 p-3 rounded-xl text-xs text-left leading-relaxed"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>
                      Maaf, nama Anda belum terdaftar dalam daftar undangan
                      kami. Silakan hubungi pengantin atau panitia untuk
                      informasi lebih lanjut.
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : guest ? (
            /* ── URL pre-loaded guest ── */
            <div className="mb-4 py-2">
              <p className="text-xl font-medium text-slate-900 font-serif tracking-wide">
                {guest.name}
              </p>
              <span className="inline-block mt-2 text-[10px] tracking-widest uppercase bg-rose-500/10 text-rose-700 px-3 py-0.5 rounded-full font-bold">
                {guest.role}
              </span>
            </div>
          ) : (
            /* ── PUBLIC MODE: free-name input ── */
            <div className="mb-4">
              <input
                type="text"
                placeholder="Masukkan Nama Anda..."
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleOpen()}
                className="w-full text-center border border-white/60 rounded-xl bg-white/30 px-4 py-3 text-base outline-none text-slate-800 focus:bg-white/50 focus:border-rose-400 transition-all placeholder:text-slate-400 font-serif"
              />
            </div>
          )}

          {/* Open Button */}
          <button
            onClick={handleOpen}
            disabled={
              settings.mode === "private" &&
              !guest &&
              !selectedGuest &&
              nameInput.trim().length === 0
            }
            className="w-full py-3.5 px-6 rounded-xl bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-300 shadow-md shadow-slate-950/15 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Mail className="w-4 h-4 text-rose-300" />
            <span>Buka Undangan</span>
          </button>

          {/* Private mode hint */}
          {settings.mode === "private" && !guest && (
            <p className="mt-3 text-[10px] text-rose-900/40 text-center">
              Undangan ini hanya untuk tamu yang terdaftar
            </p>
          )}
        </div>
      </motion.div>

      {/* Footer + Admin shortcut */}
      <div className="flex flex-col items-center gap-4 z-10 shrink-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="text-center text-[10px] text-slate-500 tracking-wider max-w-xs leading-relaxed"
        >
          Mohon maaf bila ada kesalahan penulisan nama/gelar.
          <br />
          Dibuat dengan rasa hormat &amp; cinta.
        </motion.div>

        {/* Administrative backdoor shortcut for easy platform evaluation */}
        <div className="pt-4 border-t border-white/20 w-full max-w-xs">
          <button
            onClick={onNavigateToAdmin}
            className="px-4 py-2 rounded-xl bg-white/30 border border-white/60 text-slate-600 hover:bg-white/60 backdrop-blur-sm text-[10px] uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 mx-auto transition-all cursor-pointer"
          >
            <span>Masuk Dashboard Panitia</span>
            <ExternalLink className="w-3 h-3 text-rose-500" />
          </button>
        </div>
      </div>
    </div>
  );
}