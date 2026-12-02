import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import {
  Upload, X, ChevronLeft, Save, Loader2, ImagePlus,
  AlertCircle, CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useFx } from "@/hooks/useFx";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─────────────────────────────────────────────────────────────────────────────
// Constantes
// ─────────────────────────────────────────────────────────────────────────────
const ZONES = [
  { value: "equipetrol",  label: "Equipetrol" },
  { value: "sirari",      label: "Sirari" },
  { value: "norte",       label: "Norte" },
  { value: "sur",         label: "Sur" },
  { value: "urbari",      label: "Urbarí" },
  { value: "urubo",       label: "Urubó" },
  { value: "centro",      label: "Centro Histórico" },
  { value: "palermo",     label: "Palermo" },
  { value: "paragüitas",  label: "Paragüitas" },
  { value: "santos_dumont", label: "Santos Dumont" },
  { value: "universitaria_norte", label: "Universitaria Norte" },
  { value: "hamacas",     label: "Hamacas" },
  { value: "oeste",       label: "Zona Oeste" },
  { value: "este",        label: "Zona Este" },
];

const OP_TYPES = [
  { value: "venta",                label: "Venta" },
  { value: "alquiler_tradicional", label: "Alquiler Tradicional" },
  { value: "alquiler_temporal",    label: "Alquiler Temporal" },
  { value: "airbnb",               label: "Airbnb / STR" },
];

const PROP_TYPES = [
  { value: "departamento",   label: "Departamento" },
  { value: "casa",           label: "Casa" },
  { value: "penthouse",      label: "Penthouse" },
  { value: "estudio",        label: "Estudio / Studio" },
  { value: "oficina",        label: "Oficina" },
  { value: "local_comercial",label: "Local Comercial" },
  { value: "terreno",        label: "Terreno" },
];

const CONDITIONS = [
  { value: "estreno",   label: "Estreno / Nuevo" },
  { value: "excelente", label: "Excelente" },
  { value: "muy bueno", label: "Muy Bueno" },
  { value: "bueno",     label: "Bueno" },
  { value: "regular",   label: "Regular" },
  { value: "renovado",  label: "Renovado" },
];

const AMENITY_OPTIONS = [
  "piscina", "gym", "portería 24h", "ascensor", "balcón", "parqueo",
  "parqueo doble", "jardín", "jardín privado", "parrilla", "cuarto de servicio",
  "wifi", "wifi premium", "netflix", "cocina equipada", "A/C",
  "terraza privada", "piscina privada", "sala de reuniones", "coworking",
  "cancha de tenis", "sala de eventos", "área de BBQ", "área de juegos",
  "vista al lago", "jacuzzi", "hamacas", "kayaks", "depósito",
];

// ─────────────────────────────────────────────────────────────────────────────
// Resize + base64 helper (client-side, max 900px, 80% quality)
// ─────────────────────────────────────────────────────────────────────────────
function resizeAndEncode(file: File, maxPx = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target!.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Form field components
// ─────────────────────────────────────────────────────────────────────────────
function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {children}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition",
        className
      )}
    />
  );
}

function Select({ children, className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 bg-white",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition",
        className
      )}
    >
      {children}
    </select>
  );
}

function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 resize-none",
        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition",
        className
      )}
    />
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4">
      <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4 pb-2 border-b border-gray-100">
        {title}
      </h2>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
