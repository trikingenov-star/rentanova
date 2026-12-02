import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/AppLayout";
import { Link } from "wouter";
import {
  TrendingUp, Rocket, Zap, Building2, MapPin, ArrowRight,
  Clock, Star, BarChart2, ChevronUp, Minus, AlertTriangle,
  HardHat, CheckCircle, Info
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface FutureProject {
  name: string;
  type: string;
  expectedCompletion: string;
  valueImpact: string;
  impactPct: number;
  status: string;
}

interface ZoneDevelopmentProfile {
  zoneId: string;
  outlook: string;
  outlookLabel: string;
  currentAvgPriceUsd: number;
  projected3yrGrowthPct: number;
  projected5yrGrowthPct: number;
  annualAppreciationPct: number;
  attractivenessScore: number;
  attractivenessTrend: string;
  catalysts: string[];
  risks: string[];
  projects: FutureProject[];
  investorNote: string;
}

function useTendencias() {
  return useQuery<{ zones: ZoneDevelopmentProfile[]; updatedAt: string }>({
    queryKey: ["tendencias"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/tendencias`);
      if (!res.ok) throw new Error("Error cargando tendencias");
      return res.json();
    },
    staleTime: 10 * 60 * 1000,
  });
}

const TREND_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  fuerte_ascenso: { label: "Fuerte ascenso", icon: <Rocket size={11} />, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  ascenso:        { label: "En ascenso",      icon: <TrendingUp size={11} />, color: "text-blue-700",    bg: "bg-blue-50 border-blue-200" },
  estable:        { label: "Estable",          icon: <Minus size={11} />,      color: "text-slate-700",   bg: "bg-slate-50 border-slate-200" },
  maduro:         { label: "Maduro",           icon: <Star size={11} />,        color: "text-amber-700",   bg: "bg-amber-50 border-amber-200" },
};

const OUTLOOK_COLOR: Record<string, string> = {
  muy_positivo: "text-emerald-600",
  positivo:     "text-blue-600",
  moderado:     "text-amber-600",
  cautela:      "text-red-600",
};

const STATUS_DOT: Record<string, string> = {
  en_construccion: "bg-emerald-400",
  aprobado:        "bg-blue-400",
  planificado:     "bg-amber-400",
};

function ScoreBar({ score }: { score: number }) {
  const color = score >= 85 ? "bg-emerald-500" : score >= 70 ? "bg-blue-500" : score >= 55 ? "bg-amber-500" : "bg-slate-400";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${score}%` }} />
      </div>
      <span className={cn("text-xs font-bold w-7 text-right", color.replace("bg-", "text-"))}>{score}</span>
    </div>
  );
}

export default function Tendencias() {
  const { data, isLoading, error } = useTendencias();

  const ZONE_DISPLAY_NAMES: Record<string, string> = {
    equipetrol: "Equipetrol",
    urubo: "Urubo",
    sirari: "Sirari",
    norte: "Norte",
    palermo: "Palermo",
    santos_dumont: "Santos Dumont",
    doble_via_la_guardia: "Doble Vía La Guardia",
    centro: "Centro",
    sur: "Sur",
    urbari: "Urbarí",
    universitaria_norte: "Universitaria Norte",
    hamacas: "Hamacas",
    radial_26: "Radial 26",
    paragüitas: "Paragüitas",
    remanso: "Remanso",
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 max-w-6xl mx-auto space-y-4">
          <div className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout>
        <div className="p-6 flex items-center justify-center min-h-96">
          <div className="text-center">
            <AlertTriangle size={40} className="text-amber-400 mx-auto mb-3" />
            <p className="font-semibold text-gray-900">Error al cargar las tendencias</p>
            <p className="text-sm text-gray-400 mt-1">Intenta recargar la página</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const { zones, updatedAt } = data;
  const topZones = zones.filter(z => z.attractivenessTrend === "fuerte_ascenso" || z.attractivenessTrend === "ascenso");

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <Rocket size={22} className="text-emerald-600" />
            <h1 className="text-2xl font-bold text-gray-900">Zonas en Ascenso</h1>
          </div>
          <p className="text-sm text-gray-500 mt-0.5 ml-8">
            Análisis de plusvalía, proyectos urbanísticos y atractivo inversor · SCZ {new Date().getFullYear()}
          </p>
        </div>

        {/* Summary strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-black text-emerald-600">{topZones.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">Zonas en ascenso</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-black text-blue-600">
              {zones.reduce((s, z) => s + z.projects.length, 0)}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Proyectos activos</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-black text-amber-600">
              +{Math.round(zones.reduce((s, z) => s + z.annualAppreciationPct, 0) / zones.length * 10) / 10}%
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Apreciación promedio/año</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-black text-slate-700">
              {zones.filter(z => z.outlook === "muy_positivo").length}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Perspectiva muy positiva</p>
          </div>
        </div>

        {/* Zones ranking */}
        <div className="space-y-4">
          {zones.map((zone, rank) => {
            const trendCfg = TREND_CONFIG[zone.attractivenessTrend] ?? TREND_CONFIG.estable;
            const displayName = ZONE_DISPLAY_NAMES[zone.zoneId] ?? zone.zoneId;
            const inConstruction = zone.projects.filter(p => p.status === "en_construccion").length;

            return (
              <div key={zone.zoneId} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                {/* Top bar */}
                <div className="flex items-center gap-3 px-5 pt-5 pb-4">
                  {/* Rank */}
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black flex-shrink-0",
                    rank === 0 ? "bg-amber-50 text-amber-600 border border-amber-200"
                    : rank === 1 ? "bg-slate-100 text-slate-600"
                    : rank === 2 ? "bg-orange-50 text-orange-600 border border-orange-200"
                    : "bg-gray-50 text-gray-400"
                  )}>
                    {rank + 1}
                  </div>

                  {/* Zone name + trend */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-gray-900">{displayName}</h2>
                      <span className={cn(
                        "flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                        trendCfg.bg, trendCfg.color
                      )}>
                        {trendCfg.icon}
                        {trendCfg.label}
                      </span>
                    </div>
                    <p className={cn("text-xs font-medium mt-0.5", OUTLOOK_COLOR[zone.outlook] ?? "text-gray-500")}>
                      {zone.outlookLabel}
                    </p>
                  </div>

                  {/* Score */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-gray-400 mb-1">Atractivo</p>
                    <div className="w-28">
                      <ScoreBar score={zone.attractivenessScore} />
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  {/* Key metrics row */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-gray-400 mb-0.5">Apreciación anual</p>
                      <p className="text-base font-bold text-emerald-600">+{zone.annualAppreciationPct}%</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-gray-400 mb-0.5">Plusvalía 5 años</p>
                      <p className="text-base font-bold text-blue-600">+{zone.projected5yrGrowthPct}%</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-gray-400 mb-0.5">Precio actual</p>
                      <p className="text-base font-bold text-gray-800">${zone.currentAvgPriceUsd}/m²</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Projects column */}
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <HardHat size={11} />
                        Proyectos ({zone.projects.length})
                        {inConstruction > 0 && (
                          <span className="ml-1 text-[9px] bg-emerald-50 border border-emerald-200 text-emerald-600 px-1.5 py-0.5 rounded-full">
                            {inConstruction} en obra
                          </span>
                        )}
                      </p>
                      <div className="space-y-1.5">
                        {zone.projects.slice(0, 3).map((proj, pi) => (
                          <div key={pi} className="flex items-start gap-2 text-xs">
                            <div className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5", STATUS_DOT[proj.status] ?? "bg-gray-400")} />
                            <div className="flex-1 min-w-0">
                              <span className="font-medium text-gray-700 leading-tight line-clamp-1">{proj.name}</span>
                              <span className="text-gray-400 ml-1.5">+{proj.impactPct}% valor · {proj.expectedCompletion}</span>
                            </div>
                          </div>
                        ))}
                        {zone.projects.length > 3 && (
                          <p className="text-xs text-gray-400 pl-3.5">+{zone.projects.length - 3} proyectos más</p>
                        )}
                      </div>
                    </div>

                    {/* Catalysts column */}
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Zap size={11} />
                        Catalizadores
                      </p>
                      <ul className="space-y-1.5">
                        {zone.catalysts.slice(0, 2).map((c, ci) => (
                          <li key={ci} className="flex items-start gap-1.5 text-xs text-gray-600">
                            <CheckCircle size={10} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Investor note (collapsible-style short version) */}
                  <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-3">
                    <p className="text-[11px] text-blue-700 leading-relaxed line-clamp-3">{zone.investorNote}</p>
                  </div>

                  {/* CTA */}
                  <div className="mt-4 flex justify-end">
                    <Link href={`/analizar?zone=${encodeURIComponent(zone.zoneId)}`}>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer transition-colors">
                        Analizar propiedad en {displayName}
                        <ArrowRight size={13} />
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer disclaimer */}
        <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-xl flex gap-3">
          <Info size={16} className="text-gray-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-gray-500 leading-relaxed">
            Datos actualizados al {updatedAt}. Proyectos basados en fuentes públicas: Plan Quinquenal Municipal SCZ, portales inmobiliarios y medios locales.
            Las proyecciones de plusvalía son estimaciones basadas en patrones históricos de zonas comparables y no garantizan rendimientos futuros.
            Siempre realice su propio análisis antes de invertir.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
