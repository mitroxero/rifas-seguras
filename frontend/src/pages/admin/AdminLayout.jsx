import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { adminMe } from "@/lib/api";
import { House, ChartBar, Ticket, ShoppingCart, Users, Trophy, FileXls, SignOut, List, X } from "@phosphor-icons/react";

const sidebarLinks = [
  { label: "Dashboard", path: "/admin", icon: ChartBar },
  { label: "Sorteos", path: "/admin/sorteos", icon: Ticket },
  { label: "Órdenes", path: "/admin/ordenes", icon: ShoppingCart },
  { label: "Participantes", path: "/admin/participantes", icon: Users },
  { label: "Ganadores", path: "/admin/ganadores", icon: Trophy },
  { label: "Reportes", path: "/admin/reportes", icon: FileXls },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("admin_token");
    if (!token) { navigate("/admin/login"); return; }
    adminMe().then((r) => { setAdmin(r.data); setLoading(false); })
      .catch(() => { sessionStorage.removeItem("admin_token"); navigate("/admin/login"); });
  }, [navigate]);

  const logout = () => {
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_name");
    navigate("/admin/login");
  };

  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-[#050505] flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0C0C0C] border-r border-white/10 transform transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static`}>
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2">
            <Ticket size={24} weight="duotone" className="text-[#E5C158]" />
            <span className="font-['Playfair_Display'] text-sm font-bold text-white">Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-zinc-400"><X size={20} /></button>
        </div>
        <nav className="p-4 space-y-1">
          {sidebarLinks.map((l) => (
            <Link key={l.path} to={l.path} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${location.pathname === l.path ? "bg-[#E5C158]/10 text-[#E5C158] border-l-2 border-[#E5C158]" : "text-zinc-400 hover:text-white hover:bg-white/5"}`}
              data-testid={`admin-nav-${l.label.toLowerCase()}`}
            >
              <l.icon size={18} /> {l.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">{admin?.email}</span>
          </div>
          <div className="flex gap-2">
            <Link to="/" className="flex-1 flex items-center justify-center gap-1 py-2 text-xs text-zinc-400 hover:text-white bg-white/5 transition-colors">
              <House size={14} /> Sitio
            </Link>
            <button onClick={logout} className="flex-1 flex items-center justify-center gap-1 py-2 text-xs text-red-400 hover:text-red-300 bg-white/5 transition-colors" data-testid="admin-logout-btn">
              <SignOut size={14} /> Salir
            </button>
          </div>
        </div>
      </aside>
      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      {/* Main */}
      <div className="flex-1 min-h-screen">
        <header className="sticky top-0 z-30 bg-[#050505]/80 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-white"><List size={24} /></button>
          <h2 className="font-['Playfair_Display'] text-lg text-white hidden lg:block">
            {sidebarLinks.find((l) => l.path === location.pathname)?.label || "Admin"}
          </h2>
          <span className="text-xs text-zinc-500">{admin?.name || "Administrador"}</span>
        </header>
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  );
}
