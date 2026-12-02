import { useState } from "react";
import { useRoute, Link } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import { useGetPropertyById } from "@workspace/api-client-react";
import {
  MapPin, Bed, Bath, Car, Maximize2, Building2,
  ChevronLeft, MessageCircle, Share2, CheckCircle,
  Star, Home, Layers, Phone, CalendarCheck, ArrowRight,
  Facebook, Copy, CheckCircle2, X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useFx } from "@/hooks/useFx";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const OPERATION_LABELS: Record<string, { label: string; color: string }> = {
  venta:                { label: "Venta",              color: "bg-blue-100 text-blue-700 border-blue-200" },
  alquiler_tradicional: { label: "Alquiler Tradicional", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  alquiler_temporal:    { label: "Alquiler Temporal",  color: "bg-amber-100 text-amber-700 border-amber-200" },
  airbnb:               { label: "Airbnb / STR",       color: "bg-rose-100 text-rose-700 border-rose-200" },
};

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  departamento: "Departamento", casa: "Casa", penthouse: "Penthouse",
  estudio: "Estudio", terreno: "Terreno", oficina: "Oficina", local_comercial: "Local Comercial",
};

const ZONE_LABELS: Record<string, string> = {
  equipetrol: "Equipetrol", sirari: "Sirari", norte: "Norte", sur: "Sur",
  centro: "Centro Histórico", urbari: "Urbarí", urubo: "Urubó", palermo: "Palermo",
  "paragüitas": "Paragüitas", santos_dumont: "Santos Dumont",
  universitaria_norte: "Universitaria Norte", hamacas: "Hamacas",
  doble_via_la_guardia: "Doble Vía La Guardia", radial_26: "Radial 26",
  remanso: "Remanso", oeste: "Zona Oeste", este: "Zona Este",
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
  sqmLand?: number;
  furnished: boolean;
  priceSaleUsd?: number;
  rentMonthlyUsd?: number;
  rentMonthlyBob?: number;
  nightlyRateUsd?: number;
  floor?: number;
  ageYears?: number;
  condition?: string;
  amenities: string[];
  description: string;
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

function formatPriceSub(p: SeedProperty, rate: number): string {
  if (p.operationType === "venta" && p.priceSaleUsd && p.sqmBuilt) {
    const perM2 = Math.round((p.priceSaleUsd / p.sqmBuilt));
    return `≈ $${perM2}/m² USD`;
  }
  if ((p.operationType === "alquiler_tradicional" || p.operationType === "alquiler_temporal") && p.rentMonthlyUsd) {
    const bob = Math.round(p.rentMonthlyUsd * rate);
    return `≈ Bs. ${bob.toLocaleString("es-BO")}/mes`;
  }
  if (p.operationType === "airbnb" && p.nightlyRateUsd) {
    const monthly = Math.round(p.nightlyRateUsd * 25 * 0.65); // ~65% occ
    return `≈ $${monthly}/mes (65% occ.)`;
  }
  return "";
}

function buildWhatsAppUrl(phone: string, property: SeedProperty): string {
  const clean = phone.replace(/\s+/g, "").replace("+", "");
  const msg = encodeURIComponent(
    `Hola ${property.agentName}, vi la propiedad *${property.title}* publicada en EmpowEReal y me interesa. ¿Podemos coordinar una visita?`
  );
  return `https://wa.me/${clean}?text=${msg}`;
}

function buildShareWhatsApp(property: SeedProperty): string {
  const msg = encodeURIComponent(
    `Propiedad que podría interesarte:\n\n*${property.title}*\n📍 ${property.addressText}\n💰 ${formatPrice(property)}\n\nContacto: ${property.agentName} ${property.agentPhone}`
  );
  return `https://wa.me/?text=${msg}`;
}

const AMENITY_ICONS: Record<string, string> = {
  piscina: "🏊",
  gym: "🏋️",
  "portería 24h": "🛡️",
  ascensor: "🛗",
  balcón: "🌿",
  parqueo: "🚗",
  "parqueo doble": "🚗",
  jardín: "🌳",
  parrilla: "🔥",
  "cuarto de servicio": "🏠",
  wifi: "📶",
  "wifi premium": "📶",
  netflix: "📺",
  "cocina equipada": "🍳",
  "A/C": "❄️",
  "vista al lago": "🏞️",
  "vista panorámica": "🏙️",
  kayaks: "🚣",
  hamacas: "🛌",
  jacuzzi: "🛁",
  "terraza privada": "🌅",
  "piscina privada": "🏊",
  "jardín tropical": "🌴",
};

// ─────────────────────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────────────────────

export default function PropiedadDetalle() {
  const [, params] = useRoute("/propiedades/:id");
  const id = parseInt(params?.id ?? "0", 10);

  const { data: property, isLoading, error } = useGetPropertyById(id);

  // ⚠️ Todos los hooks ANTES de cualquier return condicional (reglas de React)
  const [activeImg, setActiveImg] = useState(0);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const { rate: fxRate } = useFx();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 max-w-5xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-100 rounded w-1/3" />
            <div className="h-48 bg-gray-100 rounded-2xl" />
            <div className="h-4 bg-gray-100 rounded w-2/3" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !property) {
    return (
      <AppLayout>
        <div className="p-6 text-center py-20">
          <Building2 size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="font-semibold text-gray-900 mb-2">Propiedad no encontrada</p>
          <Link href="/propiedades">
            <button className="mt-3 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 mx-auto">
              <ChevronLeft size={14} /> Volver al listado
            </button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const p = property as unknown as SeedProperty;
  const op = OPERATION_LABELS[p.operationType] ?? { label: p.operationType, color: "bg-gray-100 text-gray-600 border-gray-200" };
  const waUrl = buildWhatsAppUrl(p.agentPhone, p);
  const shareUrl = buildShareWhatsApp(p);
  const priceSub = formatPriceSub(p, fxRate);
  const images = p.images ?? [];

  const pageUrl = window.location.href;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`;
  const waShareUrl = buildShareWhatsApp(p);

  const handleCopy = () => {
    navigator.clipboard.writeText(pageUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-5 text-sm">
          <Link href="/propiedades">
            <button className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <ChevronLeft size={14} /> Propiedades
            </button>
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-500 truncate max-w-xs">{p.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Columna principal ─────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Galería fotográfica */}
            {images.length > 0 ? (
              <div className="space-y-2">
                {/* Imagen principal */}
                <div className="rounded-2xl overflow-hidden h-64 lg:h-72 relative group">
                  <img
                    src={images[activeImg]}
                    alt={`${p.title} — foto ${activeImg + 1}`}
                    className="w-full h-full object-cover transition-opacity duration-300"
                    loading="eager"
                  />
                  {/* Contador */}
                  <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
                    {activeImg + 1} / {images.length}
                  </div>
                </div>
                {/* Miniaturas */}
                {images.length > 1 && (
                  <div className="flex gap-2">
                    {images.map((src, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={cn(
                          "flex-1 h-16 rounded-xl overflow-hidden border-2 transition-all",
                          i === activeImg ? "border-blue-500 opacity-100" : "border-transparent opacity-70 hover:opacity-90"
                        )}
                      >
                        <img src={src} alt={`miniatura ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className={cn("rounded-2xl bg-gradient-to-br h-52 flex items-center justify-center", "from-gray-50 to-gray-100")}>
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-white/80 shadow-sm flex items-center justify-center mx-auto mb-2">
                    {p.propertyType === "casa" ? <Home size={32} className="text-emerald-600" /> :
                     p.propertyType === "penthouse" ? <Star size={32} className="text-amber-600" /> :
                     p.propertyType === "estudio" ? <Layers size={32} className="text-violet-600" /> :
                     <Building2 size={32} className="text-blue-600" />}
                  </div>
                  <p className="text-sm text-gray-500 font-medium">{PROPERTY_TYPE_LABELS[p.propertyType]}</p>
                </div>
              </div>
            )}

            {/* Título + badges */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={cn("text-xs font-bold px-2.5 py-1 rounded-full border", op.color)}>
                  {op.label}
                </span>
                {p.furnished && (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 border border-violet-200">
                    Amoblado
                  </span>
                )}
                {p.verified && (
                  <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                    <CheckCircle size={11} /> Verificado
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold text-gray-900 leading-snug mb-2">{p.title}</h1>
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <MapPin size={14} className="text-gray-400" />
                <span>{p.addressText}</span>
              </div>
            </div>

            {/* Características principales */}
            <div className="bg-gray-50 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {p.bedrooms !== undefined && (
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <Bed size={18} className="text-gray-500" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{p.bedrooms === 0 ? "Studio" : p.bedrooms}</p>
                  <p className="text-xs text-gray-500">dormitorios</p>
                </div>
              )}
              {p.bathrooms !== undefined && (
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <Bath size={18} className="text-gray-500" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{p.bathrooms}</p>
                  <p className="text-xs text-gray-500">baños</p>
                </div>
              )}
              {p.sqmBuilt !== undefined && (
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <Maximize2 size={18} className="text-gray-500" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{p.sqmBuilt}</p>
                  <p className="text-xs text-gray-500">m² construidos</p>
                </div>
              )}
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <Car size={18} className="text-gray-500" />
                </div>
                <p className="text-lg font-bold text-gray-900">{p.garages}</p>
                <p className="text-xs text-gray-500">parqueo{p.garages !== 1 ? "s" : ""}</p>
              </div>
            </div>

            {/* Detalles adicionales */}
            {(p.floor || p.ageYears || p.condition) && (
              <div className="grid grid-cols-3 gap-3">
                {p.floor !== undefined && (
                  <div className="bg-white border border-gray-100 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500 mb-0.5">Piso</p>
                    <p className="font-bold text-gray-900">{p.floor}°</p>
                  </div>
                )}
                {p.ageYears !== undefined && (
                  <div className="bg-white border border-gray-100 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500 mb-0.5">Antigüedad</p>
                    <p className="font-bold text-gray-900">{p.ageYears === 0 ? "Nuevo" : `${p.ageYears} años`}</p>
                  </div>
                )}
                {p.condition && (
                  <div className="bg-white border border-gray-100 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500 mb-0.5">Estado</p>
                    <p className="font-bold text-gray-900 capitalize">{p.condition}</p>
                  </div>
                )}
              </div>
            )}

            {/* Descripción */}
            <div>
              <h2 className="font-semibold text-gray-900 mb-2">Descripción</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{p.description}</p>
            </div>

            {/* Amenidades */}
            {p.amenities.length > 0 && (
              <div>
                <h2 className="font-semibold text-gray-900 mb-3">Amenidades</h2>
                <div className="flex flex-wrap gap-2">
                  {p.amenities.map((a: string) => (
                    <span key={a} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-white border border-gray-100 rounded-full text-gray-700 shadow-sm">
                      <span>{AMENITY_ICONS[a] ?? "✓"}</span>
                      <span className="capitalize">{a}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Analizar inversión */}
            {(
              <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Star size={16} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-emerald-900 mb-0.5">¿Quieres calcular el ROI de esta propiedad?</p>
                  <p className="text-xs text-emerald-700 mb-3">Usa el motor de análisis de inversión para obtener el retorno proyectado, comparables y estrategia óptima.</p>
                  <Link href={`/analizar?${new URLSearchParams({
                    zone: p.zone, propertyType: p.propertyType, address: p.addressText,
                    ...(p.sqmBuilt ? { builtAreaM2: String(p.sqmBuilt) } : {}),
                    ...(p.bedrooms != null ? { bedrooms: String(Math.min(p.bedrooms, 5)) } : {}),
                    ...(p.bathrooms ? { bathrooms: String(Math.min(Math.max(p.bathrooms, 1), 4)) } : {}),
                    ...(p.garages ? { parkingSpots: String(Math.min(p.garages, 3)) } : {}),
                    ...(p.floor != null ? { floor: String(p.floor) } : {}),
                    ...(p.ageYears != null ? { ageYears: String(p.ageYears) } : {}),
                    ...(p.furnished ? { furnished: "true" } : {}),
                    ...(p.priceSaleUsd ? { purchasePrice: String(Math.round(p.priceSaleUsd * 6.9)) } : {}),
                  }).toString()}`}>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition">
                      Analizar inversión <ArrowRight size={12} />
                    </button>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* ── Columna lateral (precio + agente) ────────────────────── */}
          <div className="space-y-4">

            {/* Precio card */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 sticky top-6">
              <div className="mb-4">
                <p className="text-2xl font-bold text-gray-900">{formatPrice(p)}</p>
                {priceSub && <p className="text-sm text-gray-500 mt-0.5">{priceSub}</p>}
              </div>

              {/* WhatsApp principal */}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-sm rounded-xl transition mb-3"
              >
                <MessageCircle size={16} />
                Contactar por WhatsApp
              </a>

              {/* Compartir — expandible */}
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center justify-center gap-2 w-full py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium rounded-xl transition"
              >
                <Share2 size={14} />
                Publicar / Compartir
              </button>

              {/* Modal de compartir */}
              {showShareModal && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowShareModal(false)}>
                  <div
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 mb-4 sm:mb-0 overflow-hidden"
                    onClick={e => e.stopPropagation()}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                      <p className="font-bold text-gray-900">Compartir propiedad</p>
                      <button onClick={() => setShowShareModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                        <X size={18} />
                      </button>
                    </div>

                    <div className="p-5 space-y-3">
                      {/* Facebook */}
                      <a
                        href={fbShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 w-full px-4 py-3 bg-[#1877F2] hover:bg-[#166fe5] text-white font-semibold text-sm rounded-xl transition"
                      >
                        <Facebook size={17} />
                        Publicar en Facebook
                      </a>

                      {/* WhatsApp al cliente */}
                      <a
                        href={waShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 w-full px-4 py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-sm rounded-xl transition"
                      >
                        <MessageCircle size={17} />
                        Enviar ficha por WhatsApp
                      </a>

                      {/* Copiar enlace */}
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-3 w-full px-4 py-3 border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium text-sm rounded-xl transition"
                      >
                        {copied ? <CheckCircle2 size={17} className="text-emerald-500" /> : <Copy size={17} />}
                        {copied ? "¡Enlace copiado!" : "Copiar enlace de la ficha"}
                      </button>
                    </div>

                    <div className="px-5 pb-5">
                      <p className="text-[11px] text-gray-400 text-center">
                        Comparte la ficha con clientes o publícala en tu red social
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-blue-700">{p.agentName.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{p.agentName}</p>
                    <p className="text-xs text-gray-500">Agente responsable</p>
                  </div>
                </div>
                <div className="mt-3 text-xs text-gray-500 flex items-center gap-1.5">
                  <Phone size={11} />
                  {p.agentPhone}
                </div>
              </div>
            </div>

            {/* Zona info */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <MapPin size={14} className="text-blue-600" />
                Zona: {ZONE_LABELS[p.zone] ?? p.zone}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                {p.subzone ? `Subzona: ${p.subzone.replace(/_/g, " ")}` : "Santa Cruz de la Sierra, Bolivia"}
              </p>
              <Link href={`/tendencias?zona=${p.zone}`}>
                <button className="mt-3 text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                  Ver análisis de la zona <ArrowRight size={11} />
                </button>
              </Link>
            </div>

            {/* Agendamiento */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
              <div className="flex items-center gap-2 mb-2">
                <CalendarCheck size={14} className="text-emerald-600" />
                <p className="text-sm font-semibold text-gray-900">Visita</p>
              </div>
              <p className="text-xs text-gray-500 mb-3">Coordina una visita directamente con el agente por WhatsApp.</p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-medium text-[#25D366] hover:underline"
              >
                <MessageCircle size={12} /> Solicitar visita
              </a>
            </div>
          </div>

        </div>
      </div>
    </AppLayout>
  );
}
