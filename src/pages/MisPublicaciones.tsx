import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import {
  Plus, Trash2, Building2, MapPin, Bed, Bath, Car,
  Maximize2, AlertCircle, Loader2,
  TrendingUp, Share2, ArrowRight, MessageCircle, Facebook
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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


// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface MiPropiedad {
  id: number;
  title: string;
  operationType: string;
  propertyType: string;
  zone: string;
  addressText: string;
  bedrooms: number | null;
  bathrooms: number | null;
  garages: number;
  sqmBuilt: number | null;
  furnished: boolean;
  priceSaleUsd: number | null;
  rentMonthlyUsd: number | null;
  rentMonthlyBob: number | null;
  nightlyRateUsd: number | null;
  condition: string | null;
  description: string | null;
  images: string[] | null;
  agentName: string | null;
  agentPhone: string | null;
  status: string;
  createdAt: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const OP_LABELS: Record<string, { label: string; color: string }> = {
  venta:                { label: "Venta",              color: "bg-blue-100 text-blue-700 border-blue-200" },
  alquiler_tradicional: { label: "Alquiler",           color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  alquiler_temporal:    { label: "Temporal",           color: "bg-amber-100 text-amber-700 border-amber-200" },
  airbnb:               { label: "Airbnb / STR",       color: "bg-rose-100 text-rose-700 border-rose-200" },
};

const ZONE_LABELS: Record<string, string> = {
  equipetrol: "Equipetrol", sirari: "Sirari", norte: "Norte", sur: "Sur",
  urbari: "Urbarí", urubo: "Urubó", centro: "Centro Histórico",
  palermo: "Palermo", "paragüitas": "Paragüitas", oeste: "Zona Oeste", este: "Zona Este",
};

function formatPrice(p: MiPropiedad): string {
  if (p.priceSaleUsd) return `$${p.priceSaleUsd.toLocaleString("es-BO")} USD`;
  if (p.rentMonthlyBob) return `Bs. ${p.rentMonthlyBob.toLocaleString("es-BO")}/mes`;
  if (p.rentMonthlyUsd) return `$${p.rentMonthlyUsd} USD/mes`;
  if (p.nightlyRateUsd) return `$${p.nightlyRateUsd} USD/noche`;
  return "—";
}

function buildWaUrl(p: MiPropiedad): string {
  const phone = (p.agentPhone ?? "").replace(/\s+/g, "").replace("+", "");
  const msg = encodeURIComponent(`Hola ${p.agentName ?? ""}, me interesa la propiedad *${p.title}*. ¿Podemos coordinar una visita?`);
  return `https://wa.me/${phone || "59170000000"}?text=${msg}`;
}

function buildFbUrl(p: MiPropiedad): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin + API_BASE + "/propiedades/" + p.id)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Property card
// ─────────────────────────────────────────────────────────────────────────────
function PropiedadCard({ p, onDelete, deleting }: {
  p: MiPropiedad;
  onDelete: (id: number) => void;
  deleting: boolean;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const op = OP_LABELS[p.operationType] ?? { label: p.operationType, color: "bg-gray-100 text-gray-600 border-gray-200" };
  const mainImg = p.images?.[0];
  const hasImage = mainImg && mainImg.length > 0;

  const waMsg = encodeURIComponent(`📍 ${p.title}\n💰 ${formatPrice(p)}\n📞 ${p.agentPhone ?? ""}\n\n${p.addressText}`);
  const waShareUrl = `https://wa.me/?text=${waMsg}`;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative h-44 bg-gray-50 flex-shrink-0">
        {hasImage ? (
          <img src={mainImg} alt={p.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 size={36} className="text-gray-200" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", op.color)}>
            {op.label}
          </span>
          {p.furnished && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-violet-100 text-violet-700 border-violet-200">
              Amoblado
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-sm font-bold text-gray-900 leading-snug mb-1 line-clamp-2">{p.title}</h3>
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
          <MapPin size={11} />
          <span className="truncate">{ZONE_LABELS[p.zone] ?? p.zone} · {p.addressText}</span>
        </div>

        {/* Stats */}
        <div className="flex gap-3 text-xs text-gray-500 mb-3">
          {p.bedrooms != null && (
            <span className="flex items-center gap-0.5"><Bed size={11} /> {p.bedrooms === 0 ? "Studio" : p.bedrooms}</span>
          )}
          {p.bathrooms != null && (
            <span className="flex items-center gap-0.5"><Bath size={11} /> {p.bathrooms}</span>
          )}
          {p.garages > 0 && (
            <span className="flex items-center gap-0.5"><Car size={11} /> {p.garages}</span>
          )}
          {p.sqmBuilt != null && (
            <span className="flex items-center gap-0.5"><Maximize2 size={11} /> {p.sqmBuilt}m²</span>
          )}
        </div>

        <p className="text-base font-bold text-gray-900 mb-3">{formatPrice(p)}</p>

        {/* Actions */}
        <div className="mt-auto space-y-2">
          {/* Analizar ROI */}
          <Link href={analyzeHref(p)}>
            <div className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition cursor-pointer">
              <TrendingUp size={13} />
              Analizar ROI de esta propiedad
              <ArrowRight size={11} />
            </div>
          </Link>

          {/* Sharing */}
          <div className="grid grid-cols-3 gap-1.5">
            <a
              href={buildFbUrl(p)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#1877F2] hover:bg-[#166fe5] text-white text-[11px] font-semibold rounded-lg transition"
            >
              <Facebook size={12} />
              Facebook
            </a>
            <a
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-[11px] font-semibold rounded-lg transition"
            >
              <MessageCircle size={12} />
              WhatsApp
            </a>
            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex items-center justify-center gap-1 px-2 py-1.5 text-red-600 border border-red-200 hover:bg-red-50 text-[11px] font-semibold rounded-lg transition"
              >
                <Trash2 size={12} />
                Eliminar
              </button>
            ) : (
              <button
                onClick={() => { onDelete(p.id); setConfirmDelete(false); }}
                disabled={deleting}
                className="flex items-center justify-center px-2 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded-lg transition disabled:opacity-60"
              >
                {deleting ? <Loader2 size={12} className="animate-spin" /> : "¿Confirmar?"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────
export default function MisPublicaciones() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const { data, isLoading, error } = useQuery<{ total: number; properties: MiPropiedad[] }>({
    queryKey: ["mis-propiedades"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/mis-propiedades`);
      if (!res.ok) throw new Error("Error cargando propiedades");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_BASE}/api/mis-propiedades/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error eliminando");
      return res.json();
    },
    onMutate: (id) => setDeletingId(id),
    onSettled: () => {
      setDeletingId(null);
      queryClient.invalidateQueries({ queryKey: ["mis-propiedades"] });
    },
  });

  const properties = data?.properties ?? [];

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mis Publicaciones</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isLoading ? "Cargando…" : `${properties.length} propiedades publicadas`}
            </p>
          </div>
          <button
            onClick={() => navigate("/nueva-propiedad")}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition shadow-sm"
          >
            <Plus size={16} />
            Nueva propiedad
          </button>
        </div>

        {/* States */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            <AlertCircle size={18} />
            Error al cargar las propiedades. Intenta recargar la página.
          </div>
        )}

        {!isLoading && !error && properties.length === 0 && (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Building2 size={28} className="text-gray-300" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Aún no tienes publicaciones</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
              Crea tu primera propiedad para publicarla, compartirla por WhatsApp y Facebook, y analizar su ROI.
            </p>
            <button
              onClick={() => navigate("/nueva-propiedad")}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition shadow-sm mx-auto"
            >
              <Plus size={16} />
              Crear primera propiedad
              <ArrowRight size={14} />
            </button>
          </div>
        )}

        {!isLoading && properties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {properties.map(p => (
              <PropiedadCard
                key={p.id}
                p={p}
                onDelete={(id) => deleteMutation.mutate(id)}
                deleting={deletingId === p.id && deleteMutation.isPending}
              />
            ))}
          </div>
        )}

        {/* Info box */}
        {!isLoading && properties.length > 0 && (
          <div className="mt-8 flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl">
            <Share2 size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-800 mb-0.5">¿Quieres exportar todas tus propiedades?</p>
              <p className="text-xs text-blue-600">
                Desde{" "}
                <Link href="/publicar">
                  <span className="font-semibold underline cursor-pointer">Publicar en Portales</span>
                </Link>{" "}
                puedes descargar el feed XML/JSON de todo tu catálogo para Infocasas, OLX y más.
              </p>
            </div>
          </div>
        )}

      </div>
    </AppLayout>
  );
}
