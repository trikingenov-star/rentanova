import { useState, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import { useGetProperties } from "@workspace/api-client-react";
import type { GetPropertiesParams } from "@workspace/api-client-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search, SlidersHorizontal, MapPin, Bed, Bath, Car,
  Maximize2, Building2, Home, Star, X, ChevronRight, MessageCircle,
  Plus, Trash2, TrendingUp, Loader2, ArrowRight, Facebook
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// Pre-fills the analysis form (AnalysisForm reads these query params)
function analyzeHref(p: { zone: string; propertyType: string; sqmBuilt: number | null; bedrooms: number | null; bathrooms?: number | null; furnished?: boolean; addressText: string; priceSaleUsd: number | null }) {
  const q = new URLSearchParams({ zone: p.zone, propertyType: p.propertyType, address: p.addressText });
  if (p.sqmBuilt) q.set("builtAreaM2", String(p.sqmBuilt));
  if (p.bedrooms != null) q.set("bedrooms", String(Math.min(p.bedrooms, 5)));
  if (p.bathrooms) q.set("bathrooms", String(Math.min(Math.max(p.bathrooms, 1), 4)));
  if (p.furnished) q.set("furnished", "true");
  if (p.priceSaleUsd) q.set("purchasePrice", String(Math.round(p.priceSaleUsd * 6.9)));
  return `/analizar?${q.toString()}`;
}


interface MiPropiedad {
  id: number; title: string; operationType: string; propertyType: string;
  zone: string; addressText: string; bedrooms: number | null;
  bathrooms: number | null; garages: number; sqmBuilt: number | null;
  furnished: boolean; priceSaleUsd: number | null; rentMonthlyUsd: number | null;
  rentMonthlyBob: number | null; nightlyRateUsd: number | null;
  images: string[] | null; agentName: string | null; agentPhone: string | null;
  status: string; createdAt: string;
}

function formatMiPrecio(p: MiPropiedad): string {
  if (p.priceSaleUsd) return `$${p.priceSaleUsd.toLocaleString("es-BO")} USD`;
  if (p.rentMonthlyBob) return `Bs. ${p.rentMonthlyBob.toLocaleString("es-BO")}/mes`;
  if (p.rentMonthlyUsd) return `$${p.rentMonthlyUsd} USD/mes`;
  if (p.nightlyRateUsd) return `$${p.nightlyRateUsd} USD/noche`;
  return "—";
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const OPERATION_LABELS: Record<string, { label: string; color: string }> = {
  venta:                { label: "Venta",     color: "bg-blue-100 text-blue-700" },
  alquiler_tradicional: { label: "Alquiler",  color: "bg-emerald-100 text-emerald-700" },
  alquiler_temporal:    { label: "Temporal",  color: "bg-amber-100 text-amber-700" },
  airbnb:               { label: "Airbnb",   color: "bg-rose-100 text-rose-700" },
};

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  departamento: "Departamento",
  casa: "Casa",
  penthouse: "Penthouse",
  estudio: "Estudio / Studio",
  terreno: "Terreno",
  oficina: "Oficina",
  local_comercial: "Local Comercial",
};

const ZONE_LABELS: Record<string, string> = {
  equipetrol: "Equipetrol",
  sirari: "Sirari",
  norte: "Norte",
  sur: "Sur",
  centro: "Centro Histórico",
  urbari: "Urbarí",
  urubo: "Urubó",
  palermo: "Palermo",
  "paragüitas": "Paragüitas",
  santos_dumont: "Santos Dumont",
  universitaria_norte: "Universitaria Norte",
  hamacas: "Hamacas",
  doble_via_la_guardia: "Doble Vía La Guardia",
  radial_26: "Radial 26",
  remanso: "Remanso",
  oeste: "Zona Oeste",
  este: "Zona Este",
};

interface SeedProperty {
  id: number;
  title: string;
  operationType: string;
  propertyType: string;
  zone: string;
  subzone?: string;
  addressText: string;
  bedrooms?: number;
  bathrooms?: number;
  garages: number;
  sqmBuilt?: number;
  furnished: boolean;
  priceSaleUsd?: number;
  rentMonthlyUsd?: number;
  rentMonthlyBob?: number;
  nightlyRateUsd?: number;
  amenities: string[];
  agentName: string;
  agentPhone: string;
  verified: boolean;
  images?: string[];
}

function formatPrice(p: SeedProperty): string {
  if (p.operationType === "venta" && p.priceSaleUsd) {
    return `$${p.priceSaleUsd.toLocaleString("es-BO")} USD`;
  }
  if (p.operationType === "airbnb" && p.nightlyRateUsd) {
    return `$${p.nightlyRateUsd} USD/noche`;
  }
  if (p.rentMonthlyBob) {
    return `Bs. ${p.rentMonthlyBob.toLocaleString("es-BO")}/mes`;
  }
  if (p.rentMonthlyUsd) {
    return `$${p.rentMonthlyUsd} USD/mes`;
  }
  return "—";
}

function buildWhatsAppUrl(phone: string, property: SeedProperty): string {
  const clean = phone.replace(/\s+/g, "").replace("+", "");
  const msg = encodeURIComponent(
    `Hola, vi la propiedad *${property.title}* en EmpowEReal y me interesa. ¿Podemos coordinar una visita?`
  );
  return `https://wa.me/${clean}?text=${msg}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────────────────────

export default function BuscarPropiedades() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"todas" | "mis">("todas");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<GetPropertiesParams>({});
  const [showFilters, setShowFilters] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  // ── Todas las propiedades (catálogo demo) ─────────────────────────────────
  const params: GetPropertiesParams = {
    ...filters,
    ...(search.trim() ? { search: search.trim() } : {}),
    limit: 50,
  };
  const { data, isLoading, error } = useGetProperties(params, {
    query: { staleTime: 60_000 }
  });
  const properties = data?.properties ?? [];

  // ── Mis propiedades (DB) ──────────────────────────────────────────────────
  const { data: misData, isLoading: misLoading } = useQuery<{ total: number; properties: MiPropiedad[] }>({
    queryKey: ["mis-propiedades"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/mis-propiedades`);
      if (!res.ok) throw new Error("Error cargando mis propiedades");
      return res.json();
    },
    staleTime: 30_000,
  });
  const misProps = misData?.properties ?? [];

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_BASE}/api/mis-propiedades/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error eliminando");
    },
    onMutate: (id) => setDeletingId(id),
    onSettled: () => {
      setDeletingId(null);
      queryClient.invalidateQueries({ queryKey: ["mis-propiedades"] });
    },
  });

  const updateFilter = useCallback((key: keyof GetPropertiesParams, value: string | number | boolean | undefined) => {
    setFilters(prev => {
      const next = { ...prev };
      if (value === "" || value === undefined) {
        delete next[key];
      } else {
        (next as Record<string, unknown>)[key] = value;
      }
      return next;
    });
  }, []);

  const clearFilters = () => {
    setFilters({});
    setSearch("");
  };

  const activeFilterCount = Object.keys(filters).length + (search ? 1 : 0);

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Propiedades</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {activeTab === "todas"
                ? (isLoading ? "Cargando..." : `${data?.total ?? 0} propiedades en Santa Cruz`)
                : (misLoading ? "Cargando..." : `${misProps.length} publicación${misProps.length !== 1 ? "es" : ""} tuya${misProps.length !== 1 ? "s" : ""}`)}
            </p>
          </div>
          {activeTab === "mis" && (
            <button
              onClick={() => navigate("/nueva-propiedad")}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition shadow-sm"
            >
              <Plus size={15} />
              Nueva propiedad
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 p-1 bg-gray-100 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("todas")}
            className={cn(
              "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
              activeTab === "todas"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            Todas las propiedades
          </button>
          <button
            onClick={() => setActiveTab("mis")}
            className={cn(
              "flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
              activeTab === "mis"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            Mis publicaciones
            {misProps.length > 0 && (
              <span className={cn(
                "text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center",
                activeTab === "mis" ? "bg-blue-600 text-white" : "bg-gray-400 text-white"
              )}>
                {misProps.length}
              </span>
            )}
          </button>
        </div>

        {/* ═══════════════════════════════════════════════════════ MIS PROPIEDADES */}
        {activeTab === "mis" && (
          <div>
            {misLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-60 bg-gray-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : misProps.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Building2 size={24} className="text-gray-300" />
                </div>
                <h2 className="text-base font-bold text-gray-900 mb-2">Aún no tienes publicaciones</h2>
                <p className="text-sm text-gray-500 mb-5">
                  Crea tu primera propiedad para publicarla y compartirla.
                </p>
                <button
                  onClick={() => navigate("/nueva-propiedad")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition shadow-sm mx-auto"
                >
                  <Plus size={15} />
                  Crear primera propiedad
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {misProps.map(p => (
                  <MiPropiedadCard
                    key={p.id}
                    p={p}
                    onDelete={(id) => deleteMutation.mutate(id)}
                    deleting={deletingId === p.id && deleteMutation.isPending}
                  />
                ))}
                {/* Add card */}
                <button
                  onClick={() => navigate("/nueva-propiedad")}
                  className="min-h-[200px] rounded-2xl border-2 border-dashed border-gray-200 hover:border-blue-400 hover:bg-blue-50/30 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-blue-500 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-blue-100 flex items-center justify-center transition">
                    <Plus size={20} />
                  </div>
                  <span className="text-sm font-medium">Agregar propiedad</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════ TODAS (filtros + catálogo) */}
        {activeTab === "todas" && <>

        {/* Barra de búsqueda */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por zona, dirección, descripción..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(v => !v)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border transition",
              showFilters ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
            )}
          >
            <SlidersHorizontal size={15} />
            Filtros
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-blue-600 text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-gray-500 hover:text-red-500 transition">
              <X size={14} /> Limpiar
            </button>
          )}
        </div>

        {/* Panel de filtros */}
        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-5 grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Tipo de operación */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Operación</label>
              <select
                value={filters.operationType ?? ""}
                onChange={e => updateFilter("operationType", e.target.value || undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">Todas</option>
                <option value="venta">Venta</option>
                <option value="alquiler_tradicional">Alquiler Tradicional</option>
                <option value="alquiler_temporal">Alquiler Temporal</option>
                <option value="airbnb">Airbnb / STR</option>
              </select>
            </div>

            {/* Tipo de propiedad */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Tipo</label>
              <select
                value={filters.propertyType ?? ""}
                onChange={e => updateFilter("propertyType", e.target.value || undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">Todos</option>
                <option value="departamento">Departamento</option>
                <option value="casa">Casa</option>
                <option value="penthouse">Penthouse</option>
                <option value="estudio">Estudio</option>
                <option value="oficina">Oficina</option>
                <option value="terreno">Terreno</option>
                <option value="local_comercial">Local Comercial</option>
              </select>
            </div>

            {/* Zona */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Zona</label>
              <select
                value={filters.zone ?? ""}
                onChange={e => updateFilter("zone", e.target.value || undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">Todas las zonas</option>
                {Object.entries(ZONE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            {/* Dormitorios mínimos */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Dorm. mínimos</label>
              <select
                value={filters.bedroomsMin ?? ""}
                onChange={e => updateFilter("bedroomsMin", e.target.value ? parseInt(e.target.value) : undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">Cualquiera</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
            </div>

            {/* Precio máximo */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Precio máx.</label>
              <input
                type="number"
                placeholder="p.ej. 200000"
                value={filters.priceMax ?? ""}
                onChange={e => updateFilter("priceMax", e.target.value ? parseFloat(e.target.value) : undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* M² mínimos */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">M² construidos mín.</label>
              <input
                type="number"
                placeholder="p.ej. 60"
                value={filters.sqmMin ?? ""}
                onChange={e => updateFilter("sqmMin", e.target.value ? parseFloat(e.target.value) : undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Amoblado */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Amoblado</label>
              <select
                value={filters.furnished === undefined ? "" : filters.furnished ? "true" : "false"}
                onChange={e => updateFilter("furnished", e.target.value === "" ? undefined : e.target.value === "true")}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">Indiferente</option>
                <option value="true">Amoblado</option>
                <option value="false">Sin muebles</option>
              </select>
            </div>

            {/* Parqueo */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Parqueo mín.</label>
              <select
                value={filters.garagesMin ?? ""}
                onChange={e => updateFilter("garagesMin", e.target.value ? parseInt(e.target.value) : undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">Cualquiera</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
              </select>
            </div>
          </div>
        )}

        {/* Resultados */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                <div className="h-4 bg-gray-100 rounded mb-3 w-2/3" />
                <div className="h-3 bg-gray-100 rounded mb-2 w-full" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-red-500 text-sm">Error al cargar propiedades. Intenta de nuevo.</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-16">
            <Building2 size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="font-semibold text-gray-900 mb-1">Sin resultados</p>
            <p className="text-sm text-gray-400 mb-4">Prueba con otros filtros o amplía tu búsqueda</p>
            <button onClick={clearFilters} className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {properties.map((p: SeedProperty) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
        </>}
      </div>
    </AppLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Card de propiedad
// ─────────────────────────────────────────────────────────────────────────────
function PropertyCard({ property: p }: { property: SeedProperty }) {
  const op = OPERATION_LABELS[p.operationType] ?? { label: p.operationType, color: "bg-gray-100 text-gray-600" };
  const waUrl = buildWhatsAppUrl(p.agentPhone, p);

  const PROP_ICONS: Record<string, React.ReactNode> = {
    departamento: <Building2 size={16} className="text-blue-600" />,
    casa: <Home size={16} className="text-emerald-600" />,
    penthouse: <Star size={16} className="text-amber-600" />,
    estudio: <Maximize2 size={16} className="text-violet-600" />,
    oficina: <Building2 size={16} className="text-slate-600" />,
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
      {/* Foto principal */}
      {p.images && p.images.length > 0 ? (
        <div className="rounded-t-2xl h-44 overflow-hidden relative">
          <img
            src={p.images[0]}
            alt={p.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {/* Badge operación superpuesto */}
          <div className="absolute top-2.5 left-2.5">
            <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm backdrop-blur-sm", op.color)}>
              {op.label}
            </span>
          </div>
          {p.verified && (
            <div className="absolute top-2.5 right-2.5">
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm">
                ✓ Verificado
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className={cn(
          "rounded-t-2xl h-44 flex items-center justify-center relative",
          p.operationType === "venta" ? "bg-blue-50" :
          p.operationType === "airbnb" ? "bg-rose-50" :
          p.operationType === "alquiler_temporal" ? "bg-amber-50" : "bg-emerald-50"
        )}>
          <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
            {PROP_ICONS[p.propertyType] ?? <Building2 size={20} className="text-gray-400" />}
          </div>
          <div className="absolute top-2.5 left-2.5">
            <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", op.color)}>{op.label}</span>
          </div>
        </div>
      )}

      {/* Contenido */}
      <div className="p-4 flex flex-col flex-1">
        {/* Badges — operación y verificado ya se muestran sobre la foto */}
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", op.color)}>
            {op.label}
          </span>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
            {PROPERTY_TYPE_LABELS[p.propertyType] ?? p.propertyType}
          </span>
          {p.furnished && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
              Amoblado
            </span>
          )}
        </div>

        {/* Título */}
        <h3 className="text-sm font-semibold text-gray-900 leading-snug mb-1.5 line-clamp-2">
          {p.title}
        </h3>

        {/* Zona + dirección */}
        <div className="flex items-center gap-1.5 mb-3">
          <MapPin size={12} className="text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-500 truncate">
            {ZONE_LABELS[p.zone] ?? p.zone} · {p.addressText.split(",")[0]}
          </span>
        </div>

        {/* Características */}
        <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
          {p.bedrooms !== undefined && (
            <div className="flex items-center gap-1">
              <Bed size={12} />
              <span>{p.bedrooms === 0 ? "Studio" : `${p.bedrooms} dorm.`}</span>
            </div>
          )}
          {p.bathrooms !== undefined && (
            <div className="flex items-center gap-1">
              <Bath size={12} />
              <span>{p.bathrooms} baño{p.bathrooms !== 1 ? "s" : ""}</span>
            </div>
          )}
          {p.sqmBuilt !== undefined && (
            <div className="flex items-center gap-1">
              <Maximize2 size={12} />
              <span>{p.sqmBuilt} m²</span>
            </div>
          )}
          {p.garages > 0 && (
            <div className="flex items-center gap-1">
              <Car size={12} />
              <span>{p.garages}</span>
            </div>
          )}
        </div>

        {/* Precio */}
        <div className="mb-4 mt-auto">
          <p className="text-lg font-bold text-gray-900">{formatPrice(p)}</p>
        </div>

        {/* Acciones */}
        <div className="flex gap-2">
          <Link href={`/propiedades/${p.id}`} className="flex-1">
            <button className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition">
              Ver detalle <ChevronRight size={12} />
            </button>
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#25D366] hover:bg-[#20bd5a] rounded-lg transition"
          >
            <MessageCircle size={13} />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Card de "mis propiedades" (editable, con acciones)
// ─────────────────────────────────────────────────────────────────────────────
function MiPropiedadCard({ p, onDelete, deleting }: {
  p: MiPropiedad;
  onDelete: (id: number) => void;
  deleting: boolean;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [, navigate] = useLocation();
  const op = OPERATION_LABELS[p.operationType] ?? { label: p.operationType, color: "bg-gray-100 text-gray-600" };
  const mainImg = p.images?.[0];

  const waMsg = encodeURIComponent(`📍 ${p.title}\n💰 ${formatMiPrecio(p)}\n📞 ${p.agentPhone ?? ""}\n\n${p.addressText}`);
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm flex flex-col ring-1 ring-blue-100">
      {/* Image */}
      <div className="relative h-44 bg-gray-50 rounded-t-2xl overflow-hidden flex-shrink-0">
        {mainImg ? (
          <img src={mainImg} alt={p.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 size={32} className="text-gray-200" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", op.color)}>{op.label}</span>
          {p.furnished && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">Amoblado</span>
          )}
        </div>
        <div className="absolute top-2 right-2 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
          Mi publicación
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-sm font-bold text-gray-900 leading-snug mb-1 line-clamp-2">{p.title}</h3>
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
          <MapPin size={11} />
          <span className="truncate">{ZONE_LABELS[p.zone] ?? p.zone} · {p.addressText.split(",")[0]}</span>
        </div>

        <div className="flex gap-3 text-xs text-gray-500 mb-2">
          {p.bedrooms != null && <span className="flex items-center gap-0.5"><Bed size={11} /> {p.bedrooms === 0 ? "Studio" : p.bedrooms}</span>}
          {p.bathrooms != null && <span className="flex items-center gap-0.5"><Bath size={11} /> {p.bathrooms}</span>}
          {p.sqmBuilt != null && <span className="flex items-center gap-0.5"><Maximize2 size={11} /> {p.sqmBuilt}m²</span>}
        </div>

        <p className="text-base font-bold text-gray-900 mb-3 mt-auto">{formatMiPrecio(p)}</p>

        {/* Actions */}
        <div className="space-y-2">
          {/* Analizar */}
          <Link href={analyzeHref(p)}>
            <div className="flex items-center justify-center gap-1.5 w-full px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold transition cursor-pointer">
              <TrendingUp size={12} /> Analizar ROI <ArrowRight size={10} />
            </div>
          </Link>

          {/* Compartir + Eliminar */}
          <div className="grid grid-cols-3 gap-1.5">
            <a href={fbUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#1877F2] hover:bg-[#166fe5] text-white text-[11px] font-semibold rounded-lg transition">
              <Facebook size={12} /> FB
            </a>
            <a href={`https://wa.me/?text=${waMsg}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-[11px] font-semibold rounded-lg transition">
              <MessageCircle size={12} /> WA
            </a>
            {!confirmDelete ? (
              <button onClick={() => setConfirmDelete(true)}
                className="flex items-center justify-center gap-1 px-2 py-1.5 text-red-600 border border-red-200 hover:bg-red-50 text-[11px] font-semibold rounded-lg transition">
                <Trash2 size={12} /> Eliminar
              </button>
            ) : (
              <button onClick={() => { onDelete(p.id); setConfirmDelete(false); }} disabled={deleting}
                className="flex items-center justify-center px-2 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded-lg transition disabled:opacity-60">
                {deleting ? <Loader2 size={12} className="animate-spin" /> : "¿Seguro?"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
