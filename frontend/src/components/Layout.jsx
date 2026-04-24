import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { List, X, Ticket } from "@phosphor-icons/react";

const navLinks = [
  { label: "Inicio", path: "/" },
  { label: "Cómo participar", path: "/como-participar" },
  { label: "Verificar boletos", path: "/verificar" },
  { label: "Ganadores", path: "/ganadores" },
  { label: "FAQ", path: "/preguntas-frecuentes" },
  { label: "Términos", path: "/terminos" },
];

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Hide layout on admin pages
  if (location.pathname.startsWith("/admin")) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
              <Ticket size={28} weight="duotone" className="text-[#E5C158]" />
              <span className="font-['Playfair_Display'] text-lg font-bold text-white">Sorteos<span className="text-[#E5C158]">Premium</span></span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((l) => (
                <Link key={l.path} to={l.path}
                  className={`text-sm transition-colors ${location.pathname === l.path ? "text-[#E5C158]" : "text-zinc-400 hover:text-white"}`}
                  data-testid={`nav-${l.path.replace("/", "") || "home"}`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white" data-testid="mobile-menu-btn">
              {menuOpen ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-[#0C0C0C] border-t border-white/10">
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((l) => (
                <Link key={l.path} to={l.path} onClick={() => setMenuOpen(false)}
                  className={`block py-2 text-sm ${location.pathname === l.path ? "text-[#E5C158]" : "text-zinc-400"}`}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main content with top padding for fixed header */}
      <main className="pt-16">{children}</main>

      {/* Footer */}
      <footer className="bg-[#0C0C0C] border-t border-white/10 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Ticket size={24} weight="duotone" className="text-[#E5C158]" />
                <span className="font-['Playfair_Display'] font-bold text-white">Sorteos<span className="text-[#E5C158]">Premium</span></span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed">
                Plataforma de sorteos con boletos seguros y verificación en línea.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Enlaces</h4>
              <div className="space-y-2">
                {navLinks.map((l) => (
                  <Link key={l.path} to={l.path} className="block text-zinc-500 text-sm hover:text-[#E5C158] transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Legal</h4>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Este sorteo se realiza conforme a la normativa aplicable. Permiso SEGOB: [número de permiso].
              </p>
              <p className="text-zinc-600 text-xs mt-4">&copy; {new Date().getFullYear()} SorteosPremium. Todos los derechos reservados.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
