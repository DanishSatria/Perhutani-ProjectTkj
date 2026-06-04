import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Map,
  Layers,
  Info
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface LahanItem {
  id: number;
  namaBlok: string;
  luas: string;
  zonasi: "Hutan Produksi" | "Hutan Lindung" | "Konservasi";
}

export default function LahanPage() {
  const { user } = useAuth();
  // State for CRUD and UI actions
  const [lahanList, setLahanList] = useState<LahanItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Form Fields State
  const [namaBlok, setNamaBlok] = useState("");
  const [luas, setLuas] = useState("");
  const [zonasi, setZonasi] = useState<"Hutan Produksi" | "Hutan Lindung" | "Konservasi">("Hutan Produksi");

  // Fetch Lahan data from API on mount
  useEffect(() => {
    fetchLahan();
  }, []);

  const fetchLahan = async () => {
    try {
      const response = await api.get("/lahan");
      setLahanList(response.data);
    } catch (error) {
      console.error("Gagal mengambil data lahan:", error);
    }
  };

  // Filtering items based on search query
  const filteredLahan = lahanList.filter(
    (item) =>
      item.namaBlok.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.zonasi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setModalMode("add");
    setNamaBlok("");
    setLuas("");
    setZonasi("Hutan Produksi");
    setIsModalOpen(true);
  };

  const openEditModal = (item: LahanItem) => {
    setModalMode("edit");
    setSelectedId(item.id);
    setNamaBlok(item.namaBlok);
    setLuas(item.luas.replace(/\s*Ha/gi, ""));
    setZonasi(item.zonasi);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaBlok || !luas) return;

    const formattedLuas = `${luas.trim()} Ha`;

    try {
      if (modalMode === "add") {
        const response = await api.post("/lahan", {
          namaBlok,
          luas: formattedLuas,
          zonasi,
        });
        setLahanList([...lahanList, response.data]);
      } else if (modalMode === "edit" && selectedId !== null) {
        const response = await api.put(`/lahan/${selectedId}`, {
          namaBlok,
          luas: formattedLuas,
          zonasi,
        });
        setLahanList(
          lahanList.map((item) =>
            item.id === selectedId ? response.data : item
          )
        );
      }
      closeModal();
    } catch (error) {
      console.error("Gagal menyimpan data lahan:", error);
      alert("Gagal menyimpan data lahan. Silakan coba lagi.");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus data lahan ini?")) {
      try {
        await api.delete(`/lahan/${id}`);
        setLahanList(lahanList.filter((item) => item.id !== id));
      } catch (error) {
        console.error("Gagal menghapus data lahan:", error);
        alert("Gagal menghapus data lahan.");
      }
    }
  };

  // Badge rendering helper
  const renderZonasiBadge = (zonasi: string) => {
    switch (zonasi) {
      case "Hutan Lindung":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100/50">
            Hutan Lindung
          </span>
        );
      case "Hutan Produksi":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100/50">
            Hutan Produksi
          </span>
        );
      case "Konservasi":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100/50">
            Konservasi
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-100/50">
            {zonasi}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Map size={18} className="text-emerald-600 animate-bounce" />
            Daftar Petak Lahan Perhutani
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Berikut adalah daftar petak lahan aktif yang dikelola dalam sistem inventori.
          </p>
        </div>

        {user?.role === "admin" && (
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Tambah Lahan</span>
          </button>
        )}
      </div>

      {/* Filter and Actions Bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        {/* Search */}
        <div className="relative max-w-xs w-full">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari blok atau zonasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50/50 border border-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-700 transition"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-100/50">
          <Info size={14} className="text-slate-400" />
          <span>Total: {filteredLahan.length} Lahan ditemukan</span>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-16">ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama Blok / Petak</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Luas Lahan</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Zonasi Hutan</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right w-28">{user?.role === "admin" ? "Aksi" : "Akses"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLahan.length > 0 ? (
                filteredLahan.map((item) => (
                  <tr key={item.id} className="hover:bg-emerald-50/10 transition-colors">
                    <td className="px-6 py-4 text-xs font-bold text-slate-400">
                      #{item.id}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-800">
                      {item.namaBlok}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                      {item.luas}
                    </td>
                    <td className="px-6 py-4">
                      {renderZonasiBadge(item.zonasi)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user?.role === "admin" ? (
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit Button */}
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg active:scale-95 transition-all cursor-pointer"
                            title="Ubah Data"
                          >
                            <Pencil size={14} />
                          </button>
                          {/* Delete Button */}
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg active:scale-95 transition-all cursor-pointer"
                            title="Hapus Data"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold italic bg-slate-50 px-2 py-1 rounded-md border border-slate-100/50">
                          Hanya Baca
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-xs text-slate-400 font-semibold">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Map size={36} className="text-slate-300 stroke-[1.5]" />
                      <span>Tidak ada data petak lahan ditemukan.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
            onClick={closeModal}
          />

          {/* Modal Container */}
          <div className="relative bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100/50 p-6 z-10 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Layers size={18} className="text-emerald-600" />
                {modalMode === "add" ? "Tambah Petak Lahan Baru" : "Edit Petak Lahan"}
              </h3>
              <button
                onClick={closeModal}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Nama Blok / Petak */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  NAMA BLOK / PETAK
                </label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Blok A - Petak 15"
                  value={namaBlok}
                  onChange={(e) => setNamaBlok(e.target.value)}
                  className="w-full border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition"
                />
              </div>

              {/* Luas Lahan */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  LUAS LAHAN
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="Misal: 25"
                    value={luas}
                    onChange={(e) => setLuas(e.target.value)}
                    className="w-full border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl pl-4 pr-12 py-2.5 text-xs text-slate-700 transition"
                  />
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-xs font-bold text-slate-400">
                    HA
                  </div>
                </div>
              </div>

              {/* Zonasi */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  ZONASI LAHAN
                </label>
                <select
                  value={zonasi}
                  onChange={(e) => setZonasi(e.target.value as any)}
                  className="w-full border border-slate-200 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition cursor-pointer"
                >
                  <option value="Hutan Produksi">Hutan Produksi</option>
                  <option value="Hutan Lindung">Hutan Lindung</option>
                  <option value="Konservasi">Konservasi</option>
                </select>
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-50 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 transition cursor-pointer"
                >
                  {modalMode === "add" ? "Simpan Data" : "Perbarui Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}