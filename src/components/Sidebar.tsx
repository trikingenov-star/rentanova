import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, History, TrendingUp,
  LogOut, FlaskConical, Zap, Star, Crown, Search, Layers, Share2, Home, FolderOpen
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";

const HERRAMIENTAS = [
  { href: "/propiedades", label: "Buscar Propiedades", icon: Search },
  { href: "/analizar", label: "Analizar Inversión", icon: TrendingUp },
  { href: "/tendencias", label: "Explorar Zonas", icon: Layers },
  { href: "/publicar", label: "Publicar en Portales", icon: Share2 },
];

const MIS_DATOS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mis-publicaciones", label: "Mis Publicaciones", icon: FolderOpen },
  { href: "/historial", label: "Historial", icon: History },
  { href: "/backtesting", label: "Backtesting", icon: FlaskConical },
];

const PLAN_CONFIG = {
  free: { label: "Free", icon: Home, color: "text-slate-400", bg: "bg-white/5", border: "border-white/10" },
  pro: { label: "Pro", icon: Zap, color: "text-blue-400", bg: "bg-blue-600/10", border: "border-blue-500/30" },
  agency: { label: "Agencia", icon: Crown, color: "text-emerald-400", bg: "bg-emerald-600/10", border: "border-emerald-500/30" },
};

function NavItem({ href, label, icon: Icon, badge }: { href: string; label: string; icon: React.ComponentType<{ size?: number }>; badge?: React.ReactNode }) {
  const [location] = useLocation();
  const active = location === href || (href !== "/dashboard" && location.startsWith(href));

  return (
    <Link href={href}>
      <div className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer",
        active ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"
      )}>
        <Icon size={17} />
        <span className="flex-1">{label}</span>
        {badge}
      </div>
    </Link>
  );
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const { tier, analysesThisMonth, analysesLimit, canAnalyze, remainingFree } = usePlan();

  const plan = PLAN_CONFIG[tier];
  const PlanIcon = plan.icon;
  const usedPct = tier === "free" ? (analysesThisMonth / analysesLimit) * 100 : 100;

  return (
    <aside className="w-64 min-h-screen gradient-navy flex flex-col shadow-xl overflow-y-auto">
      <div className="p-6">
        <Logo size="md" variant="dark" />
        <p className="mt-1.5 text-xs text-slate-400">Plataforma para agentes SCZ</p>
      </div>

      <div className="px-3 py-2">
        <p className="px-3 mb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Herramientas</p>
        <nav className="space-y-0.5">
          {HERRAMIENTAS.map(({ href, label, icon }) => (
            <NavItem
              key={href} href={href} label={label} icon={icon}
              badge={href === "/analizar" && tier === "free" ? (
                <span className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                  !canAnalyze ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"
                )}>
                  {remainingFree}/{analysesLimit}
                </span>
              ) : undefined}
            />
          ))}
        </nav>
      </div>

      <div className="px-3 py-2 mt-2">
        <p className="px-3 mb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Mis Datos</p>
        <nav className="space-y-0.5">
          {MIS_DATOS.map(({ href, label, icon }) => (
            <NavItem key={href} href={href} label={label} icon={icon} />
          ))}
        </nav>
      </div>

      {tier === "free" && (
        <div className="px-3 mt-3">
          <div className="rounded-xl border border-blue-500/20 bg-blue-950/30 p-3">
            <div className="flex items-center gap-2 mb-2">
              <Star size={13} className="text-amber-400" />
              <span className="text-xs font-semibold text-white">Oferta Fundadores</span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2.5 leading-relaxed">
              Plan Pro a <span className="text-blue-300 font-semibold">$9/mes de por vida</span>
            </p>
            <div className="mb-2">
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>Análisis usados</span>
                <span className={!canAnalyze ? "text-red-400 font-semibold" : "text-slate-400"}>
                  {analysesThisMonth}/{analysesLimit}
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-white/10">
                <div
                  className={cn("h-full rounded-full transition-all", !canAnalyze ? "bg-red-500" : "bg-blue-500")}
                  style={{ width: `${Math.min(usedPct, 100)}%` }}
                />
              </div>
            </div>
            <Link href="/precios">
              <div className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[11px] font-semibold text-white text-center cursor-pointer transition-all">
                Ver planes Pro →
              </div>
            </Link>
          </div>
        </div>
      )}

      {tier !== "free" && (
        <div className="px-3 mt-3">
          <Link href="/precios">
            <div className={cn("rounded-xl border p-3 cursor-pointer transition-all hover:brightness-110", plan.bg, plan.border)}>
              <div className="flex items-center gap-2">
                <PlanIcon size={14} className={plan.color} />
                <span className={cn("text-xs font-semibold", plan.color)}>Plan {plan.label}</span>
                <span className="ml-auto text-[10px] text-slate-500">Activo</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Análisis ilimitados</p>
            </div>
          </Link>
        </div>
      )}

      <div className="mt-auto p-3">
        <div className="rounded-lg bg-white/5 p-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-xs font-bold text-white">{user?.name?.charAt(0) ?? "U"}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name ?? "Usuario"}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email ?? ""}</p>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
        >
          <LogOut size={15} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
