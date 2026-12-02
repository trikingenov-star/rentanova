import { useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import { useGetAnalyses, useDeleteAnalysis } from "@workspace/api-client-react";
import { Building2, Search, ChevronRight, Trash2, Calendar, PlusCircle } from "lucide-react";
import { formatBOB, formatPercent, getPropertyTypeLabel, formatDate, getScoreBg, cn } from "@/lib/utils";
import type { RentalEstimateResult } from "@/types";

const ZONES = [
  { value: "", label: "Todas las zonas" },
  { value: "equipetrol", label: "Equipetrol" },
  { value: "urubo", label: "Urubó" },
  { value: "sirari", label: "Sirari" },
  { value: "centro", label: "Centro" },
  { value: "norte", label: "Norte" },
  { value: "sur", label: "Sur" },
  { value: "urbari", label: "Urbarí" },
  { value: "hamacas", label: "Hamacas" },
  { value: "palermo", label: "Palermo" },
];

const STRATEGIES = [
  { value: "", label: "Todas las estrategias" },
  { value: "turistico", label: "Turístico / Airbnb" },
  { value: "temporal", label: "Temporal" },
  { value: "tradicional", label: "Tradicional" },
];

const STRATEGY_LABELS: Record<string, string> = { turistico: "Turístico", temporal: "Temporal", tradicional: "Tradicional" };

export default function History() {
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");
  const [strategyFilter, setStrategyFilter] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: analyses, isLoading, refetch } = useGetAnalyses(
    { zone: zoneFilter || undefined, strategy: strategyFilter || undefined, limit: 50 },
    { query: { queryKey: ["analyses", zoneFilter, strategyFilter] } }
  );
  const deleteAnalysis = useDeleteAnalysis();

  const filtered = analyses?.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (a.property?.address ?? "").toLowerCase().includes(q) || (a.property?.zone ?? "").toLowerCase().includes(q);
  });

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este análisis? Esta acción no se puede deshacer.")) return;
    setDeletingId(id);
    try {
      await deleteAnalysis.mutateAsync({ analysisId: id });
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Historial de Análisis</h1>
            <p className="text-sm text-gray-500 mt-0.5">{analyses?.length ?? 0} análisis guardados</p>
          </div>
          <Link href="/analizar">
            <button className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white gradient-blue rounded-xl shadow-sm hover:opacity-90 transition-opacity">
              <PlusCircle size={16} />
              Nuevo Análisis
            </button>
          </Link>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search" placeholder="Buscar por dirección o zona..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
          <select value={zoneFilter} onChange={e => setZoneFilter(e.target.value)} className="px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {ZONES.map(z => <option key={z.value} value={z.value}>{z.label}</option>)}
          </select>
          <select value={strategyFilter} onChange={e => setStrategyFilter(e.target.value)} className="px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {STRATEGIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />)}
            </div>
          ) : !filtered || filtered.length === 0 ? (
            <div className="p-16 text-center">
              <Building2 size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="font-semibold text-gray-900">
                {search || zoneFilter || strategyFilter ? "Sin resultados para los filtros aplicados" : "No hay análisis aún"}
              </p>
              <p className="text-sm text-gray-400 mb-5">{search ? "Prueba con otros términos de búsqueda" : "Crea tu primer análisis de propiedad"}</p>
              <Link href="/analizar">
                <button className="px-5 py-2.5 text-sm font-semibold text-white gradient-blue rounded-lg shadow-sm">Analizar propiedad</button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map(analysis => {
                const result = analysis.result as unknown as RentalEstimateResult | undefined;
                const bestStrategy = result?.bestStrategy ?? "tradicional";
                const strategyResult = result?.[bestStrategy as keyof RentalEstimateResult] as { base?: { roiNet?: number; monthlyRent?: number } } | undefined;
                const monthlyRent = strategyResult?.base?.monthlyRent ?? 0;
                const roi = strategyResult?.base?.roiNet ?? 0;
                const score = result?.scores?.overall ?? 0;
                const prop = analysis.property;

                return (
                  <div key={analysis.id} className="flex items-center gap-4 px-4 sm:px-5 py-4 hover:bg-gray-50 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <Building2 size={18} className="text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{prop?.address ?? analysis.title ?? "—"}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400 capitalize">{prop?.zone ?? ""}</span>
                        <span className="text-gray-200">·</span>
                        <span className="text-xs text-gray-400">{getPropertyTypeLabel(prop?.propertyType ?? "")}</span>
                        <span className="text-gray-200">·</span>
                        <span className="text-xs text-gray-400">{prop?.bedrooms ?? 0} dorm.</span>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs text-gray-400">{STRATEGY_LABELS[bestStrategy] ?? bestStrategy}</p>
                        <p className="text-sm font-bold text-gray-900">{formatBOB(monthlyRent)}/mes</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">ROI</p>
                        <p className="text-sm font-bold text-emerald-600">{formatPercent(roi)}</p>
                      </div>
                    </div>
                    <div className="hidden md:block">
                      <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full border", getScoreBg(score))}>{Math.round(score)}/100</span>
                    </div>
                    <div className="hidden lg:flex items-center gap-1 text-xs text-gray-300">
                      <Calendar size={12} />
                      {formatDate(analysis.createdAt)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Link href={`/resultados/${analysis.id}`}>
                        <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><ChevronRight size={16} /></button>
                      </Link>
                      <button
                        onClick={() => handleDelete(analysis.id)} disabled={deletingId === analysis.id}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {deletingId === analysis.id
                          ? <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                          : <Trash2 size={15} />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
