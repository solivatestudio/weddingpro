"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  getWeddingSettings,
  getAllGuests,
  defaultSettings,
} from "../../supabase";
import { Guest, WeddingSettings } from "../../types";
import AdminDashboard from "../../components/AdminDashboard";
import { KeyRound, Lock, UserCheck, ShieldAlert } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isOperatorOnly, setIsOperatorOnly] = useState(false);
  const [operatorName, setOperatorName] = useState("Administrator");

  const [settings, setSettings] = useState<WeddingSettings>(defaultSettings);
  const [allGuests, setAllGuests] = useState<Guest[]>([]);

  // Login form state
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    try {
      const [s, g] = await Promise.all([
        getWeddingSettings(),
        getAllGuests(),
      ]);
      setSettings(s);
      setAllGuests(g);
    } catch (err) {
      console.error("Gagal memuat data dashboard:", err);
    }
  };

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setIsLoggedIn(true);
            setIsOperatorOnly(!data.isAdmin);
            setOperatorName(data.session?.name || (data.isAdmin ? "Administrator" : "Panitia"));
            await loadDashboardData();
          }
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  // Polling data sync when logged in (every 5 seconds)
  useEffect(() => {
    if (!isLoggedIn) return;

    const interval = setInterval(() => {
      loadDashboardData();
    }, 5000);

    return () => clearInterval(interval);
  }, [isLoggedIn]);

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

      setIsLoggedIn(true);
      const isAdmin = data.session.role === "admin";
      setIsOperatorOnly(!isAdmin);
      setOperatorName(data.session.name || (isAdmin ? "Administrator" : "Panitia"));
      await loadDashboardData();
    } catch (err) {
      console.error(err);
      setLoginError(err instanceof Error ? err.message : "Login gagal.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setIsLoggedIn(false);
    setIsOperatorOnly(false);
    setOperatorName("Administrator");
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen frosted-bg flex flex-col items-center justify-center text-slate-800 space-y-4">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 border border-stone-300 rounded-full"></div>
          <div className="absolute inset-0 border border-t-[#aa8a55] rounded-full animate-spin"></div>
          <span className="font-serif text-sm font-semibold text-[#aa8a55]">W</span>
        </div>
        <p className="editorial-kicker animate-pulse">Memuat Dashboard...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen frosted-bg flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card-dense rounded-[32px] p-6 md:p-8 w-full max-w-sm space-y-6 shadow-2xl relative text-center border border-white/50"
        >
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-700 flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-serif font-bold text-rose-950">
              Akses Panitia Pernikahan
            </h3>
            <p className="text-[11px] text-rose-900/60">
              Silakan login untuk mengakses Dashboard Admin & QR Scanner.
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
                onClick={() => router.push("/")}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Ke Undangan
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
    );
  }

  return (
    <AdminDashboard
      settings={settings}
      allGuests={allGuests}
      onRefreshData={loadDashboardData}
      onLogout={handleLogout}
      isOperatorOnly={isOperatorOnly}
      operatorName={operatorName}
    />
  );
}
