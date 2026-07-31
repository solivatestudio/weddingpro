"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, QrCode, Shield, Settings, BarChart2, Search, Filter, 
  UserPlus, CheckCircle2, XCircle, Trash2, Camera, LogOut, Check,
  AlertTriangle, Upload, Download, RefreshCw, Key, Info, HelpCircle, Plus
} from 'lucide-react';
import { Guest, GiftAccount, WeddingSettings, Operator } from '../types';
import { 
  updateWeddingSettings, getAllGuests, addGuest, updateGuest, 
  deleteGuest, getAllOperators
} from '../supabase';
import { Html5Qrcode } from 'html5-qrcode';

// ─── AddGiftForm sub-component ───────────────────────────────────────────────
function AddGiftForm({ onAdd }: { onAdd: (gift: GiftAccount) => void }) {
  const [type, setType] = useState<'bank' | 'ewallet' | 'address'>('bank');
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState('');

  const EWALLET_PRESETS = ['GoPay', 'OVO', 'Dana', 'ShopeePay', 'LinkAja', 'Qris'];

  const typeConfig = {
    bank:    { label: '🏦 Rekening Bank',     namePlaceholder: 'Bank BCA / Mandiri / BRI...', numberLabel: 'Nomor Rekening', numberPlaceholder: '1234567890' },
    ewallet: { label: '💳 Dompet Digital',    namePlaceholder: 'GoPay / OVO / Dana...', numberLabel: 'Nomor HP / ID',   numberPlaceholder: '08xxxxxxxxxx' },
    address: { label: '📦 Alamat Pengiriman', namePlaceholder: 'Kirim Kado Fisik',      numberLabel: 'Alamat Lengkap',   numberPlaceholder: 'Jl. ..., Kota, Provinsi' },
  };

  const handleAdd = () => {
    if (!name.trim() || !number.trim() || !holder.trim()) return;
    onAdd({
      id: 'gift-' + Math.random().toString(36).substring(2, 7),
      type,
      bankName: name.trim(),
      accountNumber: number.trim(),
      accountHolder: holder.trim(),
    });
    setName('');
    setNumber('');
    setHolder('');
  };

  return (
    <div className="border border-dashed border-gray-200 rounded-2xl p-4 space-y-3 bg-gray-50/50">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">+ Tambah Kado Baru</p>

      {/* Type Selector */}
      <div className="grid grid-cols-3 gap-1.5">
        {(['bank', 'ewallet', 'address'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => { setType(t); setName(''); }}
            className={`py-2 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              type === t
                ? t === 'bank'    ? 'bg-blue-500 text-white shadow-sm'
                : t === 'ewallet' ? 'bg-emerald-500 text-white shadow-sm'
                                  : 'bg-amber-500 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {typeConfig[t].label}
          </button>
        ))}
      </div>

      {/* E-wallet quick preset buttons */}
      {type === 'ewallet' && (
        <div className="flex flex-wrap gap-1.5">
          {EWALLET_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setName(preset)}
              className={`text-[10px] px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-all ${
                name === preset
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      )}

      {/* Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="space-y-1">
          <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama {type === 'bank' ? 'Bank' : type === 'ewallet' ? 'E-Wallet' : 'Label'}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={typeConfig[type].namePlaceholder}
            className="w-full border border-gray-200 rounded-xl bg-white px-3 py-2 text-xs outline-none text-gray-800 focus:border-[#C5A880] transition-all"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{typeConfig[type].numberLabel}</label>
          <input
            type="text"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder={typeConfig[type].numberPlaceholder}
            className="w-full border border-gray-200 rounded-xl bg-white px-3 py-2 text-xs outline-none text-gray-800 focus:border-[#C5A880] transition-all"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama Pemilik</label>
          <input
            type="text"
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            placeholder="Nama pemilik rekening..."
            className="w-full border border-gray-200 rounded-xl bg-white px-3 py-2 text-xs outline-none text-gray-800 focus:border-[#C5A880] transition-all"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={!name.trim() || !number.trim() || !holder.trim()}
        className="w-full py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Tambahkan ke Daftar Kado</span>
      </button>
    </div>
  );
}

// ─── AddGalleryForm sub-component ───────────────────────────────────────────
function AddGalleryForm({ onAdd }: { onAdd: (url: string) => void }) {
  const [url, setUrl] = useState('');

  const handleAdd = () => {
    if (!url.trim()) return;
    onAdd(url.trim());
    setUrl('');
  };

  return (
    <div className="border border-dashed border-gray-200 rounded-2xl p-4 space-y-3 bg-gray-50/50">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">+ Tambah URL Foto Baru</p>
      <div className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://images.unsplash.com/... atau /gallery/foto1.jpg"
          className="flex-1 border border-gray-200 rounded-xl bg-white px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:border-[#C5A880] transition-all"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!url.trim()}
          className="px-4 py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Foto</span>
        </button>
      </div>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

interface AdminDashboardProps {
  settings: WeddingSettings;
  allGuests: Guest[];
  onRefreshData: () => void;
  onLogout: () => void;
  isOperatorOnly?: boolean;
  operatorName?: string;
}

export default function AdminDashboard({ 
  settings, 
  allGuests, 
  onRefreshData, 
  onLogout,
  isOperatorOnly = false,
  operatorName = 'Administrator'
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'guests' | 'scanner' | 'operators' | 'settings'>('overview');
  
  // Whitelist / Guest List State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Attending' | 'Declined' | 'Pending'>('all');
  const [checkInFilter, setCheckInFilter] = useState<'all' | 'CheckedIn' | 'NotCheckedIn'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // New Guest Input Form
  const [newGuestId, setNewGuestId] = useState('');
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestRole, setNewGuestRole] = useState<'VVIP' | 'VIP' | 'Regular' | 'Keluarga' | 'Teman'>('Regular');
  const [newGuestSeats, setNewGuestSeats] = useState(2);

  // Bulk Import State
  const [bulkText, setBulkText] = useState('');

  // Scanner State
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scannedGuest, setScannedGuest] = useState<Guest | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'qr-reader-container';

  // Settings State
  const [formSettings, setFormSettings] = useState<WeddingSettings>(settings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Operator state
  const [operators, setOperators] = useState<Operator[]>([]);
  const [newOpName, setNewOpName] = useState('');
  const [newOpPin, setNewOpPin] = useState('');

  // Copy helper
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Default to scanner if Operator
  useEffect(() => {
    if (isOperatorOnly) {
      setActiveTab('scanner');
    }
  }, [isOperatorOnly]);

  // Load operators on mount
  useEffect(() => {
    if (!isOperatorOnly) {
      getAllOperators().then(setOperators);
    }
  }, [isOperatorOnly]);

  // Handle active settings
  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  // Clean up scanner on unmount or tab change
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [activeTab]);

  // QR Scanning Logic
  const startScanner = async () => {
    setScanResult(null);
    setScanError(null);
    setScannedGuest(null);
    setIsScanning(true);

    setTimeout(() => {
      try {
        const html5QrCode = new Html5Qrcode(scannerContainerId);
        scannerRef.current = html5QrCode;
        
        html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          async (decodedText) => {
            // Success
            setScanResult(decodedText);
            stopScanner();
            await handleCheckIn(decodedText);
          },
          (errorMessage) => {
            // Verbose debug scanning errors, ignore them
          }
        ).catch(err => {
          console.error("Gagal memulai kamera:", err);
          setScanError("Kamera tidak dapat diakses atau sedang digunakan aplikasi lain.");
          setIsScanning(false);
        });
      } catch (err) {
        console.error(err);
        setScanError("Terjadi error saat menginisialisasi kamera.");
        setIsScanning(false);
      }
    }, 300);
  };

  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().then(() => {
        setIsScanning(false);
        scannerRef.current = null;
      }).catch(err => console.error("Error stopping scanner", err));
    } else {
      setIsScanning(false);
    }
  };

  const handleCheckIn = async (guestId: string) => {
    try {
      const match = allGuests.find(g => g.id.toLowerCase() === guestId.toLowerCase());
      if (match) {
        if (match.isCheckedIn) {
          setScannedGuest(match);
          setScanError(`Tamu "${match.name}" sudah pernah melakukan check-in sebelumnya!`);
          return;
        }

        const updated: Guest = {
          ...match,
          isCheckedIn: true,
          checkInTime: new Date().toISOString(),
          operatorName: operatorName
        };

        await updateGuest(match.id, updated);
        setScannedGuest(updated);
        onRefreshData(); // Refresh list inside layout
      } else {
        setScanError(`Kode QR tidak terdaftar! Tamu dengan ID "${guestId}" tidak ditemukan di Whitelist.`);
      }
    } catch (err) {
      console.error(err);
      setScanError("Gagal memproses check-in database.");
    }
  };

  // Manual check-in toggle from list
  const toggleManualCheckIn = async (g: Guest) => {
    const updated: Guest = {
      ...g,
      isCheckedIn: !g.isCheckedIn,
      checkInTime: !g.isCheckedIn ? new Date().toISOString() : undefined,
      operatorName: !g.isCheckedIn ? operatorName : undefined
    };
    await updateGuest(g.id, updated);
    onRefreshData();
  };

  // CRUD Operators
  const handleAddOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOpName || !/^\d{6,12}$/.test(newOpPin)) return;
    
    const id = 'op-' + Math.random().toString(36).substring(2, 9);
    const res = await fetch('/api/operators', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', operatorCode: id, name: newOpName, pin: newOpPin }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menambahkan operator.');
    setOperators(prev => [...prev, { id, name: newOpName, pin: '' }]);
    setNewOpName('');
    setNewOpPin('');
  };

  const handleDeleteOperator = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus operator ini?")) {
      try {
        const res = await fetch(`/api/operators?id=${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal menghapus operator.');
        setOperators(prev => prev.filter(op => op.id !== id));
      } catch (error) {
        console.error('Gagal menghapus operator:', error);
        alert(error instanceof Error ? error.message : 'Gagal menghapus operator.');
      }
    }
  };

  // Whitelist CRUD
  const handleAddGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuestName.trim()) return;

    const id = newGuestId.trim() || 'gst-' + Math.random().toString(36).substring(2, 9);
    
    // Check if ID already exists
    if (allGuests.some(g => g.id.toLowerCase() === id.toLowerCase())) {
      alert("Kode / ID Tamu sudah terdaftar di database! Harap gunakan ID lain.");
      return;
    }

    const newGuest: Guest = {
      id: id.toLowerCase(),
      name: newGuestName.trim(),
      role: newGuestRole,
      allottedSeats: newGuestSeats,
      status: 'Pending',
      actualGuestsCount: 0,
      wishes: '',
      isCheckedIn: false
    };

    await addGuest(newGuest);
    onRefreshData();
    setShowAddModal(false);
    
    // Reset inputs
    setNewGuestId('');
    setNewGuestName('');
    setNewGuestRole('Regular');
    setNewGuestSeats(2);
  };

  const handleBulkImport = async () => {
    if (!bulkText.trim()) return;
    
    const lines = bulkText.split('\n');
    let count = 0;
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      // format: Nama, Role, Quota
      const parts = line.split(',');
      const name = parts[0]?.trim();
      if (!name) continue;
      
      const role = (parts[1]?.trim() as any) || 'Regular';
      const quota = parseInt(parts[2]?.trim()) || 2;
      const customId = parts[3]?.trim()?.toLowerCase() || 'gst-' + Math.random().toString(36).substring(2, 9);

      const newGuest: Guest = {
        id: customId,
        name: name,
        role: ['VVIP', 'VIP', 'Regular', 'Keluarga', 'Teman'].includes(role) ? role : 'Regular',
        allottedSeats: quota,
        status: 'Pending',
        actualGuestsCount: 0,
        wishes: '',
        isCheckedIn: false
      };
      
      await addGuest(newGuest);
      count++;
    }
    
    onRefreshData();
    setShowImportModal(false);
    setBulkText('');
    alert(`Berhasil mengimpor ${count} tamu whitelisted!`);
  };

  const handleDeleteGuest = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus tamu ini dari whitelist?")) {
      await deleteGuest(id);
      onRefreshData();
    }
  };

  // Export Whitelist as Copiable CSV
  const handleExportCSV = () => {
    const headers = 'ID,Nama,Kategori,Kuota,RSVP Status,Hadir Pax,Check-In,Waktu Check-In\n';
    const rows = allGuests.map(g => 
      `"${g.id}","${g.name}","${g.role}",${g.allottedSeats},"${g.status}",${g.actualGuestsCount},"${g.isCheckedIn ? 'Hadir' : 'Belum'}",_,"${g.checkInTime || '-'}"`
    ).join('\n');
    
    navigator.clipboard.writeText(headers + rows);
    alert("Daftar tamu berhasil diekspor ke Clipboard dalam format CSV! Silakan paste ke Excel atau Spreadsheet.");
  };

  // Save Event Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updateWeddingSettings(formSettings);
      onRefreshData();
      alert("Pengaturan pernikahan berhasil disimpan!");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan pengaturan.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Calculations for stats
  const totalInvited = allGuests.length;
  const totalRsvped = allGuests.filter(g => g.status !== 'Pending').length;
  const totalAttending = allGuests.filter(g => g.status === 'Attending').length;
  const totalDeclined = allGuests.filter(g => g.status === 'Declined').length;
  const totalCheckedIn = allGuests.filter(g => g.isCheckedIn).length;
  const totalSeatsAllotted = allGuests.reduce((acc, g) => acc + g.allottedSeats, 0);
  const totalSeatsRSVPed = allGuests.reduce((acc, g) => acc + g.actualGuestsCount, 0);
  const actualPeoplePresent = allGuests.filter(g => g.isCheckedIn).reduce((acc, g) => acc + (g.actualGuestsCount || 1), 0);

  // Filter guest list
  const filteredGuests = allGuests.filter(g => {
    const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          g.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || g.status === statusFilter;
    
    const matchesCheckIn = checkInFilter === 'all' || 
                           (checkInFilter === 'CheckedIn' && g.isCheckedIn) || 
                           (checkInFilter === 'NotCheckedIn' && !g.isCheckedIn);
    
    return matchesSearch && matchesStatus && matchesCheckIn;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row text-gray-800 font-sans">
      
      {/* Sidebar for navigation */}
      <div className="w-full md:w-64 bg-slate-900 text-white shrink-0 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-8 border-b border-slate-800 pb-5">
            <div className="w-10 h-10 rounded-xl bg-[#8F9779] flex items-center justify-center text-white font-serif text-lg">
              💍
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wide">Wedding Admin</h1>
              <p className="text-[10px] text-gray-400 mt-0.5">Role: {operatorName}</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {!isOperatorOnly && (
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium tracking-wider uppercase transition-colors ${
                  activeTab === 'overview' ? 'bg-[#8F9779] text-white shadow-lg shadow-[#8F9779]/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>Overview</span>
              </button>
            )}

            {!isOperatorOnly && (
              <button
                onClick={() => setActiveTab('guests')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium tracking-wider uppercase transition-colors ${
                  activeTab === 'guests' ? 'bg-[#8F9779] text-white shadow-lg shadow-[#8F9779]/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Whitelist Tamu</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('scanner')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium tracking-wider uppercase transition-colors ${
                activeTab === 'scanner' ? 'bg-[#8F9779] text-white shadow-lg shadow-[#8F9779]/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>Live QR Scanner</span>
            </button>

            {!isOperatorOnly && (
              <button
                onClick={() => setActiveTab('operators')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium tracking-wider uppercase transition-colors ${
                  activeTab === 'operators' ? 'bg-[#8F9779] text-white shadow-lg shadow-[#8F9779]/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Key className="w-4 h-4" />
                <span>Panitia / Operator</span>
              </button>
            )}

            {!isOperatorOnly && (
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium tracking-wider uppercase transition-colors ${
                  activeTab === 'settings' ? 'bg-[#8F9779] text-white shadow-lg shadow-[#8F9779]/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Pengaturan Acara</span>
              </button>
            )}
          </nav>
        </div>

        {/* Bottom logout */}
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors mt-8"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Dashboard</span>
        </button>
      </div>

      {/* Main content body */}
      <div className="flex-1 overflow-y-auto h-screen p-6 md:p-10">
        
        {/* TAB 1: OVERVIEW STATISTICS */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-serif font-bold text-gray-800">Wedding Dashboard</h2>
                <p className="text-xs text-gray-500 mt-1">Status dan statistik real-time tamu undangan Rama &amp; Sinta.</p>
              </div>
              <button
                onClick={onRefreshData}
                className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 border border-gray-200 bg-white rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 active:scale-95 transition-all shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Data</span>
              </button>
            </div>

            {/* Quick Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: "Total Diundang", value: totalInvited, icon: Users, color: "bg-blue-500", desc: "Nama whitelisted" },
                { title: "Sudah RSVP", value: `${totalRsvped} (${Math.round((totalRsvped/totalInvited || 0)*100)}%)`, icon: CheckCircle2, color: "bg-teal-500", desc: `${totalAttending} Hadir, ${totalDeclined} Tidak` },
                { title: "Check-in Realtime", value: `${totalCheckedIn} Orang`, icon: QrCode, color: "bg-[#8F9779]", desc: `Kapasitas: ${actualPeoplePresent} Pax` },
                { title: "Kapasitas RSVP", value: `${totalSeatsRSVPed} / ${totalSeatsAllotted}`, icon: Shield, color: "bg-amber-500", desc: "Total Pax disetujui" }
              ].map((stat, i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{stat.title}</span>
                    <div className={`w-8 h-8 rounded-lg ${stat.color} text-white flex items-center justify-center`}>
                      <stat.icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                    <p className="text-[10px] text-gray-400 mt-1 font-medium">{stat.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Attendance Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* RSVP status charts */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Status RSVP Tamu</h3>
                <div className="h-6 w-full rounded-full bg-gray-100 flex overflow-hidden">
                  <div style={{ width: `${(totalAttending/totalInvited || 0)*100}%` }} className="bg-[#8F9779] transition-all" title="Hadir"></div>
                  <div style={{ width: `${(totalDeclined/totalInvited || 0)*100}%` }} className="bg-red-400 transition-all" title="Tidak Hadir"></div>
                  <div style={{ width: `${((totalInvited - totalRsvped)/totalInvited || 0)*100}%` }} className="bg-gray-300 transition-all" title="Menunggu Konfirmasi"></div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#8F9779]"></div>
                    <span className="text-gray-600 font-medium">Hadir ({totalAttending} Tamu)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <span className="text-gray-600 font-medium">Tidak Hadir ({totalDeclined} Tamu)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                    <span className="text-gray-600 font-medium">Belum RSVP ({totalInvited - totalRsvped} Tamu)</span>
                  </div>
                </div>
              </div>

              {/* Mode indicator */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4 text-center flex flex-col justify-center items-center">
                <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mb-2">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-gray-800">Status Gerbang Tamu</h4>
                <div className="inline-block px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  Mode: {settings.mode.toUpperCase()}
                </div>
                <p className="text-xs text-gray-500 px-4 leading-relaxed mt-1">
                  {settings.mode === 'private' 
                    ? "Hanya tamu terdaftar yang diizinkan melakukan RSVP dan mendapatkan QR Code." 
                    : "Siapapun dapat mengakses undangan dan mendaftar secara publik."}
                </p>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: GUEST LIST (WHITELIST) */}
        {activeTab === 'guests' && (
          <div className="space-y-6">
            
            {/* Header controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Daftar Whitelist Tamu</h2>
                <p className="text-xs text-gray-500 mt-1">Kelola data tamu khusus yang Anda undang.</p>
              </div>

              {/* Bulk actions */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2.5 bg-[#8F9779] text-white hover:bg-[#8F9779]/90 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-[#8F9779]/10"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambah Tamu</span>
                </button>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="px-4 py-2.5 border border-[#8F9779] text-[#8F9779] hover:bg-[#8F9779]/5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Upload className="w-4 h-4" />
                  <span>Import Whitelist</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2.5 border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekspor CSV</span>
                </button>
              </div>
            </div>

            {/* Filter bar */}
            <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
              
              {/* Search bar */}
              <div className="w-full md:w-80 flex items-center border border-gray-200 rounded-xl bg-gray-50 px-3 py-2 focus-within:bg-white focus-within:border-[#C5A880] focus-within:ring-1 focus-within:ring-[#C5A880] transition-all">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Cari nama atau ID tamu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent px-2.5 text-xs outline-none text-gray-700"
                />
              </div>

              {/* Select filters */}
              <div className="w-full md:w-auto flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[11px] font-semibold text-gray-500 uppercase">RSVP:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none text-gray-600 bg-white"
                  >
                    <option value="all">Semua Status</option>
                    <option value="Pending">Menunggu (Pending)</option>
                    <option value="Attending">Hadir (Attending)</option>
                    <option value="Declined">Tidak Hadir (Declined)</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-gray-500 uppercase">Kedatangan:</span>
                  <select
                    value={checkInFilter}
                    onChange={(e) => setCheckInFilter(e.target.value as any)}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none text-gray-600 bg-white"
                  >
                    <option value="all">Semua Tamu</option>
                    <option value="CheckedIn">Sudah Check-In</option>
                    <option value="NotCheckedIn">Belum Check-In</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Table layout */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      <th className="px-6 py-4">ID Tamu / Link Undangan</th>
                      <th className="px-6 py-4">Nama Tamu</th>
                      <th className="px-6 py-4">Kategori</th>
                      <th className="px-6 py-4">Sisa Kuota Pax</th>
                      <th className="px-6 py-4">RSVP Status</th>
                      <th className="px-6 py-4">Check-In</th>
                      <th className="px-6 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs">
                    {filteredGuests.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                          Tidak ada tamu yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      filteredGuests.map((g) => {
                        const invitationLink = `${window.location.origin}${window.location.pathname}?g=${g.id}`;
                        return (
                          <tr key={g.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div>
                                <span className="font-mono text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{g.id}</span>
                                <button
                                  onClick={() => copyToClipboard(invitationLink, g.id)}
                                  className="block text-[9px] text-[#8F9779] hover:underline mt-1 font-semibold"
                                >
                                  {copiedId === g.id ? "✓ Berhasil disalin!" : "Salin Link Undangan"}
                                </button>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-800 font-serif text-sm">{g.name}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                g.role === 'VVIP' ? 'bg-amber-100 text-amber-800' :
                                g.role === 'VIP' ? 'bg-indigo-100 text-indigo-800' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {g.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600 font-mono">
                              {g.status === 'Attending' ? (
                                <span className="font-bold text-gray-800">{g.actualGuestsCount}</span>
                              ) : '0'} / {g.allottedSeats} Pax
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                g.status === 'Attending' ? 'bg-green-50 text-green-700 border border-green-200' :
                                g.status === 'Declined' ? 'bg-red-50 text-red-700 border border-red-200' :
                                'bg-gray-50 text-gray-600 border border-gray-200'
                              }`}>
                                {g.status === 'Attending' ? 'Hadir' : g.status === 'Declined' ? 'Tidak Hadir' : 'Menunggu'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => toggleManualCheckIn(g)}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors border ${
                                  g.isCheckedIn 
                                    ? 'bg-green-500 text-white border-green-500' 
                                    : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-100'
                                }`}
                              >
                                {g.isCheckedIn ? 'Hadir ✓' : 'Absen'}
                              </button>
                              {g.isCheckedIn && g.checkInTime && (
                                <span className="block text-[9px] text-gray-400 font-mono mt-1">
                                  {new Date(g.checkInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDeleteGuest(g.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MODAL 1: ADD SINGLE GUEST */}
            <AnimatePresence>
              {showAddModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                  <motion.form
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onSubmit={handleAddGuestSubmit}
                    className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md space-y-5 shadow-2xl relative"
                  >
                    <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                      <h3 className="text-lg font-bold text-gray-800">Tambah Tamu Whitelist</h3>
                      <button 
                        type="button" 
                        onClick={() => setShowAddModal(false)}
                        className="text-gray-400 hover:text-gray-600 font-bold"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-4 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Nama Lengkap</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Budi Santoso"
                          value={newGuestName}
                          onChange={(e) => setNewGuestName(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl bg-gray-50 px-4 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">ID / Kode Custom (Opsional)</label>
                        <input
                          type="text"
                          placeholder="Contoh: budis (biarkan kosong untuk auto-generate)"
                          value={newGuestId}
                          onChange={(e) => setNewGuestId(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl bg-gray-50 px-4 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Kategori</label>
                          <select
                            value={newGuestRole}
                            onChange={(e) => setNewGuestRole(e.target.value as any)}
                            className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                          >
                            <option value="Regular">Regular</option>
                            <option value="VIP">VIP</option>
                            <option value="VVIP">VVIP</option>
                            <option value="Keluarga">Keluarga</option>
                            <option value="Teman">Teman</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Kuota Maksimal (Pax)</label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            required
                            value={newGuestSeats}
                            onChange={(e) => setNewGuestSeats(Number(e.target.value))}
                            className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(false)}
                        className="flex-1 py-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3 rounded-xl bg-[#8F9779] text-white hover:bg-[#8F9779]/90 text-xs font-semibold shadow-md shadow-[#8F9779]/20 transition-all"
                      >
                        Simpan Whitelist
                      </button>
                    </div>
                  </motion.form>
                </div>
              )}
            </AnimatePresence>

            {/* MODAL 2: BULK IMPORT */}
            <AnimatePresence>
              {showImportModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-lg space-y-5 shadow-2xl relative"
                  >
                    <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">Impor Whitelist Sekaligus (Bulk)</h3>
                        <p className="text-[10px] text-gray-400 mt-1">Masukkan data tamu baris demi baris menggunakan format CSV sederhana</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setShowImportModal(false)}
                        className="text-gray-400 hover:text-gray-600 font-bold"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-4 text-left">
                      <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl text-[10px] text-amber-800 space-y-1 leading-relaxed">
                        <span className="font-bold">Format Penulisan:</span>
                        <p className="font-mono bg-white/70 px-2 py-1 rounded border border-gray-100">Nama Lengkap, Kategori, Kuota, ID_Kustom</p>
                        <p className="font-semibold text-gray-600 mt-2">Contoh:</p>
                        <p className="font-mono bg-white/70 px-2 py-1 rounded border border-gray-100">
                          Budi Santoso, VIP, 2, budis<br />
                          Citra Lestari, VVIP, 4, citra<br />
                          Arif Rahman, Regular, 1
                        </p>
                        <p className="text-gray-400 mt-1">*Jika ID_Kustom dikosongkan, kode unik acak otomatis dibuat.</p>
                      </div>

                      <div className="space-y-1">
                        <textarea
                          rows={6}
                          placeholder="Paste baris data tamu di sini..."
                          value={bulkText}
                          onChange={(e) => setBulkText(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl bg-gray-50 px-4 py-3 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all resize-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowImportModal(false)}
                        className="flex-1 py-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleBulkImport}
                        className="flex-1 py-3 rounded-xl bg-[#8F9779] text-white hover:bg-[#8F9779]/90 text-xs font-semibold shadow-md shadow-[#8F9779]/20 transition-all"
                      >
                        Eksekusi Impor Whitelist
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

          </div>
        )}

        {/* TAB 3: LIVE CAMERA QR SCANNER */}
        {activeTab === 'scanner' && (
          <div className="space-y-8 max-w-xl mx-auto text-center">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Live QR Code Scanner</h2>
              <p className="text-xs text-gray-500 mt-1">Scan QR Code tamu untuk konfirmasi kedatangan di gerbang masuk.</p>
            </div>

            {/* Scanner interactive area */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-md space-y-6 flex flex-col items-center">
              
              {/* QR Container element required by Library */}
              <div 
                id={scannerContainerId} 
                className={`w-full max-w-sm rounded-2xl overflow-hidden relative border border-dashed border-gray-200 bg-gray-50 flex items-center justify-center transition-all ${
                  isScanning ? 'h-72 border-none' : 'h-56'
                }`}
              >
                {!isScanning && (
                  <div className="text-center p-8 space-y-4">
                    <div className="w-14 h-14 rounded-full bg-[#8F9779]/10 text-[#8F9779] flex items-center justify-center mx-auto">
                      <Camera className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Kamera Scanner Nonaktif</p>
                      <p className="text-[11px] text-gray-400 max-w-[240px] mx-auto mt-1">Klik tombol di bawah untuk mengaktifkan kamera HP/Laptop Anda.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action scanner controls */}
              <div className="w-full">
                {isScanning ? (
                  <button
                    onClick={stopScanner}
                    className="w-full py-3.5 px-6 rounded-xl bg-red-500 text-white hover:bg-red-600 font-semibold text-xs tracking-wide transition-all shadow-md shadow-red-500/10 uppercase"
                  >
                    Matikan Scanner
                  </button>
                ) : (
                  <button
                    onClick={startScanner}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#8F9779] text-white hover:bg-[#8F9779]/90 font-semibold text-xs tracking-wide transition-all shadow-md shadow-[#8F9779]/20 uppercase flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Aktifkan Live Kamera</span>
                  </button>
                )}
              </div>

              {/* Manual Entry bypass (if scanner fails) */}
              <div className="w-full border-t border-gray-100 pt-5 text-left">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">Input Manual / ID Tamu</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Masukkan ID Tamu (Contoh: budis)..."
                    className="flex-1 border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter') {
                        const target = e.currentTarget;
                        if (target.value.trim()) {
                          await handleCheckIn(target.value.trim());
                          target.value = '';
                        }
                      }
                    }}
                  />
                  <button
                    onClick={async (e) => {
                      const input = e.currentTarget.previousSibling as HTMLInputElement;
                      if (input.value.trim()) {
                        await handleCheckIn(input.value.trim());
                        input.value = '';
                      }
                    }}
                    className="px-4 py-2.5 bg-[#8F9779]/10 text-[#8F9779] hover:bg-[#8F9779]/20 border border-[#8F9779]/25 rounded-xl text-xs font-semibold"
                  >
                    Check-in
                  </button>
                </div>
              </div>

            </div>

            {/* Scan Results Panel */}
            <AnimatePresence>
              {(scannedGuest || scanError) && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className={`border rounded-2xl p-5 text-left flex gap-4 ${
                    scanError && !scannedGuest 
                      ? 'bg-red-50 border-red-100 text-red-800' 
                      : 'bg-green-50 border-green-100 text-green-800'
                  }`}
                >
                  <div className="shrink-0 mt-1">
                    {scanError && !scannedGuest ? (
                      <AlertTriangle className="w-6 h-6 text-red-500" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="text-sm font-bold uppercase tracking-wide">
                      {scanError && !scannedGuest ? "Scan Gagal / Peringatan" : "Check-in Berhasil!"}
                    </h4>
                    
                    {scannedGuest && (
                      <div className="text-xs space-y-1">
                        <p className="text-sm font-serif font-bold text-gray-800">{scannedGuest.name}</p>
                        <p className="text-gray-600 font-mono">ID: {scannedGuest.id} • Kategori: <strong className="text-gray-800">{scannedGuest.role}</strong></p>
                        <p className="text-gray-600">
                          Konfirmasi Kehadiran: <strong className="text-[#8F9779]">{scannedGuest.status === 'Attending' ? 'Hadir' : 'Absen'}</strong> • 
                          Hadir: <strong className="text-gray-800">{scannedGuest.actualGuestsCount} Orang</strong>
                        </p>
                        <p className="text-[10px] text-gray-400 italic mt-2">Diverifikasi oleh {operatorName} pada {new Date().toLocaleTimeString('id-ID')} WIB</p>
                      </div>
                    )}

                    {scanError && (
                      <p className="text-xs text-red-700 leading-relaxed font-semibold">{scanError}</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* TAB 4: OPERATOR SCANNERS PIN */}
        {activeTab === 'operators' && (
          <div className="space-y-6 max-w-xl mx-auto">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Kelola Akun Operator Scanner</h2>
              <p className="text-xs text-gray-500 mt-1">Buat kode dan PIN aman untuk among tamu yang memakai scanner QR dari HP mereka.</p>
            </div>

            {/* Create Operator PIN */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <form onSubmit={handleAddOperator} className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">Registrasi Operator Baru</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Nama / Lokasi Meja</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Gate A / Penerima Tamu"
                      value={newOpName}
                      onChange={(e) => setNewOpName(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">PIN 6–12 Digit</label>
                    <input
                      type="password"
                      minLength={6}
                      maxLength={12}
                      pattern="\d{6,12}"
                      required
                      placeholder="Contoh: 123456"
                      value={newOpPin}
                      onChange={(e) => setNewOpPin(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 px-6 rounded-xl bg-[#8F9779] text-white hover:bg-[#8F9779]/90 text-xs font-semibold shadow-md shadow-[#8F9779]/20 transition-all uppercase tracking-wider"
                >
                  Daftarkan Operator
                </button>
              </form>
            </div>

            {/* List Active Operators */}
            <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden text-left">
              <div className="p-4 border-b border-gray-50 bg-gray-50">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Operator Terdaftar</h4>
              </div>
              <div className="divide-y divide-gray-50">
                {operators.length === 0 ? (
                  <p className="p-6 text-center text-gray-400 text-xs">Belum ada akun operator tambahan.</p>
                ) : (
                  operators.map((op) => (
                    <div key={op.id} className="p-4 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-gray-800">{op.name}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">PIN: **** • ID: {op.id}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteOperator(op.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Helpful guidelines for scanning setup */}
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-xs text-amber-800 flex gap-3 leading-relaxed">
              <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Cara Kerja Operator Scanner:</strong> Buat operator, lalu berikan kode login <strong>op-...</strong> dan PIN-nya kepada petugas. Mereka login lewat <strong>"Masuk Dashboard"</strong> dan langsung masuk ke scanner tanpa akses pengaturan atau whitelist.
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: WEDDING EVENT SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSaveSettings} className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6 text-left">
              
              <div className="border-b border-gray-100 pb-4 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Pengaturan Acara Pernikahan</h3>
                  <p className="text-xs text-gray-400 mt-1">Ubah nama, tanggal, lokasi, kado, dan keamanan undangan digital.</p>
                </div>
                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="px-5 py-2.5 bg-[#8F9779] text-white hover:bg-[#8F9779]/90 rounded-xl text-xs font-semibold shadow-md shadow-[#8F9779]/20 transition-all flex items-center gap-1.5"
                >
                  {isSavingSettings ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Simpan</span>
                </button>
              </div>

              {/* Mode Access Selection */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Mode Akses Undangan</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormSettings({ ...formSettings, mode: 'public' })}
                    className={`py-3 px-4 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      formSettings.mode === 'public'
                        ? 'bg-[#8F9779] text-white border-[#8F9779] shadow-md shadow-[#8F9779]/15'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-[#8F9779]/50'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Mode Publik</span>
                    <span className="text-[8px] font-medium opacity-80">(Siapa saja bisa RSVP)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormSettings({ ...formSettings, mode: 'private' })}
                    className={`py-3 px-4 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      formSettings.mode === 'private'
                        ? 'bg-[#8F9779] text-white border-[#8F9779] shadow-md shadow-[#8F9779]/15'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-[#8F9779]/50'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Mode Privat (Whitelisted)</span>
                    <span className="text-[8px] font-medium opacity-80">(Hanya whitelist undangan)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">Hari-H Pernikahan</label>
                  <input
                    type="date"
                    required
                    value={formSettings.date}
                    onChange={(e) => setFormSettings({ ...formSettings, date: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                  />
                </div>
              </div>

              {/* Groom Mempelai */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#8F9779] uppercase tracking-wider border-b border-gray-50 pb-1">Detail Mempelai Pria</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama Lengkap (Groom)</label>
                    <input
                      type="text"
                      required
                      value={formSettings.groomName}
                      onChange={(e) => setFormSettings({ ...formSettings, groomName: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama Panggilan</label>
                    <input
                      type="text"
                      required
                      value={formSettings.groomShort}
                      onChange={(e) => setFormSettings({ ...formSettings, groomShort: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Orang Tua Pria</label>
                  <input
                    type="text"
                    required
                    value={formSettings.groomParents}
                    onChange={(e) => setFormSettings({ ...formSettings, groomParents: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                  />
                </div>
              </div>

              {/* Bride Mempelai */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#8F9779] uppercase tracking-wider border-b border-gray-50 pb-1">Detail Mempelai Wanita</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama Lengkap (Bride)</label>
                    <input
                      type="text"
                      required
                      value={formSettings.brideName}
                      onChange={(e) => setFormSettings({ ...formSettings, brideName: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama Panggilan</label>
                    <input
                      type="text"
                      required
                      value={formSettings.brideShort}
                      onChange={(e) => setFormSettings({ ...formSettings, brideShort: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Orang Tua Wanita</label>
                  <input
                    type="text"
                    required
                    value={formSettings.brideParents}
                    onChange={(e) => setFormSettings({ ...formSettings, brideParents: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                  />
                </div>
              </div>

              {/* Venue & Location */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#8F9779] uppercase tracking-wider border-b border-gray-50 pb-1">Waktu &amp; Lokasi Venue</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Nama Gedung / Tempat</label>
                    <input
                      type="text"
                      required
                      value={formSettings.venue}
                      onChange={(e) => setFormSettings({ ...formSettings, venue: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Jam Pelaksanaan</label>
                    <input
                      type="text"
                      required
                      value={formSettings.time}
                      onChange={(e) => setFormSettings({ ...formSettings, time: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Alamat Lengkap</label>
                  <textarea
                    required
                    rows={2}
                    value={formSettings.address}
                    onChange={(e) => setFormSettings({ ...formSettings, address: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Link Google Maps</label>
                    <input
                      type="text"
                      required
                      value={formSettings.mapsUrl}
                      onChange={(e) => setFormSettings({ ...formSettings, mapsUrl: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono">Link Calendar Integration</label>
                    <input
                      type="text"
                      required
                      value={formSettings.calendarUrl}
                      onChange={(e) => setFormSettings({ ...formSettings, calendarUrl: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs outline-none text-gray-800 focus:bg-white focus:border-[#C5A880] transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* ── Kado Digital Management ── */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#8F9779] uppercase tracking-wider border-b border-gray-50 pb-1">Kado Digital</h4>
                
                {/* Current gifts list */}
                <div className="space-y-2">
                  {formSettings.gifts.map((gift) => {
                    const typeLabel: Record<string, { label: string; color: string }> = {
                      bank:    { label: '🏦 Bank', color: 'bg-blue-50 text-blue-700 border-blue-200' },
                      ewallet: { label: '💳 E-Wallet', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                      address: { label: '📦 Alamat', color: 'bg-amber-50 text-amber-700 border-amber-200' },
                    };
                    const t = typeLabel[gift.type] ?? typeLabel['bank'];
                    return (
                      <div key={gift.id} className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-xl p-3">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${t.color}`}>{t.label}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-800 truncate">{gift.bankName}</p>
                          <p className="text-[10px] text-gray-500 truncate font-mono">{gift.accountNumber}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormSettings({
                            ...formSettings,
                            gifts: formSettings.gifts.filter(g => g.id !== gift.id)
                          })}
                          className="shrink-0 w-7 h-7 rounded-lg bg-red-50 border border-red-100 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                  {formSettings.gifts.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-4">Belum ada kado digital. Tambahkan di bawah.</p>
                  )}
                </div>

                {/* Add new gift form */}
                <AddGiftForm onAdd={(newGift) => setFormSettings({
                  ...formSettings,
                  gifts: [...formSettings.gifts, newGift]
                })} />
              </div>

              {/* ── Galeri Foto Management ── */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#8F9779] uppercase tracking-wider border-b border-gray-50 pb-1">Galeri Foto Pernikahan</h4>
                
                {/* Current photos grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(formSettings.gallery || []).map((imgUrl, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-100 aspect-square">
                      <img
                        src={imgUrl}
                        alt={`Foto ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setFormSettings({
                            ...formSettings,
                            gallery: formSettings.gallery.filter((_, i) => i !== idx)
                          })}
                          className="p-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors shadow-md cursor-pointer"
                          title="Hapus Foto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="absolute bottom-1.5 left-1.5 text-[9px] font-bold text-white bg-black/50 px-1.5 py-0.5 rounded backdrop-blur">
                        #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
                {(!formSettings.gallery || formSettings.gallery.length === 0) && (
                  <p className="text-xs text-gray-400 text-center py-4">Belum ada foto galeri. Tambahkan URL foto di bawah.</p>
                )}

                {/* Add new photo form */}
                <AddGalleryForm onAdd={(newUrl) => setFormSettings({
                  ...formSettings,
                  gallery: [...(formSettings.gallery || []), newUrl]
                })} />
              </div>

            </form>
          </div>
        )}

      </div>

    </div>
  );
}
