import { Link } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { useGetDashboardSummary, useGetRecentAnalyses } from "@workspace/api-client-react";
import { BarChart3, TrendingUp, Building2, Star, ArrowRight, MapPin, Calendar, ChevronRight, Search, Layers } from "lucide-react";
import { formatBOB, formatPercent, getPropertyTypeLabel, formatDate, getScoreBg } from "@/lib/utils";

const STRATEGY_LABELS: Record<string, string> = { turistico: "Turístico / Airbnb", temporal: "Temporal", tradicional: "Tradicional" };

const ENTRY_POINTS = [
  { href: "/propiedades", title: "Buscar Propiedades", text: "Ventas, alquileres y temporales con filtros avanzados", cta: "Explorar listado", icon: Search, cls: "from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600", sub: "text-blue-200" },
  { href: "/analizar", title: "Analizar Inversión", text: "ROI, estrategia óptima, comparables y backtesting", cta: "Nuevo análisis", icon: TrendingUp, cls: "from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600", sub: "text-emerald-200" },
  { href: "/tendencias", title: "Explorar Zonas", text: "Tendencias, ocupación y rentabilidad por zona SCZ", cta: "Ver zonas", icon: Layers, cls: "from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600", sub: "text-violet-200" },
];

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: recentAnalyses, isLoading: recentLoading } = useGetRecentAnalyses();

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Panel del Agente</h1>
          <p className="text-sm text-gray-500 mt-0.5">Herramientas para tu trabajo diario en Santa Cruz de la Sierra</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {ENTRY_POINTS.map(({ href, title, text, cta, icon: Icon, cls, sub }) => (
            <Link href={href} key={href}>
              <div className={`group bg-gradient-to-br ${cls} rounded-2xl p-6 text-white cursor-pointer transition-all shadow-md hover:shadow-lg`}>
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-white" />
                </div>
                <h2 className="text-lg font-bold mb-1">{title}</h2>
                <p className={`text-sm ${sub} leading-snug`}>{text}</p>
                <div className={`mt-4 flex items-center gap-1 text-sm ${sub} group-hover:text-white transition-colors`}>
                  <span>{cta}</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard title="Total Análisis" value={summaryLoading ? "—" : String(summary?.totalAnalyses ?? 0)} subtitle="propiedades analizadas" icon={<Building2 size={18} />} accent="blue" />
          <KpiCard title="ROI Promedio" value={summaryLoading ? "—" : formatPercent(summary?.averageRoi ?? 0)} subtitle="retorno neto estimado" icon={<TrendingUp size={18} />} accent="emerald" />
          <KpiCard title="Renta Mensual Prom." value={summaryLoading ? "—" : formatBOB(summary?.averageMonthlyRent ?? 0)} subtitle="ingreso mensual estimado" icon={<BarChart3 size={18} />} accent="gold" />
          <KpiCard title="Score Prom." value={summaryLoading ? "—" : `${summary?.averageInvestmentScore ?? 0} / 100`} subtitle="calificación inversión" icon={<Star size={18} />} accent="navy" />
        </div>

        {!summaryLoading && summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2.5 mb-1">
                <MapPin size={15} className="text-blue-600" />
                <span className="text-sm font-semibold text-gray-700">Zona Más Analizada</span>
              </div>
              <p className="text-xl font-bold text-gray-900 capitalize">{summary.topZone}</p>
              <p className="text-xs text-gray-400 mt-0.5">{summary.analysesThisMonth} análisis este mes</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2.5 mb-1">
                <Star size={15} className="text-amber-500" />
                <span className="text-sm font-semibold text-gray-700">Estrategia Más Rentable</span>
              </div>
              <p className="text-xl font-bold text-gray-900">{STRATEGY_LABELS[summary.bestStrategy] ?? summary.bestStrategy}</p>
              <p className="text-xs text-gray-400 mt-0.5">recomendada con mayor frecuencia</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Análisis Recientes</h2>
            <Link href="/historial">
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">Ver todos <ChevronRight size={14} /></button>
            </Link>
          </div>

          {recentLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />)}
            </div>
          ) : !recentAnalyses || recentAnalyses.length === 0 ? (
            <div className="p-12 text-center">
              <Building2 size={36} className="text-gray-200 mx-auto mb-3" />
              <p className="font-semibold text-gray-900 mb-1">No hay análisis aún</p>
              <p className="text-sm text-gray-400 mb-5">Analiza tu primera propiedad para obtener ROI, comparables y estrategia</p>
              <Link href="/analizar">
                <button className="px-5 py-2.5 text-sm font-semibold text-white gradient-blue rounded-lg shadow-sm hover:opacity-90 transition-opacity">Analizar primera propiedad</button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentAnalyses.map(analysis => (
                <Link href={`/resultados/${analysis.id}`} key={analysis.id}>
                  <div className="px-4 sm:px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <Building2 size={16} className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{analysis.address}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-400 capitalize">{analysis.zone}</span>
                          <span className="text-gray-200">·</span>
                          <span className="text-xs text-gray-400">{getPropertyTypeLabel(analysis.propertyType)}</span>
                          <span className="text-gray-200">·</span>
                          <span className="text-xs text-gray-400">{analysis.bedrooms} dorm.</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-gray-400">ROI Neto</p>
                        <p className="text-sm font-bold text-emerald-600">{formatPercent(analysis.roi)}</p>
                      </div>
                      <div className={`text-xs font-medium px-2.5 py-1 rounded-full border hidden md:block ${getScoreBg(analysis.investmentScore)}`}>
                        Score {Math.round(analysis.investmentScore)}
                      </div>
                      <div className="text-xs text-gray-300 hidden lg:flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(analysis.createdAt)}
                      </div>
                      <ChevronRight size={16} className="text-gray-300" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
