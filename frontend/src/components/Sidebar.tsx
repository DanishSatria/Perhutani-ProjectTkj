import {
  LayoutDashboard,
  Trees,
  Map,
  LogOut
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();

  const menuItems = [
    {
      path: "/",
      name: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      path: "/lahan",
      name: "Kelola Lahan",
      icon: Map,
    },
    {
      path: "/pohon",
      name: "Kelola Pohon",
      icon: Trees,
    },
  ];

  return (
    <aside className="w-72 bg-white border-r border-slate-100 flex flex-col h-screen sticky top-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-50 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
          <Trees size={22} className="animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-800 tracking-tight">
            Perhutani
          </h1>
          <p className="text-slate-400 text-xs font-medium">
            Management System
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1.5">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                isActive
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {/* Active vertical bar indicator */}
              {isActive && (
                <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-emerald-600 rounded-r" />
              )}
              
              <Icon
                size={20}
                className={`transition-colors duration-200 ${
                  isActive
                    ? "text-emerald-600"
                    : "text-slate-400 group-hover:text-slate-600"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout Footer */}
      <div className="p-4 border-t border-slate-50">
        <button className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 p-3 rounded-xl text-sm font-medium transition-all duration-200">
          <LogOut size={18} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}