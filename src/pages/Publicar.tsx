import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import {
  Download, Share2, Globe, CheckCircle2, Copy,
  FileCode2, FileJson2, Facebook, MessageCircle,
  ExternalLink, Info, ChevronRight, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function copyToClipboard(text: string, setCopied: (v: boolean) => void) {
  navigator.clipboard.writeText(text).then(() => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function SectionTitle({ icon: Icon, title, sub }: { icon: React.ComponentType<{ size?: number; className?: string }>; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={18} className="text-blue-600" />
      </div>
      <div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-500 mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: "ready" | "manual" | "soon" }) {
  const cfg = {
    ready:  { label: "Listo",         cls: "bg-emerald-100 text-emerald-700 border-emerald-200" },
    manual: { label: "Manual",        cls: "bg-amber-100 text-amber-700 border-amber-200" },
    soon:   { label: "Próximamente",  cls: "bg-gray-100 text-gray-500 border-gray-200" },
  }[status];
  return (
    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", cfg.cls)}>
      {cfg.label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function Publicar() {
  const [copiedXml, setCopiedXml] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedFb, setCopiedFb] = useState(false);

  const xmlUrl    = `${API_BASE}/api/properties/export.xml`;
  const jsonUrl   = `${API_BASE}/api/properties/export.json`;
  const appUrl    = window.location.origin + API_BASE;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`🏡 Descubrí EmpowEReal — el portal inmobiliario profesional de Santa Cruz de la Sierra.\nVentas, alquileres y análisis de ROI: ${appUrl}`)}`;

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Share2 size={20} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Publicar en Portales</h1>
          </div>
          <p className="text-sm text-gray-500">
            Exporta el catálogo de propiedades y distribúyelo a los principales portales de Bolivia.
          </p>
        </div>

        {/* ── 1. Export de datos ────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <SectionTitle
            icon={Download}
            title="Exportar catálogo completo"
            sub="Descarga el feed de todas las propiedades activas en formato estándar"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* XML */}
            <div className="border border-gray-100 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/30 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileCode2 size={18} className="text-orange-500" />
                  <span className="font-semibold text-gray-900 text-sm">Feed XML</span>
                </div>
                <StatusBadge status="ready" />
              </div>
              <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                Compatible con Infocasas, OLX Bolivia y Encuentra24. Puedes enviar este archivo directamente a su equipo técnico.
              </p>
              <div className="flex gap-2">
                <a
                  href={xmlUrl}
                  download="rentanova-propiedades.xml"
                  className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition flex-1 justify-center"
                >
                  <Download size={13} />
                  Descargar .xml
                </a>
                <button
                  onClick={() => copyToClipboard(xmlUrl, setCopiedXml)}
                  title="Copiar URL del feed"
                  className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-medium rounded-lg transition"
                >
                  {copiedXml ? <CheckCircle2 size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  {copiedXml ? "¡Copiado!" : "URL"}
                </button>
              </div>
            </div>

            {/* JSON */}
            <div className="border border-gray-100 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/30 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileJson2 size={18} className="text-yellow-500" />
                  <span className="font-semibold text-gray-900 text-sm">Feed JSON</span>
                </div>
                <StatusBadge status="ready" />
              </div>
              <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                Para integraciones técnicas, APIs personalizadas o partners que prefieren JSON sobre XML.
              </p>
              <div className="flex gap-2">
                <a
                  href={jsonUrl}
                  download="rentanova-propiedades.json"
                  className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition flex-1 justify-center"
                >
                  <Download size={13} />
                  Descargar .json
                </a>
                <button
                  onClick={() => copyToClipboard(jsonUrl, setCopiedJson)}
                  title="Copiar URL del feed"
                  className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-medium rounded-lg transition"
                >
                  {copiedJson ? <CheckCircle2 size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  {copiedJson ? "¡Copiado!" : "URL"}
                </button>
              </div>
            </div>
          </div>

          {/* Nota técnica */}
          <div className="mt-4 flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <Info size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-700 leading-relaxed">
              <strong>¿Cómo usarlo?</strong> Descarga el archivo XML y envíalo al equipo técnico de Infocasas o de OLX Bolivia.
              Ellos configurarán la importación automática desde esta URL como feed periódico.
            </p>
          </div>
        </div>

        {/* ── 2. Redes sociales ─────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <SectionTitle
            icon={Globe}
            title="Compartir en redes sociales"
            sub="Publica el portal en tus redes para atraer más clientes e inversores"
          />

          <div className="space-y-3">
            {/* Facebook */}
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:bg-blue-50/20 transition-all group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#1877F2] flex items-center justify-center flex-shrink-0">
                  <Facebook size={17} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Facebook</p>
                  <p className="text-xs text-gray-500">Publica el portal en tu muro o página de agencia</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status="ready" />
                <a
                  href={fbShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-semibold rounded-lg transition"
                >
                  Compartir
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:border-emerald-200 hover:bg-emerald-50/20 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#25D366] flex items-center justify-center flex-shrink-0">
                  <MessageCircle size={17} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">WhatsApp</p>
                  <p className="text-xs text-gray-500">Envía el catálogo a tu red de contactos y clientes</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status="ready" />
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold rounded-lg transition"
                >
                  Enviar
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>

            {/* Copiar enlace */}
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:border-gray-300 hover:bg-gray-50/50 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Copy size={17} className="text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Copiar enlace del portal</p>
                  <p className="text-xs text-gray-400 font-mono truncate max-w-[200px]">{appUrl}</p>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(appUrl, setCopiedFb)}
                className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg transition"
              >
                {copiedFb ? <CheckCircle2 size={13} className="text-emerald-500" /> : <Copy size={13} />}
                {copiedFb ? "¡Copiado!" : "Copiar"}
              </button>
            </div>
          </div>
        </div>

        {/* ── 3. Portales con acuerdo comercial ─────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <SectionTitle
            icon={Globe}
            title="Portales inmobiliarios Bolivia"
            sub="Publicación directa vía acuerdo comercial con cada portal"
          />

          <div className="space-y-3">
            {[
              {
                name: "Infocasas Bolivia",
                url: "https://www.infocasas.com.bo",
                desc: "Portal líder de Bolivia. Acepta feeds XML de agencias con acuerdo activo.",
                status: "manual" as const,
                action: "Solicitar integración",
              },
              {
                name: "OLX Bolivia",
                url: "https://www.olx.com.bo",
                desc: "Gran volumen de búsquedas. API enterprise disponible para agencias partner.",
                status: "manual" as const,
                action: "Solicitar acceso",
              },
              {
                name: "Encuentra24 Bolivia",
                url: "https://www.encuentra24.com/bolivia",
                desc: "Portal regional activo en Bolivia. Importación de XML con acuerdo previo.",
                status: "manual" as const,
                action: "Contactar",
              },
              {
                name: "Facebook Marketplace",
                desc: "Publicación individual de propiedades directamente desde el botón 'Publicar' en cada ficha.",
                status: "ready" as const,
                action: "Disponible en cada propiedad",
                noLink: true,
              },
              {
                name: "Zillow / Idealista (internacional)",
                desc: "Portales internacionales. Requieren verificación de agencia y acuerdo específico.",
                status: "soon" as const,
                action: "Próximamente",
                noLink: true,
              },
            ].map(p => (
              <div key={p.name} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50/50 transition-all">
                <div className="flex-1 min-w-0 mr-3">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="text-xs text-gray-500">{p.desc}</p>
                </div>
                {p.url && !p.noLink ? (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap flex-shrink-0"
                  >
                    {p.action} <ExternalLink size={11} />
                  </a>
                ) : (
                  <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">{p.action}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── 4. API pública (futuro) ───────────────────────────────── */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Zap size={17} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-bold text-gray-900">Publicación automática en portales</h3>
                <StatusBadge status="soon" />
              </div>
              <p className="text-xs text-gray-600 leading-relaxed mb-3">
                Estamos negociando acuerdos API directos con Infocasas y OLX Bolivia para publicar propiedades
                automáticamente con un solo clic, sin enviar archivos manualmente.
              </p>
              <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
                <span>¿Interesado en beta? Contáctanos</span>
                <ChevronRight size={12} />
              </div>
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
