import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Bell, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Topbar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Map path to page title
  const getPageTitle = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "Dashboard";
      case "/lahan":
        return "Kelola Lahan";
      case "/pohon":
        return "Kelola Pohon";
      default:
        return "Sistem Informasi";
    }
  };

  const getPageSubtitle = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "Ringkasan statistik, pembagian wilayah, dan timeline aktivitas.";
      case "/lahan":
        return "Kelola pembagian petak, zonasi, dan data luas lahan.";
      case "/pohon":
        return "Pantau spesies pohon, umur, lokasi petak, dan status tanaman.";
      default:
        return "Sistem Informasi Manajemen Perhutani";
    }
  };

  const mockNotifications = [
    { id: 1, text: "Penambahan 12 petak lahan baru di Blok A.", time: "10 menit yang lalu", read: false },
    { id: 2, text: "Pemberian pupuk terjadwal di Blok B telah selesai.", time: "2 jam yang lalu", read: true },
    { id: 3, text: "Laporan bulanan zonasi hijau siap diunduh.", time: "1 hari yang lalu", read: true },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 h-20 px-8 flex items-center justify-between">
      {/* Dynamic Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">
          {getPageTitle(location.pathname)}
        </h1>
        <p className="text-xs text-slate-400 mt-0.5 font-medium">
          {getPageSubtitle(location.pathname)}
        </p>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2.5 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-50 active:scale-95 transition-all relative cursor-pointer"
          >
            <Bell size={20} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setNotificationsOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-lg shadow-slate-100/50 py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 pb-2 border-b border-slate-50 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-700 text-sm">Notifikasi</h3>
                  <button className="text-xs text-emerald-600 hover:underline">Tandai semua dibaca</button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {mockNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`px-4 py-3 hover:bg-slate-50 border-b border-slate-50/50 last:border-b-0 cursor-pointer flex gap-3 ${
                        !notif.read ? "bg-emerald-50/20" : ""
                      }`}
                    >
                      <div className="flex-1">
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {notif.text}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {notif.time}
                        </span>
                      </div>
                      {!notif.read && (
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full self-center" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Vertical Divider */}
        <div className="w-px h-6 bg-slate-200" />

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-slate-50 active:scale-98 transition-all cursor-pointer"
          >
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                className="w-9 h-9 rounded-xl object-cover ring-2 ring-emerald-500/10"
                alt="Profile"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
            </div>
            <div className="text-left hidden sm:block">
              <h4 className="text-xs font-semibold text-slate-700 leading-tight">
                {user?.nama || "Pengguna"}
              </h4>
              <span className="text-[10px] text-slate-400 font-medium leading-none capitalize">
                {user?.role === "admin" ? "Administrator" : "Petugas Lapangan"}
              </span>
            </div>
            <ChevronDown size={14} className="text-slate-400 ml-1" />
          </button>

          {/* Profile Dropdown */}
          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-lg shadow-slate-100/50 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-2 border-b border-slate-50 pb-2">
                  <p className="text-xs text-slate-400 font-medium">Logged in as</p>
                  <p className="text-xs font-semibold text-slate-700 truncate">{user?.email || "email@perhutani.co.id"}</p>
                </div>
                
                <a
                  href="#profile"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
                  onClick={() => setDropdownOpen(false)}
                >
                  <User size={15} className="text-slate-400" />
                  <span>Profil Saya</span>
                </a>
                
                <a
                  href="#settings"
                  className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Settings size={15} className="text-slate-400" />
                  <span>Pengaturan</span>
                </a>
                
                <div className="border-t border-slate-50 my-1" />
                
                <button
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50/50 transition text-left cursor-pointer font-medium"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                >
                  <LogOut size={15} />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}