export default function NuevaPropiedad() {
  const [, navigate] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { rate: fxRate } = useFx();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<{ preview: string; data: string }[]>([]);
  const [loadingImgs, setLoadingImgs] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const [form, setForm] = useState({
    title: "", operationType: "venta", propertyType: "departamento",
    zone: "equipetrol", subzone: "", addressText: "",
    bedrooms: "", bathrooms: "", garages: "0",
    sqmBuilt: "", sqmLand: "",
    furnished: false,
    priceSaleUsd: "", rentMonthlyUsd: "", nightlyRateUsd: "",
    floor: "", ageYears: "", condition: "bueno",
    description: "", agentName: "", agentPhone: "",
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const toggleAmenity = (a: string) =>
    setSelectedAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);

  // ── Image handling ────────────────────────────────────────────────────────
  const handleImgSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const remaining = 5 - imageFiles.length;
    const toProcess = files.slice(0, remaining);
    setLoadingImgs(true);
    try {
      const encoded = await Promise.all(toProcess.map(f => resizeAndEncode(f)));
      setImageFiles(prev => [...prev, ...encoded.map(data => ({ preview: data, data }))]);
    } catch {
      setError("Error al procesar imágenes");
    } finally {
      setLoadingImgs(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImg = (idx: number) =>
    setImageFiles(prev => prev.filter((_, i) => i !== idx));

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.title.trim()) return setError("El título es obligatorio");
    if (!form.addressText.trim()) return setError("La dirección es obligatoria");

    const isVenta = form.operationType === "venta";
    const isAirbnb = form.operationType === "airbnb";
    const isAlquiler = form.operationType.startsWith("alquiler");

    const body = {
      ...form,
      bedrooms: form.bedrooms !== "" ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms !== "" ? Number(form.bathrooms) : null,
      garages: Number(form.garages),
      sqmBuilt: form.sqmBuilt !== "" ? Number(form.sqmBuilt) : null,
      sqmLand: form.sqmLand !== "" ? Number(form.sqmLand) : null,
      floor: form.floor !== "" ? Number(form.floor) : null,
      ageYears: form.ageYears !== "" ? Number(form.ageYears) : null,
      priceSaleUsd: isVenta && form.priceSaleUsd !== "" ? Number(form.priceSaleUsd) : null,
      rentMonthlyUsd: isAlquiler && form.rentMonthlyUsd !== "" ? Number(form.rentMonthlyUsd) : null,
      nightlyRateUsd: isAirbnb && form.nightlyRateUsd !== "" ? Number(form.nightlyRateUsd) : null,
      amenities: selectedAmenities,
      images: imageFiles.map(f => f.data),
    };

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/mis-propiedades`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Error al guardar");
      navigate("/mis-publicaciones");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al guardar la propiedad");
    } finally {
      setSaving(false);
    }
  };

  const showPrice = form.operationType === "venta";
  const showRent = form.operationType.startsWith("alquiler");
  const showNightly = form.operationType === "airbnb";

  return (
    <AppLayout>
      <form onSubmit={handleSubmit} className="p-6 max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate("/mis-publicaciones")}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <ChevronLeft size={22} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Nueva Propiedad</h1>
            <p className="text-sm text-gray-500">Completa los datos para publicar el anuncio</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => navigate("/mis-publicaciones")}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition disabled:opacity-60"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? "Guardando…" : "Publicar"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 mb-5 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <AlertCircle size={16} className="flex-shrink-0" />
            {error}
          </div>
        )}

        {/* ── 1. Identificación ─────────────────────────────────────── */}
        <SectionCard title="Identificación">
          <div className="space-y-4">
            <div>
              <Label required>Título del anuncio</Label>
              <Input
                value={form.title}
                onChange={set("title")}
                placeholder="Ej: Departamento 2 dorm. amoblado — Equipetrol Norte"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label required>Tipo de operación</Label>
                <Select value={form.operationType} onChange={set("operationType")}>
                  {OP_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
              <div>
                <Label required>Tipo de propiedad</Label>
                <Select value={form.propertyType} onChange={set("propertyType")}>
                  {PROP_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </Select>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── 2. Ubicación ──────────────────────────────────────────── */}
        <SectionCard title="Ubicación">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label required>Zona</Label>
                <Select value={form.zone} onChange={set("zone")}>
                  {ZONES.map(z => <option key={z.value} value={z.value}>{z.label}</option>)}
                </Select>
              </div>
              <div>
                <Label>Subzona / Urbanización</Label>
                <Input value={form.subzone} onChange={set("subzone")} placeholder="Ej: Condominio Las Palmas" />
              </div>
            </div>
            <div>
              <Label required>Dirección</Label>
              <Input
                value={form.addressText}
                onChange={set("addressText")}
                placeholder="Ej: Av. San Martín 3er Anillo, Equipetrol Norte, Santa Cruz"
                required
              />
            </div>
          </div>
        </SectionCard>

        {/* ── 3. Características ────────────────────────────────────── */}
        <SectionCard title="Características">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div>
              <Label>Dormitorios</Label>
              <Input type="number" min="0" max="20" value={form.bedrooms} onChange={set("bedrooms")} placeholder="0" />
            </div>
            <div>
              <Label>Baños</Label>
              <Input type="number" min="0" max="20" value={form.bathrooms} onChange={set("bathrooms")} placeholder="0" />
            </div>
            <div>
              <Label>Parqueos</Label>
              <Input type="number" min="0" max="10" value={form.garages} onChange={set("garages")} placeholder="0" />
            </div>
            <div>
              <Label>Piso</Label>
              <Input type="number" min="0" max="60" value={form.floor} onChange={set("floor")} placeholder="—" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <Label>Sup. construida (m²)</Label>
              <Input type="number" min="0" value={form.sqmBuilt} onChange={set("sqmBuilt")} placeholder="0" />
            </div>
            <div>
              <Label>Sup. terreno (m²)</Label>
              <Input type="number" min="0" value={form.sqmLand} onChange={set("sqmLand")} placeholder="—" />
            </div>
            <div>
              <Label>Antigüedad (años)</Label>
              <Input type="number" min="0" value={form.ageYears} onChange={set("ageYears")} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Estado</Label>
              <Select value={form.condition} onChange={set("condition")}>
                {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </Select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.furnished}
                  onChange={e => setForm(p => ({ ...p, furnished: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Amoblada / Equipada</span>
              </label>
            </div>
          </div>
        </SectionCard>

        {/* ── 4. Precio ─────────────────────────────────────────────── */}
        <SectionCard title="Precio">
          {showPrice && (
            <div>
              <Label required>Precio de venta (USD)</Label>
              <Input type="number" min="0" value={form.priceSaleUsd} onChange={set("priceSaleUsd")} placeholder="Ej: 150000" />
              <p className="text-xs text-gray-400 mt-1">El sistema calculará automáticamente el equivalente en BOB</p>
            </div>
          )}
          {showRent && (
            <div>
              <Label required>Alquiler mensual (USD)</Label>
              <Input type="number" min="0" value={form.rentMonthlyUsd} onChange={set("rentMonthlyUsd")} placeholder="Ej: 600" />
              <p className="text-xs text-gray-400 mt-1">Se mostrará automáticamente en USD y BOB (Bs.{form.rentMonthlyUsd ? Math.round(Number(form.rentMonthlyUsd) * fxRate).toLocaleString("es-BO") : "0"}/mes)</p>
            </div>
          )}
          {showNightly && (
            <div>
              <Label required>Precio por noche (USD)</Label>
              <Input type="number" min="0" value={form.nightlyRateUsd} onChange={set("nightlyRateUsd")} placeholder="Ej: 45" />
              <p className="text-xs text-gray-400 mt-1">Para Airbnb/STR. Se calculará el ingreso mensual estimado al 65% de ocupación.</p>
            </div>
          )}
        </SectionCard>

        {/* ── 5. Descripción ────────────────────────────────────────── */}
        <SectionCard title="Descripción y Amenidades">
          <div className="mb-4">
            <Label>Descripción</Label>
            <Textarea
              rows={4}
              value={form.description}
              onChange={set("description")}
              placeholder="Describe las características principales, ubicación, acabados, puntos fuertes de la propiedad…"
            />
          </div>
          <div>
            <Label>Amenidades</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {AMENITY_OPTIONS.map(a => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-full border transition-all",
                    selectedAmenities.includes(a)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600"
                  )}
                >
                  {selectedAmenities.includes(a) && <CheckCircle2 size={10} className="inline mr-1" />}
                  {a}
                </button>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* ── 6. Fotos ──────────────────────────────────────────────── */}
        <SectionCard title="Fotografías (máx. 5)">
          {/* Upload area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all mb-4",
              "hover:border-blue-400 hover:bg-blue-50/30",
              imageFiles.length >= 5 ? "opacity-40 pointer-events-none" : "border-gray-200"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImgSelect}
              className="hidden"
            />
            {loadingImgs ? (
              <div className="flex items-center justify-center gap-2 text-blue-600">
                <Loader2 size={20} className="animate-spin" />
                <span className="text-sm">Procesando imágenes…</span>
              </div>
            ) : (
              <>
                <ImagePlus size={28} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">Haz clic para subir fotos</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP — máx. 5 fotos — se comprimen automáticamente</p>
              </>
            )}
          </div>

          {/* Previews */}
          {imageFiles.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {imageFiles.map((img, i) => (
                <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-100">
                  <img src={img.preview} alt={`foto ${i + 1}`} className="w-full h-full object-cover" />
                  {i === 0 && (
                    <div className="absolute top-1 left-1 bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      Principal
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImg(i)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {imageFiles.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-blue-300 flex items-center justify-center text-gray-300 hover:text-blue-400 transition-all"
                >
                  <Upload size={20} />
                </button>
              )}
            </div>
          )}
          <p className="text-xs text-gray-400 mt-2">La primera foto es la imagen principal del anuncio</p>
        </SectionCard>

        {/* ── 7. Agente ─────────────────────────────────────────────── */}
        <SectionCard title="Agente Responsable">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nombre del agente</Label>
              <Input value={form.agentName} onChange={set("agentName")} placeholder="Tu nombre completo" />
            </div>
            <div>
              <Label>Teléfono (WhatsApp)</Label>
              <Input value={form.agentPhone} onChange={set("agentPhone")} placeholder="+591 7XXXXXXX" />
            </div>
          </div>
        </SectionCard>

        {/* Submit bottom */}
        <div className="flex gap-3 justify-end mt-2 mb-8">
          <button
            type="button"
            onClick={() => navigate("/mis-publicaciones")}
            className="px-5 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition disabled:opacity-60 shadow-sm"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Publicando…" : "Publicar propiedad"}
          </button>
        </div>

      </form>
    </AppLayout>
  );
}
