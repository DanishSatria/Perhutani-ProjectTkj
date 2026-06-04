import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  User,
  Lock,
  Trees,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Info
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Mode state: login vs register
  const [isRegister, setIsRegister] = useState(false);

  // Form states
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("petugas");

  // Status states
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (isRegister) {
        // Register flow
        const response = await api.post("/auth/register", {
          nama,
          email,
          password,
          role,
        });
        setSuccessMsg(response.data.message + " Silakan masuk.");
        setIsRegister(false);
        // Clean fields
        setNama("");
        setPassword("");
      } else {
        // Login flow
        const response = await api.post("/auth/login", {
          email,
          password,
        });
        const { token, user } = response.data;
        login(token, user);
        navigate("/");
      }
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Terjadi kesalahan koneksi ke server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* LEFT SIDE - HERO & INFO */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-800 to-emerald-600" />
        <div className="absolute inset-0 bg-black/10" />

        {/* Floating background decorations */}
        <div className="absolute -top-12 -left-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -right-12 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur text-emerald-300">
              <Trees size={24} />
            </div>
            <div>
              <h2 className="font-bold text-xl tracking-tight">Perhutani</h2>
              <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
                Sistem Informasi Manajemen
              </p>
            </div>
          </div>

          {/* Hero Content */}
          <div className="max-w-md my-auto space-y-6">
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-4 py-2 rounded-full text-xs font-semibold backdrop-blur text-emerald-200">
              <Sparkles size={12} className="animate-spin" />
              Smart Forestry Management
            </span>
            <h1 className="text-5xl font-black leading-tight tracking-tight">
              Kelola Lahan,
              <br />
              Lestarikan Hutan.
            </h1>
            <p className="text-sm text-emerald-100/80 leading-relaxed font-medium">
              Sistem manajemen terintegrasi untuk pendataan petak lahan, inventori pohon, serta kontrol zonasi kehutanan digital demi keberlanjutan masa depan.
            </p>
          </div>

          {/* Statistics Footer */}
          <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <h3 className="text-2xl font-black">1.250</h3>
              <p className="text-[10px] text-emerald-200 font-semibold uppercase tracking-wider">
                Petak Lahan
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-black">85K</h3>
              <p className="text-[10px] text-emerald-200 font-semibold uppercase tracking-wider">
                Pohon Terdata
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-black">75%</h3>
              <p className="text-[10px] text-emerald-200 font-semibold uppercase tracking-wider">
                Zonasi Hijau
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - FORM */}
      <div className="flex-1 flex items-center justify-center relative bg-slate-50/50 p-6 sm:p-12 overflow-hidden">
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-100/30 rounded-full blur-3xl opacity-60" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-lime-100/30 rounded-full blur-3xl opacity-60" />

        <div className="relative z-10 bg-white w-full max-w-md p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-100/80">
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4 ring-4 ring-emerald-500/5">
              <Trees size={32} />
            </div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight text-center">
              {isRegister ? "Buat Akun Baru" : "Selamat Datang"}
            </h2>
            <p className="text-xs text-slate-400 mt-1.5 font-medium text-center">
              {isRegister
                ? "Daftarkan diri Anda untuk mengelola sistem kehutanan."
                : "Silakan masuk ke Sistem Informasi Manajemen Perhutani."}
            </p>
          </div>

          {/* Alert Error / Success */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl flex items-start gap-2.5 font-medium animate-in fade-in slide-in-from-top-1">
              <AlertCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-xl flex items-start gap-2.5 font-medium animate-in fade-in slide-in-from-top-1">
              <Info size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nama (Hanya Register) */}
            {isRegister && (
              <div>
                <label className="block mb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Masukkan nama lengkap"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl pl-11 pr-4 py-2.5 text-xs text-slate-700 transition"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block mb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Alamat Email
              </label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl pl-11 pr-4 py-3 text-xs text-slate-700 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block mb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl pl-11 pr-4 py-3 text-xs text-slate-700 transition"
                />
              </div>
            </div>

            {/* Role Dropdown (Hanya Register) */}
            {isRegister && (
              <div>
                <label className="block mb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Hak Akses (Role)
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition cursor-pointer"
                >
                  <option value="petugas">Petugas Lapangan</option>
                  <option value="admin">Administrator (Admin)</option>
                </select>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-700/10 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <span>{loading ? "Memproses..." : isRegister ? "Daftar Akun" : "Masuk Sistem"}</span>
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>

          {/* Toggle Screen Mode */}
          <p className="text-center mt-6 text-xs text-slate-400 font-semibold">
            {isRegister ? "Sudah punya akun?" : "Belum memiliki akun?"}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
                setSuccessMsg(null);
              }}
              className="text-emerald-600 hover:text-emerald-700 ml-1.5 font-bold cursor-pointer hover:underline"
            >
              {isRegister ? "Masuk Sekarang" : "Daftar Baru"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}