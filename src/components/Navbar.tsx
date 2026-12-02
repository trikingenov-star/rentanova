import { Link, useLocation } from "wouter";
import { Menu, X, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const MOBILE_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/propiedades", label: "Buscar Propiedades" },
  { href: "/analizar", label: "Nuevo Análisis" },
  { href: "/tendencias", label: "Explorar Zonas" },
  { href: "/mis-publicaciones", label: "Mis Publicaciones" },
  { href: "/publicar", label: "Publicar en Portales" },
  { href: "/historial", label: "Historial" },
];

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLanding = location === "/";

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-200",
      isLanding ? "bg-transparent" : "bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href={isAuthenticated ? "/dashboard" : "/"}>
          <div className="flex items-center cursor-pointer">
            <div className="px-3 py-1.5 rounded-xl bg-[#2020cc]">
              <Logo size="sm" variant="dark" />
            </div>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {!isAuthenticated ? (
            <>
              <NavLink href="/" label="Inicio" isLanding={isLanding} />
              <Link href="/login">
                <button className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">Iniciar sesión</button>
              </Link>
              <Link href="/login">
                <button className="px-4 py-2 text-sm font-semibold text-white gradient-blue rounded-lg hover:opacity-90 transition-opacity shadow-sm">Comenzar gratis</button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/dashboard">
                <button className={cn("text-sm font-medium transition-colors", location === "/dashboard" ? "text-blue-600" : "text-gray-600 hover:text-gray-900")}>
                  Dashboard
                </button>
              </Link>
              <Link href="/analizar">
                <button className="px-4 py-2 text-sm font-semibold text-white gradient-blue rounded-lg hover:opacity-90 transition-opacity shadow-sm">Nuevo Análisis</button>
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-xs font-bold text-blue-700">{user?.name?.charAt(0) ?? "U"}</span>
                </div>
                <button onClick={logout} className="text-gray-400 hover:text-gray-600 transition-colors" title="Cerrar sesión">
                  <LogOut size={16} />
                </button>
              </div>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menú">
          {mobileOpen
            ? <X size={20} className={isLanding ? "text-white" : "text-gray-700"} />
            : <Menu size={20} className={isLanding ? "text-white" : "text-gray-700"} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-1">
          {!isAuthenticated ? (
            <>
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <button className="w-full text-left text-sm font-medium text-gray-700 py-2">Iniciar sesión</button>
              </Link>
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <button className="w-full px-4 py-2.5 text-sm font-semibold text-white gradient-blue rounded-lg">Comenzar gratis</button>
              </Link>
            </>
          ) : (
            <>
              {MOBILE_LINKS.map(l => (
                <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}>
                  <button className={cn("w-full text-left text-sm font-medium py-2", location.startsWith(l.href) ? "text-blue-600" : "text-gray-700")}>
                    {l.label}
                  </button>
                </Link>
              ))}
              <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full text-left text-sm font-medium text-red-600 py-2">
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

function NavLink({ href, label, isLanding }: { href: string; label: string; isLanding: boolean }) {
  return (
    <Link href={href}>
      <button className={cn("text-sm font-medium transition-colors", isLanding ? "text-white/80 hover:text-white" : "text-gray-600 hover:text-gray-900")}>
        {label}
      </button>
    </Link>
  );
}
