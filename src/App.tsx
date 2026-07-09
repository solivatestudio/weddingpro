import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  supabase,
  seedInitialData,
  getWeddingSettings,
  getAllGuests,
  getAllWishes,
  getAllOperators,
  defaultSettings,
} from "./supabase";
import { Guest, WeddingSettings, Wish, Operator } from "./types";
import CoverScreen from "./components/CoverScreen";
import InvitationView from "./components/InvitationView";
import AdminDashboard from "./components/AdminDashboard";
import {
  KeyRound,
  Lock,
  UserCheck,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";

const INVITATION_COOKIE_NAME = "webnikah_invitation_session";
const DASHBOARD_COOKIE_NAME = "webnikah_dashboard_session";
const INVITATION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const DASHBOARD_COOKIE_MAX_AGE = 60 * 60 * 12;

type SavedInvitationSession = {
  isOpen: boolean;
  guestId?: string;
  guestName?: string;
};

type SavedDashboardSession = {
  isLoggedIn: boolean;
  isOperatorOnly: boolean;
  operatorName: string;
};

const getCookie = (name: string) => {
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : null;
};

const setCookie = (name: string, value: string, maxAge: number) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax`;
};

const deleteCookie = (name: string) => {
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

const readSavedDashboardSession = (): SavedDashboardSession | null => {
  const rawSession = getCookie(DASHBOARD_COOKIE_NAME);
  if (!rawSession) return null;

  try {
    const parsed = JSON.parse(rawSession) as SavedDashboardSession;
    return parsed.isLoggedIn ? parsed : null;
  } catch {
    return null;
  }
};

const saveDashboardSession = (session: SavedDashboardSession) => {
  setCookie(
    DASHBOARD_COOKIE_NAME,
    JSON.stringify(session),
    DASHBOARD_COOKIE_MAX_AGE,
  );
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isCover, setIsCover] = useState(true);
  const [routePath, setRoutePath] = useState(window.location.pathname);
  const isDashboardRoute = routePath === "/dashboard";

  // App data states
  const [settings, setSettings] = useState<WeddingSettings>(defaultSettings);
  const [guest, setGuest] = useState<Guest | null>(null);
  const [allGuests, setAllGuests] = useState<Guest[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);

  // Admin Login States
  const [showLogin, setShowLogin] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Operator constraints
  const [isOperatorOnly, setIsOperatorOnly] = useState(false);
  const [operatorName, setOperatorName] = useState("Administrator");

  useEffect(() => {
    const handlePopState = () => setRoutePath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // 1. Initial Seeding and Database Loading
  useEffect(() => {
    async function initApp() {
      try {
        // Seed initial values if Firestore is empty
        await seedInitialData();

        // Fetch settings once
        const weddingSettings = await getWeddingSettings();
        setSettings(weddingSettings);

        // Fetch initial wishes
        const initialWishes = await getAllWishes();
        setWishes(initialWishes);

        // Fetch initial guests
        const initialGuests = await getAllGuests();
        setAllGuests(initialGuests);

        const savedSession = readSavedInvitationSession();
        const savedDashboardSession = readSavedDashboardSession();

        // Handle URL parameters for personalized guest greeting (?g=id or ?to=Name)
        const urlParams = new URLSearchParams(window.location.search);
        const guestIdParam = urlParams.get("g") || urlParams.get("code");
        const toNameParam = urlParams.get("to");

        if (guestIdParam) {
          const matchedGuest = initialGuests.find(
            (g) => g.id.toLowerCase() === guestIdParam.toLowerCase(),
          );
          if (matchedGuest) {
            setGuest(matchedGuest);
          }
        } else if (toNameParam) {
          // If a generic shareable name is passed, make a custom temporary guest for greeting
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
          if (savedSession.guestId) {
            const matchedSavedGuest = initialGuests.find(
              (g) => g.id === savedSession.guestId,
            );
            if (matchedSavedGuest) {
              setGuest(matchedSavedGuest);
            }
          } else if (savedSession.guestName) {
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

        if (window.location.pathname === "/dashboard") {
          if (savedDashboardSession) {
            setIsLoggedIn(true);
            setIsAdminMode(true);
            setIsOperatorOnly(savedDashboardSession.isOperatorOnly);
            setOperatorName(savedDashboardSession.operatorName);
          } else {
            setShowLogin(true);
          }
        }
      } catch (err) {
        console.error("Gagal memuat data awal:", err);
      } finally {
        setIsLoading(false);
      }
    }

    initApp();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    if (isDashboardRoute) {
      const savedDashboardSession = readSavedDashboardSession();
      if (!isLoggedIn && savedDashboardSession) {
        setIsLoggedIn(true);
        setIsAdminMode(true);
        setIsOperatorOnly(savedDashboardSession.isOperatorOnly);
        setOperatorName(savedDashboardSession.operatorName);
      } else if (!isLoggedIn) {
        setShowLogin(true);
      }
    } else {
      setShowLogin(false);
    }
  }, [isDashboardRoute, isLoading, isLoggedIn]);

  // 2. Real-time Listeners via Supabase Channels
  useEffect(() => {
    // Listen to guest table changes
    const guestsChannel = supabase
      .channel("realtime-guests")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "guests" },
        () => {
          // Re-fetch full list on any change
          getAllGuests().then((list) => {
            setAllGuests(list);
            // Update active guest if it was modified
            if (guest) {
              const updated = list.find((g) => g.id === guest.id);
              if (updated) setGuest(updated);
            }
          });
        },
      )
      .subscribe();

    // Listen to wishes table changes
    const wishesChannel = supabase
      .channel("realtime-wishes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wishes" },
        () => {
          getAllWishes().then(setWishes);
        },
      )
      .subscribe();

    // Listen to settings table changes
    const settingsChannel = supabase
      .channel("realtime-settings")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "settings" },
        () => {
          getWeddingSettings().then(setSettings);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(guestsChannel);
      supabase.removeChannel(wishesChannel);
      supabase.removeChannel(settingsChannel);
    };
  }, [guest]);

  const refreshData = async () => {
    try {
      const g = await getAllGuests();
      setAllGuests(g);
      const w = await getAllWishes();
      setWishes(w);
    } catch (err) {
      console.error(err);
    }
  };

  // 3. Handle Login Verification for Admin or Operators
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const enteredCode = passcode.trim();
    if (!enteredCode) return;

    try {
      // Check 1: Admin Passcode
      if (enteredCode === settings.adminPasscode) {
        setIsLoggedIn(true);
        setIsAdminMode(true);
        setIsOperatorOnly(false);
        setOperatorName("Administrator Main");
        saveDashboardSession({
          isLoggedIn: true,
          isOperatorOnly: false,
          operatorName: "Administrator Main",
        });
        setShowLogin(false);
        setPasscode("");
        return;
      }

      // Check 2: Operator PIN
      const operatorsList = await getAllOperators();
      const matchedOperator = operatorsList.find(
        (op) => op.pin === enteredCode,
      );

      if (matchedOperator) {
        setIsLoggedIn(true);
        setIsAdminMode(true);
        setIsOperatorOnly(true);
        setOperatorName(matchedOperator.name);
        saveDashboardSession({
          isLoggedIn: true,
          isOperatorOnly: true,
          operatorName: matchedOperator.name,
        });
        setShowLogin(false);
        setPasscode("");
        return;
      }

      setLoginError(
        "Passcode Admin atau PIN Operator salah. Silakan coba lagi.",
      );
    } catch (err) {
      console.error(err);
      setLoginError("Terjadi kesalahan sistem saat verifikasi.");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsAdminMode(false);
    setIsOperatorOnly(false);
    setOperatorName("Administrator");
    deleteCookie(DASHBOARD_COOKIE_NAME);
    window.history.pushState({}, "", "/");
    setRoutePath("/");
  };

  const navigateToDashboard = () => {
    if (window.location.pathname !== "/dashboard") {
      window.history.pushState({}, "", "/dashboard");
      setRoutePath("/dashboard");
    }
    setShowLogin(true);
  };

  // Cover opening handler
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
      }
    } else if (!guest) {
      // Public mode guest creation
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

  const handleBackToCover = () => {
    deleteCookie(INVITATION_COOKIE_NAME);
    setGuest(null);
    setIsCover(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Loading Screen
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

  // Admin Dashboard Mode
  if (isDashboardRoute && isLoggedIn && isAdminMode) {
    return (
      <AdminDashboard
        settings={settings}
        allGuests={allGuests}
        onRefreshData={refreshData}
        onLogout={handleLogout}
        isOperatorOnly={isOperatorOnly}
        operatorName={operatorName}
      />
    );
  }

  return (
    <div className="min-h-screen frosted-bg relative overflow-hidden text-slate-800">
      {/* Cover / Welcome view */}
      {isCover ? (
        <CoverScreen
          settings={settings}
          guest={guest}
          onOpenInvitation={handleOpenInvitation}
          allGuests={allGuests}
          onNavigateToAdmin={navigateToDashboard}
        />
      ) : (
        /* Actual Invitation scrollable page */
        <InvitationView
          settings={settings}
          guest={guest}
          wishes={wishes}
          onRsvped={(updatedGuest) => setGuest(updatedGuest)}
          onNavigateToAdmin={navigateToDashboard}
          onBackToCover={handleBackToCover}
        />
      )}

      {/* LOGIN MODAL BACKDOOR FOR ADMIN & OPERATORS */}
      <AnimatePresence>
        {showLogin && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card-dense rounded-[32px] p-6 md:p-8 w-full max-w-sm space-y-6 shadow-2xl relative text-center border border-white/50"
            >
              {/* Close Button */}
              <button
                onClick={() => {
                  setShowLogin(false);
                  setLoginError(null);
                  setPasscode("");
                  if (isDashboardRoute && !isLoggedIn) {
                    window.history.pushState({}, "", "/");
                    setRoutePath("/");
                  }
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
                  Masukkan Passcode Admin utama atau PIN Operator among tamu
                  Anda.
                </p>
              </div>

              <form
                onSubmit={handleLoginSubmit}
                className="space-y-4 text-left"
              >
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-rose-800 uppercase tracking-widest flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-rose-700" />
                    <span>Passcode / PIN</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Contoh: admin123 atau 1234..."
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
                      if (isDashboardRoute && !isLoggedIn) {
                        window.history.pushState({}, "", "/");
                        setRoutePath("/");
                      }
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
                    <span>Verifikasi</span>
                  </button>
                </div>
              </form>

              <div className="pt-2 border-t border-gray-50 text-[10px] text-gray-400 leading-relaxed text-left space-y-1">
                <p className="font-semibold text-gray-600">💡 Demo Hints:</p>
                <p>
                  • Passcode Admin:{" "}
                  <code className="bg-gray-100 px-1 py-0.5 rounded font-mono font-bold text-gray-700">
                    admin123
                  </code>
                </p>
                <p>
                  • PIN Operator:{" "}
                  <code className="bg-gray-100 px-1 py-0.5 rounded font-mono font-bold text-gray-700">
                    1234
                  </code>{" "}
                  atau{" "}
                  <code className="bg-gray-100 px-1 py-0.5 rounded font-mono font-bold text-gray-700">
                    5678
                  </code>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
