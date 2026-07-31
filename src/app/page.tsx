"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  getWeddingSettings,
  getAllWishes,
  getGuestByInvitation,
  searchWhitelist,
  defaultSettings,
} from "../supabase";

import { Guest, WeddingSettings, Wish } from "../types";
import CoverScreen from "../components/CoverScreen";
import InvitationView from "../components/InvitationView";
import {
  KeyRound,
  Lock,
  UserCheck,
  ShieldAlert,
} from "lucide-react";

const INVITATION_COOKIE_NAME = "webnikah_invitation_session";
const INVITATION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

type SavedInvitationSession = {
  isOpen: boolean;
  guestId?: string;
  guestName?: string;
};

const getCookie = (name: string) => {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : null;
};

const setCookie = (name: string, value: string, maxAge: number) => {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax`;
};

const deleteCookie = (name: string) => {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax`;
};

const readSavedInvitationSession = (): SavedInvitationSession | null => {
  const rawSession = getCookie(INVITATION_COOKIE_NAME);
  if (!rawSession) return null;

  try {
    const parsed = JSON.parse(rawSession) as SavedInvitationSession;
    return parsed.isOpen ? parsed : null;
  } catch {
    return null;
  }
};

const saveInvitationSession = (session: SavedInvitationSession) => {
  setCookie(
    INVITATION_COOKIE_NAME,
    JSON.stringify(session),
    INVITATION_COOKIE_MAX_AGE,
  );
};

function InvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState(true);
  const [isCover, setIsCover] = useState(true);

  // App data states
  const [settings, setSettings] = useState<WeddingSettings>(defaultSettings);
  const [guest, setGuest] = useState<Guest | null>(null);
  const [invitationToken, setInvitationToken] = useState<string | undefined>();
  const [allGuests, setAllGuests] = useState<Guest[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);

  // Admin Login Modal States
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    async function initApp() {
      try {
        const weddingSettings = await getWeddingSettings();
        setSettings(weddingSettings);

        const initialWishes = await getAllWishes();
        setWishes(initialWishes);

        const savedSession = readSavedInvitationSession();

        const inviteToken = searchParams.get("invite");
        const toNameParam = searchParams.get("to");

        if (inviteToken) {
          const invitedGuest = await getGuestByInvitation(inviteToken);
          if (invitedGuest) {
            setGuest(invitedGuest);
            setInvitationToken(inviteToken);
          }
        } else if (toNameParam) {
          setGuest({
            id: "temp-" + Math.random().toString(36).substring(2, 7),
            name: decodeURIComponent(toNameParam),
            role: "Regular",
            allottedSeats: 2,
            status: "Pending",
            actualGuestsCount: 0,
            wishes: "",
            isCheckedIn: false,
          });
        } else if (savedSession) {
          if (savedSession.guestName) {
            setGuest({
              id: "",
              name: savedSession.guestName,
              role: "Regular",
              allottedSeats: 5,
              status: "Pending",
              actualGuestsCount: 0,
              wishes: "",
              isCheckedIn: false,
            });
          }
        }

        if (savedSession?.isOpen) {
          setIsCover(false);
        }
      } catch (err) {
        console.error("Gagal memuat data awal:", err);
      } finally {
        setIsLoading(false);
      }
    }

    initApp();
  }, [searchParams]);

  const navigateToDashboard = () => {
    setShowLogin(true);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!email.trim() || !passcode) return;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password: passcode }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login gagal.");
      }

      setShowLogin(false);
      setPasscode("");
      setEmail("");
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setLoginError(err instanceof Error ? err.message : "Login gagal.");
    }
  };

  const handleOpenInvitation = (
    guestNameInput: string,
    guestIdFound: string,
  ) => {
    let guestToSave: Guest | null = guest;

    if (guestIdFound) {
      const matched = allGuests.find((g) => g.id === guestIdFound);
      if (matched) {
        guestToSave = matched;
        setGuest(matched);
        setInvitationToken(matched.invitationToken);
      }
    } else if (!guest) {
      guestToSave = {
        id: "",
        name: guestNameInput,
        role: "Regular",
        allottedSeats: 5,
        status: "Pending",
        actualGuestsCount: 0,
        wishes: "",
        isCheckedIn: false,
      };
      setGuest(guestToSave);
    }

    saveInvitationSession({
      isOpen: true,
      guestId: guestToSave?.id || undefined,
      guestName: guestToSave?.name || guestNameInput || undefined,
    });
    setIsCover(false);
  };

  const handleGuestSearch = useCallback(async (query: string) => {
    const results = await searchWhitelist(query);
    setAllGuests(results);
    return results;
  }, []);

  const handleBackToCover = () => {
    deleteCookie(INVITATION_COOKIE_NAME);
    setGuest(null);
    setIsCover(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen frosted-bg flex flex-col items-center justify-center text-slate-800 space-y-4 relative overflow-hidden">
        <div className="relative w-16 h-16 flex items-center justify-center z-10">
          <div className="absolute inset-0 border border-stone-300 rounded-full"></div>
          <div className="absolute inset-0 border border-t-[#aa8a55] rounded-full animate-spin"></div>
          <span className="font-serif text-sm font-semibold text-[#aa8a55]">W</span>
        </div>
        <p className="editorial-kicker animate-pulse z-10">
          Memuat Undangan Digital...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen frosted-bg relative overflow-hidden text-slate-800">
      {isCover ? (
        <CoverScreen
          settings={settings}
          guest={guest}
          onOpenInvitation={handleOpenInvitation}
          allGuests={allGuests}
          onSearchGuests={handleGuestSearch}
          onNavigateToAdmin={navigateToDashboard}
        />
      ) : (
        <InvitationView
          settings={settings}
          guest={guest}
          invitationToken={invitationToken}
          wishes={wishes}
          onRsvped={(updatedGuest) => setGuest(updatedGuest)}
          onNavigateToAdmin={navigateToDashboard}
          onBackToCover={handleBackToCover}
        />
      )}

      {/* LOGIN MODAL FOR ADMIN & OPERATORS */}
      <AnimatePresence>
        {showLogin && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card-dense rounded-[32px] p-6 md:p-8 w-full max-w-sm space-y-6 shadow-2xl relative text-center border border-white/50"
            >
              <button
                onClick={() => {
                  setShowLogin(false);
                  setLoginError(null);
                  setPasscode("");
                  setEmail("");
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold text-sm"
              >
                ✕
              </button>

              <div className="space-y-2">
                <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-700 flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-rose-950">
                  Akses Panitia Pernikahan
                </h3>
                <p className="text-[11px] text-rose-900/60">
                  Masuk dengan akun Supabase Auth yang telah diberi akses panitia.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-rose-800 uppercase tracking-widest flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-rose-700" />
                    <span>Email Admin / Kode Operator</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="admin@email.com atau op-abc123"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-white/40 rounded-xl bg-white/30 backdrop-blur px-4 py-3 text-xs outline-none text-slate-800 focus:bg-white/60 focus:border-rose-400/50 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-rose-800 uppercase tracking-widest flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-rose-700" />
                    <span>Password</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Password akun panitia"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full border border-white/40 rounded-xl bg-white/30 backdrop-blur px-4 py-3 text-xs outline-none text-slate-800 focus:bg-white/60 focus:border-rose-400/50 transition-all"
                  />
                </div>

                {loginError && (
                  <div className="p-3 bg-red-50 text-red-600 text-[10px] rounded-xl flex items-start gap-2 leading-relaxed">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLogin(false);
                      setLoginError(null);
                      setPasscode("");
                      setEmail("");
                    }}
                    className="flex-1 py-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-rose-500 text-white hover:bg-rose-600 text-xs font-semibold shadow-md shadow-rose-500/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Masuk</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen frosted-bg flex flex-col items-center justify-center text-slate-800 space-y-4">
          <div className="relative w-16 h-16 flex items-center justify-center z-10">
            <div className="absolute inset-0 border border-stone-300 rounded-full"></div>
            <div className="absolute inset-0 border border-t-[#aa8a55] rounded-full animate-spin"></div>
            <span className="font-serif text-sm font-semibold text-[#aa8a55]">W</span>
          </div>
        </div>
      }
    >
      <InvitationContent />
    </Suspense>
  );
}
