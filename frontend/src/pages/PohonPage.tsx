import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Trees,
  Layers,
  Info
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface PohonItem {
  id: number;
  jenis: string;
  umur: string;
  lokasi: string;
  status: "Siap Tebang" | "Pertumbuhan" | "Rawan Hama";
}

export default function PohonPage() {
  const { user } = useAuth();
  // State for CRUD and UI actions
  const [pohonList, setPohonList] = useState<PohonItem[]>([]);
  const [lahanList, setLahanList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Form Fields State
  const [jenis, setJenis] = useState("");
  const [umur, setUmur] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [status, setStatus] = useState<"Siap Tebang" | "Pertumbuhan" | "Rawan Hama">("Pertumbuhan");

  // Fetch Pohon and Lahan data from API on mount
  useEffect(() => {
    fetchPohon();
    fetchLahan();
  }, []);

  const fetchPohon = async () => {
    try {
      const response = await api.get("/pohon");
      setPohonList(response.data);
    } catch (error) {
      console.error("Gagal mengambil data pohon:", error);
    }
  };

  const fetchLahan = async () => {
    try {
      const response = await api.get("/lahan");
      setLahanList(response.data);
    } catch (error) {
      console.error("Gagal mengambil data lahan:", error);
    }
  };

  // Filtering items based on search query
  const filteredPohon = pohonList.filter(
    (item) =>
      item.jenis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lokasi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setModalMode("add");
    setJenis("");
    setUmur("");
    // Default to the first available Lahan, if any
    setLokasi(lahanList[0]?.namaBlok || "");
    setStatus("Pertumbuhan");
    setIsModalOpen(true);
  };

  const openEditModal = (item: PohonItem) => {
    setModalMode("edit");
    setSelectedId(item.id);
    setJenis(item.jenis);
    setUmur(item.umur);
    setLokasi(item.lokasi);
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!jenis || !umur) return;

    if (lahanList.length === 0) {
      alert("Silakan tambahkan petak lahan terlebih dahulu di halaman Kelola Lahan!");
      return;
    }

    try {
      if (modalMode === "add") {
        const response = await api.post("/pohon", {
          jenis,
          umur,
          lokasi,
          status,
        });
        setPohonList([...pohonList, response.data]);
      } else if (modalMode === "edit" && selectedId !== null) {
        const response = await api.put(`/pohon/${selectedId}`, {
          jenis,
          umur,
          lokasi,
          status,
        });
        setPohonList(
          pohonList.map((item) =>
            item.id === selectedId ? response.data : item
          )
        );
      }
      closeModal();
    } catch (error) {
      console.error("Gagal menyimpan data pohon:", error);
      alert("Gagal menyimpan data pohon. Silakan coba lagi.");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus data pohon ini?")) {
      try {
        await api.delete(`/pohon/${id}`);
        setPohonList(pohonList.filter((item) => item.id !== id));
      } catch (error) {
        console.error("Gagal menghapus data pohon:", error);
        alert("Gagal menghapus data pohon.");
      }
    }
  };

  // Badge rendering helper
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "Siap Tebang":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100/50">
            Siap Tebang
          </span>
        );
      case "Pertumbuhan":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100/50">
            Pertumbuhan
          </span>
        );
      case "Rawan Hama":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-100/50">
            Rawan Hama
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-100/50">
            {status}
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
            <Trees size={18} className="text-emerald-600 animate-bounce" />
            Daftar Inventori Pohon Perhutani
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Kelola spesies pohon, pencatatan umur tanaman, dan pemantauan status kesehatan.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus size={16} />
          <span>Tambah Pohon</span>
        </button>
      </div>

      {/* Filter and Actions Bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        {/* Search */}
        <div className="relative max-w-xs w-full">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari jenis, lokasi, atau status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50/50 border border-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-700 transition"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-100/50">
          <Info size={14} className="text-slate-400" />
          <span>Total: {filteredPohon.length} Pohon tercatat</span>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-16">ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Jenis Spesies</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Umur Tanaman</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Lokasi Petak</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPohon.length > 0 ? (
                filteredPohon.map((item) => (
                  <tr key={item.id} className="hover:bg-emerald-50/10 transition-colors">
                    <td className="px-6 py-4 text-xs font-bold text-slate-400">
                      #{item.id}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-800">
                      {item.jenis}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                      {item.umur}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-500">
                      {item.lokasi}
                    </td>
                    <td className="px-6 py-4">
                      {renderStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Edit Button */}
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg active:scale-95 transition-all cursor-pointer"
                          title="Ubah Data"
                        >
                          <Pencil size={14} />
                        </button>
                        {/* Delete Button (Only for Admin) */}
                        {user?.role === "admin" && (
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg active:scale-95 transition-all cursor-pointer"
                            title="Hapus Data"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-xs text-slate-400 font-semibold">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Trees size={36} className="text-slate-300 stroke-[1.5]" />
                      <span>Tidak ada data inventori pohon ditemukan.</span>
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
                {modalMode === "add" ? "Tambah Data Pohon Baru" : "Edit Data Pohon"}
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
              {/* Jenis Pohon */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  JENIS SPESIES POHON
                </label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Jati Mas, Mahoni, Sengon"
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value)}
                  className="w-full border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition"
                />
              </div>

              {/* Umur Tanaman */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  UMUR TANAMAN
                </label>
                <input
                  type="text"
                  required
                  placeholder="Misal: 5 Tahun, 8 Bulan"
                  value={umur}
                  onChange={(e) => setUmur(e.target.value)}
                  className="w-full border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition"
                />
              </div>

              {/* Lokasi Petak */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  LOKASI PETAK LAHAN
                </label>
                <select
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  required
                  className="w-full border border-slate-200 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition cursor-pointer"
                >
                  {lahanList.length > 0 ? (
                    lahanList.map((lahan) => (
                      <option key={lahan.id} value={lahan.namaBlok}>
                        {lahan.namaBlok}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      Belum ada petak lahan. Silakan tambah di Kelola Lahan.
                    </option>
                  )}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  STATUS TANAMAN
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full border border-slate-200 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none rounded-xl px-4 py-2.5 text-xs text-slate-700 transition cursor-pointer"
                >
                  <option value="Pertumbuhan">Pertumbuhan</option>
                  <option value="Siap Tebang">Siap Tebang</option>
                  <option value="Rawan Hama">Rawan Hama</option>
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