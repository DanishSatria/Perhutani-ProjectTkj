import { useState, useEffect } from "react";
import {
  Trees,
  LandPlot,
  Leaf,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Activity
} from "lucide-react";
import api from "../services/api";

type TimeRange = "7d" | "30d" | "12m";

interface ActivityItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: "lahan" | "pohon";
  dateObj: Date;
}

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState<TimeRange>("12m");
  const [lahanCount, setLahanCount] = useState(0);
  const [pohonCount, setPohonCount] = useState(0);
  const [pohons, setPohons] = useState<any[]>([]);
  const [siapTebangCount, setSiapTebangCount] = useState(0);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real statistics and build activities timeline on mount
  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [lahanRes, pohonRes] = await Promise.all([
          api.get("/lahan"),
          api.get("/pohon")
        ]);

        const lahans = lahanRes.data;
        const pohonList = pohonRes.data;

        setLahanCount(lahans.length);
        setPohonCount(pohonList.length);
        setPohons(pohonList);

        const readyCount = pohonList.filter((p: any) => p.status === "Siap Tebang").length;
        setSiapTebangCount(readyCount);

        // Helper to format creation time relative to current day
        const formatRelativeTime = (dateStr: string) => {
          const date = new Date(dateStr);
          const now = new Date();
          const diffMs = now.getTime() - date.getTime();
          const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

          const timeString = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";

          if (diffDays === 0) {
            return timeString;
          } else if (diffDays === 1) {
            return "Kemarin";
          } else {
            return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
          }
        };

        // Map database records to dynamic activities list
        const lahanActs = lahans.map((l: any) => ({
          id: `lahan-${l.id}`,
          title: "Registrasi Petak Lahan",
          desc: `${l.namaBlok} (${l.luas}) dialokasikan sebagai ${l.zonasi}.`,
          time: formatRelativeTime(l.createdAt),
          type: "lahan",
          dateObj: new Date(l.createdAt)
        }));

        const pohonActs = pohonList.map((p: any) => ({
          id: `pohon-${p.id}`,
          title: "Pohon Baru Ditanam",
          desc: `Spesies ${p.jenis} ditanam di ${p.lokasi} (${p.status}).`,
          time: formatRelativeTime(p.createdAt),
          type: "pohon",
          dateObj: new Date(p.createdAt)
        }));

        const sortedActs = [...lahanActs, ...pohonActs]
          .sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime())
          .slice(0, 5); // Display top 5 recent activities

        setActivities(sortedActs);
      } catch (error) {
        console.error("Gagal memuat data dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  // Compute dynamic chart data based on actual tree timestamps in database
  const getChartData = () => {
    const now = new Date();
    
    if (timeRange === "7d") {
      const labels = [];
      const values = [];
      
      // Calculate cumulative count for each of the last 7 days
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
        const count = pohons.filter(p => new Date(p.createdAt) <= endOfDay).length;
        
        labels.push(d.toLocaleDateString("id-ID", { weekday: "short" }));
        values.push(count);
      }

      const diff = values[6] - values[0];
      return {
        labels,
        values,
        growth: `${diff >= 0 ? "+" : ""}${diff} pohon baru minggu ini`
      };
    } else if (timeRange === "30d") {
      const labels = ["Mgg 1", "Mgg 2", "Mgg 3", "Mgg 4"];
      const values = [];
      
      // Calculate cumulative count for each of the last 4 weeks (intervals of 7.5 days)
      for (let i = 3; i >= 0; i--) {
        const daysAgo = i * 7.5;
        const d = new Date();
        d.setDate(now.getDate() - daysAgo);
        const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
        const count = pohons.filter(p => new Date(p.createdAt) <= endOfDay).length;
        values.push(count);
      }

      const diff = values[3] - values[0];
      return {
        labels,
        values,
        growth: `${diff >= 0 ? "+" : ""}${diff} pohon baru bulan ini`
      };
    } else {
      // 12m
      const labels = [];
      const values = [];
      const months = [];
      
      // Generate last 12 months
      for (let i = 11; i >= 0; i--) {
        const d = new Date();
        d.setMonth(now.getMonth() - i);
        months.push(d);
      }

      for (const m of months) {
        const endOfMonth = new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59, 59, 999);
        const count = pohons.filter(p => new Date(p.createdAt) <= endOfMonth).length;
        
        labels.push(m.toLocaleDateString("id-ID", { month: "short" }));
        values.push(count);
      }

      const diff = values[11] - values[0];
      return {
        labels,
        values,
        growth: `${diff >= 0 ? "+" : ""}${diff} pohon baru tahun ini`
      };
    }
  };

  const currentChart = getChartData();
  const maxVal = Math.max(...currentChart.values) || 1;
  const minVal = Math.min(...currentChart.values) || 0;
  const rangeDiff = maxVal - minVal || 1;

  // Generate SVG coordinates for chart line
  const svgWidth = 600;
  const svgHeight = 180;
  const paddingX = 50;
  const paddingY = 20;

  const points = currentChart.values.map((val, idx) => {
    const x = paddingX + (idx * (svgWidth - paddingX * 2)) / (currentChart.values.length - 1);
    const y = svgHeight - paddingY - ((val - minVal) / rangeDiff) * (svgHeight - paddingY * 2 - 10);
    return { x, y, val };
  });

  const linePath = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
    : "";

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${svgHeight - 10} L ${points[0].x} ${svgHeight - 10} Z`
    : "";

  const formatTooltipValue = (val: number) => {
    if (val >= 1000) {
      return (val / 1000).toFixed(1) + "k";
    }
    return val.toString();
  };

  const stats = [
    {
      title: "Data Petak Lahan",
      value: loading ? "..." : lahanCount,
      change: "Lahan aktif terdaftar",
      icon: LandPlot,
    },
    {
      title: "Pohon Tertanam",
      value: loading ? "..." : pohonCount,
      change: "Tanaman hidup terdata",
      icon: Trees,
    },
    {
      title: "Pohon Siap Tebang",
      value: loading ? "..." : siapTebangCount,
      change: "Siap panen & distribusi",
      icon: Leaf,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:border-slate-200/60 transition-all duration-300 flex items-start justify-between"
            >
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {stat.title}
                </p>
                <h3 className="text-3xl font-bold text-slate-800 tracking-tight">
                  {stat.value}
                </h3>
                <span className="text-xs font-medium text-slate-400">
                  {stat.change}
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 ring-4 ring-emerald-500/5">
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Column (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-600" />
                Tren Pertumbuhan Pohon
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Volume biomassa pohon dan bibit tertanam dari waktu ke waktu.
              </p>
            </div>
            
            {/* Time filters */}
            <div className="bg-slate-50 p-1 rounded-xl flex gap-1 self-start sm:self-center">
              {(["7d", "30d", "12m"] as TimeRange[]).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    timeRange === range
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {range === "7d" ? "7 Hari" : range === "30d" ? "30 Hari" : "12 Bulan"}
                </button>
              ))}
            </div>
          </div>

          {/* SVG line chart */}
          <div className="relative w-full overflow-hidden flex-1 min-h-[200px] flex items-center">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
                const y = paddingY + p * (svgHeight - paddingY * 2);
                return (
                  <line
                    key={i}
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="#f1f5f9"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Chart Line Gradient Fill */}
              {areaPath && (
                <path d={areaPath} fill="url(#chartGradient)" className="transition-all duration-500 ease-in-out" />
              )}

              {/* Chart Line Path */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all duration-500 ease-in-out"
                />
              )}

              {/* Data points & Tooltips */}
              {points.map((p, i) => (
                <g key={i} className="group/point cursor-pointer">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="#ffffff"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    className="transition-all duration-500 ease-in-out hover:r-6 hover:fill-emerald-500"
                  />
                  {/* Tooltip on point hover */}
                  <g className="opacity-0 group-hover/point:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <rect
                      x={p.x - 25}
                      y={p.y - 32}
                      width="50"
                      height="22"
                      rx="6"
                      fill="#1e293b"
                    />
                    <text
                      x={p.x}
                      y={p.y - 18}
                      fill="#ffffff"
                      fontSize="10"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {formatTooltipValue(p.val)}
                    </text>
                  </g>
                </g>
              ))}

              {/* X Axis Labels */}
              {points.map((p, i) => (
                <text
                  key={i}
                  x={p.x}
                  y={svgHeight - 2}
                  fill="#94a3b8"
                  fontSize="10"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {currentChart.labels[i]}
                </text>
              ))}
            </svg>
          </div>

          <div className="border-t border-slate-50 pt-4 mt-3 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-400">
              Laju Pertumbuhan Rata-rata
            </span>
            <span className="text-emerald-600 flex items-center gap-1">
              <ArrowUpRight size={14} />
              {currentChart.growth}
            </span>
          </div>
        </div>

        {/* Dynamic Timeline Column (Span 1) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                  <Clock size={18} className="text-emerald-600" />
                  Aktivitas Terbaru
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Kronologi data terdaftar di database.
                </p>
              </div>
            </div>

            {activities.length > 0 ? (
              <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                {activities.map((act) => (
                  <div key={act.id} className="relative">
                    <div className={`absolute -left-[20px] top-1.5 w-[10px] h-[10px] rounded-full ring-4 ${
                      act.type === "lahan" 
                        ? "bg-emerald-500 ring-emerald-50" 
                        : "bg-blue-500 ring-blue-50"
                    }`} />
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-700">{act.title}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{act.desc}</p>
                      </div>
                      <span className="text-[9px] font-medium text-slate-400 whitespace-nowrap">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                <Activity size={32} className="text-slate-300 stroke-[1.5]" />
                <span>Belum ada aktivitas tercatat.</span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-50 pt-4 mt-6 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <Activity size={14} className="text-emerald-600" />
              Sinkronisasi Database Aktif
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}