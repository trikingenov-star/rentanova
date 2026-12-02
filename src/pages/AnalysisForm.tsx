import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useFx } from "@/hooks/useFx";
import { AppLayout } from "@/components/AppLayout";
import { useGetZones, useCreateAnalysis } from "@workspace/api-client-react";
import type { PropertyInputs } from "@workspace/api-client-react";
import {
  ChevronRight, ChevronLeft, Building2, TrendingUp, DollarSign, Check, Home, Car, Layers,
  Star, Wifi, Shield, UtensilsCrossed, Dumbbell, Waves, Trees,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/hooks/usePlan";
import { UpgradeModal } from "@/components/UpgradeModal";

const PROPERTY_TYPES = [
  { value: "departamento", label: "Departamento" },
  { value: "casa", label: "Casa" },
  { value: "estudio", label: "Estudio" },
  { value: "penthouse", label: "Penthouse" },
  { value: "local_comercial", label: "Local Comercial" },
  { value: "oficina", label: "Oficina" },
];

const CONDITIONS = [
  { value: "excelente", label: "Excelente", desc: "Nuevo o renovado recientemente" },
  { value: "bueno", label: "Bueno", desc: "Bien mantenido, sin necesidad de mejoras" },
  { value: "regular", label: "Regular", desc: "Necesita mejoras menores" },
  { value: "requiere_renovacion", label: "Requiere Renovación", desc: "Necesita obras importantes" },
];

const AMENITIES_LIST = [
  { value: "piscina", label: "Piscina", icon: Waves },
  { value: "piscina_privada", label: "Piscina Privada", icon: Waves },
  { value: "gimnasio", label: "Gimnasio", icon: Dumbbell },
  { value: "seguridad_24h", label: "Seguridad 24h", icon: Shield },
  { value: "estacionamiento", label: "Estacionamiento", icon: Car },
  { value: "balcon", label: "Balcón", icon: Home },
  { value: "jardin", label: "Jardín", icon: Trees },
  { value: "barbacoa", label: "Parrilla/BBQ", icon: UtensilsCrossed },
  { value: "rooftop", label: "Rooftop", icon: Layers },
  { value: "internet", label: "Internet incluido", icon: Wifi },
  { value: "area_social", label: "Área Social", icon: Star },
];

const STRATEGIES = [
  { value: "tradicional", label: "Alquiler Tradicional", desc: "Contrato mensual / anual. Máxima estabilidad." },
  { value: "temporal", label: "Alquiler Temporal", desc: "Contratos semanales o mensuales cortos. Alto ingreso." },
  { value: "turistico", label: "Turístico / Airbnb", desc: "Por noche vía plataformas. Máximos ingresos potenciales." },
  { value: "comparar", label: "Comparar todas", desc: "Ver análisis completo de las 3 estrategias." },
];

const STEPS = [
  { label: "Propiedad", icon: Building2 },
  { label: "Estrategia", icon: TrendingUp },
  { label: "Financiero", icon: DollarSign },
  { label: "Revisar", icon: Check },
];

type FormData = {
  address: string; zone: string; propertyType: string; builtAreaM2: string; landAreaM2: string;
  bedrooms: string; bathrooms: string; parkingSpots: string; floor: string; ageYears: string;
  condition: string; furnished: boolean; amenities: string[]; strategy: string;
  purchasePrice: string; renovationCost: string; notaryCost: string; agentCommission: string;
  managementFee: string; maintenanceFee: string; cleaningFee: string; internetCost: string; utilitiesCost: string;
};

const initialForm: FormData = {
  address: "", zone: "", propertyType: "departamento", builtAreaM2: "", landAreaM2: "",
  bedrooms: "2", bathrooms: "1", parkingSpots: "1", floor: "", ageYears: "",
  condition: "bueno", furnished: false, amenities: [], strategy: "comparar",
  purchasePrice: "", renovationCost: "", notaryCost: "", agentCommission: "",
  managementFee: "", maintenanceFee: "", cleaningFee: "", internetCost: "", utilitiesCost: "",
};

// Pre-fill from query string, e.g. /analizar?zone=equipetrol&builtAreaM2=90&bedrooms=2
// (used by the "Analizar ROI" buttons on listings)
function formFromSearch(search: string): FormData {
  const q = new URLSearchParams(search);
  const f = { ...initialForm };
  for (const key of Object.keys(initialForm) as (keyof FormData)[]) {
    const v = q.get(key);
    if (v === null) continue;
    if (key === "furnished") f.furnished = v === "true";
    else if (key === "amenities") f.amenities = v.split(",").filter(Boolean);
    else (f as Record<string, unknown>)[key] = v;
  }
  if (!PROPERTY_TYPES.some(p => p.value === f.propertyType)) f.propertyType = "departamento";
  if (!CONDITIONS.some(c => c.value === f.condition)) f.condition = "bueno";
  return f;
}

function FieldLabel({ children, tooltip }: { children: React.ReactNode; tooltip?: string }) {
  return (
    <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
      {children}
      {tooltip && <span title={tooltip} className="w-4 h-4 rounded-full bg-gray-200 text-gray-500 text-[10px] flex items-center justify-center cursor-help">?</span>}
    </label>
  );
}

function Input({ label, type = "text", value, onChange, placeholder, tooltip, required, min, suffix }: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; tooltip?: string; required?: boolean; min?: string; suffix?: string;
}) {
  return (
    <div>
      <FieldLabel tooltip={tooltip}>{label}{required && <span className="text-red-400 ml-0.5">*</span>}</FieldLabel>
      <div className="relative">
        <input
          type={type} value={value} min={min} onChange={e => onChange(e.target.value)} required={required} placeholder={placeholder}
          inputMode={type === "number" ? "decimal" : undefined}
          className={cn("w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all", suffix && "pr-12")}
        />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">{suffix}</span>}
      </div>
    </div>
  );
}

const selectCls = "w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";
const num = (v: string) => (v ? parseFloat(v) : undefined);
const int = (v: string) => (v ? parseInt(v, 10) : undefined);

export default function AnalysisForm() {
  const search = useSearch();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(() => formFromSearch(search));
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [, navigate] = useLocation();
  const { data: zones } = useGetZones();
  const createAnalysis = useCreateAnalysis();
  const { canAnalyze, recordAnalysis } = usePlan();
  const { fx } = useFx();

  // Listings link here with the sale price in USD; convert it with today's rate once it is known.
  useEffect(() => {
    const usd = new URLSearchParams(search).get("purchasePriceUsd");
    if (usd && fx?.rate) setForm(f => (f.purchasePrice ? f : { ...f, purchasePrice: String(Math.round(Number(usd) * fx.rate)) }));
  }, [search, fx?.rate]);

  const set = (key: keyof FormData, value: unknown) => setForm(f => ({ ...f, [key]: value }));

  const toggleAmenity = (val: string) => {
    set("amenities", form.amenities.includes(val) ? form.amenities.filter(a => a !== val) : [...form.amenities, val]);
  };

  const handleSubmit = async () => {
    if (!canAnalyze) {
      setShowUpgradeModal(true);
      return;
    }
    try {
      const property: PropertyInputs = {
        address: form.address,
        zone: form.zone,
        propertyType: form.propertyType as PropertyInputs["propertyType"],
        builtAreaM2: parseFloat(form.builtAreaM2),
        landAreaM2: num(form.landAreaM2),
        bedrooms: parseInt(form.bedrooms, 10),
        bathrooms: parseInt(form.bathrooms, 10),
        parkingSpots: form.parkingSpots ? parseInt(form.parkingSpots, 10) : 0,
        floor: int(form.floor),
        ageYears: int(form.ageYears),
        condition: form.condition as PropertyInputs["condition"],
        furnished: form.furnished,
        amenities: form.amenities,
        strategy: (form.strategy || "comparar") as PropertyInputs["strategy"],
        purchasePrice: num(form.purchasePrice),
        renovationCost: num(form.renovationCost),
        notaryCost: num(form.notaryCost),
        agentCommission: num(form.agentCommission),
        managementFee: num(form.managementFee),
        maintenanceFee: num(form.maintenanceFee),
        cleaningFee: num(form.cleaningFee),
        internetCost: num(form.internetCost),
        utilitiesCost: num(form.utilitiesCost),
      };

      const result = await createAnalysis.mutateAsync({ data: { property } });
      recordAnalysis();
      navigate(`/resultados/${result.id}`);
    } catch (err) {
      console.error("Error creating analysis:", err);
    }
  };

  const canNext = () => {
    if (step === 0) return !!(form.address && form.zone && form.builtAreaM2);
    if (step === 1) return !!form.strategy;
    return true;
  };

  return (
    <>
      <AppLayout>
        <div className="p-4 sm:p-6 max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Nuevo Análisis de Propiedad</h1>
            <p className="text-sm text-gray-500 mt-0.5">Completa los datos para obtener tu análisis de inversión</p>
          </div>

          <div className="flex items-center mb-8">
            {STEPS.map(({ label, icon: Icon }, i) => (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all",
                    i < step ? "gradient-blue border-blue-600 text-white" :
                    i === step ? "border-blue-600 text-blue-600 bg-blue-50" : "border-gray-200 text-gray-400 bg-white"
                  )}>
                    {i < step ? <Check size={16} /> : <Icon size={16} />}
                  </div>
                  <span className={cn("text-[11px] mt-1 font-medium whitespace-nowrap", i === step ? "text-blue-600" : i < step ? "text-blue-500" : "text-gray-400")}>{label}</span>
                </div>
                {i < STEPS.length - 1 && <div className={cn("flex-1 h-0.5 mx-2 rounded-full", i < step ? "bg-blue-500" : "bg-gray-200")} />}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-gray-900 mb-5">Datos del Inmueble</h2>

                <Input label="Dirección completa" value={form.address} onChange={v => set("address", v)} placeholder="Ej: Av. San Martín entre 4to y 5to Anillo" required />

                <div>
                  <FieldLabel>Zona <span className="text-red-400">*</span></FieldLabel>
                  <select value={form.zone} onChange={e => set("zone", e.target.value)} required className={selectCls}>
                    <option value="">Selecciona una zona...</option>
                    {zones?.map(z => <option key={z.id} value={z.id}>{z.displayName}</option>)}
                  </select>
                </div>

                <div>
                  <FieldLabel>Tipo de propiedad</FieldLabel>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PROPERTY_TYPES.map(({ value, label }) => (
                      <button
                        key={value} type="button" onClick={() => set("propertyType", value)}
                        className={cn("py-2.5 px-3 text-sm font-medium rounded-lg border transition-all",
                          form.propertyType === value ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300")}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input label="m² construidos" type="number" value={form.builtAreaM2} onChange={v => set("builtAreaM2", v)} placeholder="Ej: 95" suffix="m²" required min="10" tooltip="Superficie construida total de la propiedad" />
                  <Input label="m² terreno" type="number" value={form.landAreaM2} onChange={v => set("landAreaM2", v)} placeholder="Solo casas" suffix="m²" />
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <FieldLabel>Dormitorios</FieldLabel>
                    <select value={form.bedrooms} onChange={e => set("bedrooms", e.target.value)} className={selectCls}>
                      {[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n === 0 ? "Estudio" : `${n} dorm.`}</option>)}
                    </select>
                  </div>
                  <div>
                    <FieldLabel>Baños</FieldLabel>
                    <select value={form.bathrooms} onChange={e => set("bathrooms", e.target.value)} className={selectCls}>
                      {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} baño{n > 1 ? "s" : ""}</option>)}
                    </select>
                  </div>
                  <div>
                    <FieldLabel>Garajes</FieldLabel>
                    <select value={form.parkingSpots} onChange={e => set("parkingSpots", e.target.value)} className={selectCls}>
                      {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input label="Piso" type="number" value={form.floor} onChange={v => set("floor", v)} placeholder="Ej: 3" min="0" />
                  <Input label="Antigüedad (años)" type="number" value={form.ageYears} onChange={v => set("ageYears", v)} placeholder="Ej: 5" min="0" />
                </div>

                <div>
                  <FieldLabel>Estado de la propiedad</FieldLabel>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {CONDITIONS.map(({ value, label, desc }) => (
                      <button
                        key={value} type="button" onClick={() => set("condition", value)}
                        className={cn("py-3 px-4 text-left rounded-lg border transition-all", form.condition === value ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300")}
                      >
                        <p className={cn("text-sm font-medium", form.condition === value ? "text-blue-700" : "text-gray-700")}>{label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button" role="switch" aria-checked={form.furnished} onClick={() => set("furnished", !form.furnished)}
                    className={cn("w-11 h-6 rounded-full relative transition-colors flex-shrink-0", form.furnished ? "bg-blue-600" : "bg-gray-200")}
                  >
                    <span className="absolute bg-white rounded-full shadow-sm transition-all" style={{ top: 3, left: form.furnished ? 22 : 3, width: 18, height: 18 }} />
                  </button>
                  <span className="text-sm font-medium text-gray-700">Propiedad amoblada</span>
                  <span className="text-xs text-gray-400">(+15-25% en renta)</span>
                </div>

                <div>
                  <FieldLabel>Amenities / Características</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {AMENITIES_LIST.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value} type="button" onClick={() => toggleAmenity(value)}
                        className={cn("flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-all",
                          form.amenities.includes(value) ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300")}
                      >
                        <Icon size={12} />{label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-5">Estrategia de Inversión</h2>
                <p className="text-sm text-gray-500 mb-5">¿Qué tipo de alquiler deseas analizar para esta propiedad?</p>
                <div className="space-y-3">
                  {STRATEGIES.map(({ value, label, desc }) => (
                    <button
                      key={value} type="button" onClick={() => set("strategy", value)}
                      className={cn("w-full text-left p-4 rounded-xl border-2 transition-all", form.strategy === value ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300 bg-white")}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className={cn("font-semibold", form.strategy === value ? "text-blue-700" : "text-gray-900")}>{label}</p>
                          <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
                        </div>
                        {form.strategy === value && (
                          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0"><Check size={14} className="text-white" /></div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Datos Financieros</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Opcional — mejora la precisión del ROI y payback</p>
                  </div>
                  <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">Opcional</span>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-700">
                  Completar estos campos permite calcular tu ROI real, rendimiento neto y años para recuperar la inversión. Sin precio de compra, se estima el valor con el precio/m² de la zona.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Precio de compra" type="number" value={form.purchasePrice} onChange={v => set("purchasePrice", v)} placeholder="Ej: 850000" suffix="BOB" tooltip="Precio total de compra de la propiedad en bolivianos" />
                  <Input label="Costo de reforma" type="number" value={form.renovationCost} onChange={v => set("renovationCost", v)} placeholder="Ej: 50000" suffix="BOB" />
                  <Input label="Gastos notariales" type="number" value={form.notaryCost} onChange={v => set("notaryCost", v)} placeholder="Ej: 12000" suffix="BOB" tooltip="Gastos de registro, notaría y DDRR" />
                  <Input label="Comisión agencia" type="number" value={form.agentCommission} onChange={v => set("agentCommission", v)} placeholder="Ej: 25000" suffix="BOB" />
                </div>

                <div className="border-t border-gray-100 pt-5">
                  <h3 className="text-sm font-semibold text-gray-700 mb-4">Gastos operativos mensuales</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Administración/mes" type="number" value={form.managementFee} onChange={v => set("managementFee", v)} placeholder="Ej: 200" suffix="BOB" tooltip="Comisión de empresa gestora o administrador" />
                    <Input label="Mantenimiento/mes" type="number" value={form.maintenanceFee} onChange={v => set("maintenanceFee", v)} placeholder="Ej: 150" suffix="BOB" />
                    <Input label="Limpieza/mes" type="number" value={form.cleaningFee} onChange={v => set("cleaningFee", v)} placeholder="Ej: 300" suffix="BOB" />
                    <Input label="Internet/mes" type="number" value={form.internetCost} onChange={v => set("internetCost", v)} placeholder="Ej: 120" suffix="BOB" />
                    <Input label="Servicios/mes" type="number" value={form.utilitiesCost} onChange={v => set("utilitiesCost", v)} placeholder="Agua, luz, gas" suffix="BOB" />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-5">Revisar y Analizar</h2>
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Propiedad</h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: "Dirección", value: form.address },
                        { label: "Zona", value: zones?.find(z => z.id === form.zone)?.displayName ?? form.zone },
                        { label: "Tipo", value: PROPERTY_TYPES.find(p => p.value === form.propertyType)?.label },
                        { label: "Superficie", value: `${form.builtAreaM2} m²` },
                        { label: "Dormitorios", value: form.bedrooms },
                        { label: "Baños", value: form.bathrooms },
                        { label: "Estacionamiento", value: form.parkingSpots },
                        { label: "Estado", value: CONDITIONS.find(c => c.value === form.condition)?.label },
                        { label: "Amoblada", value: form.furnished ? "Sí" : "No" },
                        { label: "Amenities", value: form.amenities.length > 0 ? `${form.amenities.length} seleccionados` : "Ninguno" },
                      ].map(({ label, value }) => (
                        <div key={label} className="min-w-0">
                          <p className="text-xs text-gray-400">{label}</p>
                          <p className="text-sm font-medium text-gray-800 break-words">{value || "—"}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4">
                    <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Estrategia</h3>
                    <p className="font-semibold text-blue-800">{STRATEGIES.find(s => s.value === form.strategy)?.label}</p>
                  </div>

                  {form.purchasePrice && (
                    <div className="bg-emerald-50 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2">Inversión</h3>
                      <p className="font-semibold text-emerald-800">Bs. {parseInt(form.purchasePrice, 10).toLocaleString("es-BO")} precio de compra</p>
                    </div>
                  )}
                </div>

                {createAnalysis.isPending && (
                  <div className="mt-5 flex items-center justify-center gap-3 py-4">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-blue-600 font-medium">Calculando análisis IA...</span>
                  </div>
                )}

                {createAnalysis.isError && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                    Error al generar el análisis. Verifica los datos e intenta nuevamente.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-between mt-6">
            <button
              onClick={() => setStep(s => s - 1)} disabled={step === 0}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-0"
            >
              <ChevronLeft size={16} /> Anterior
            </button>

            {step < 3 ? (
              <button
                onClick={() => setStep(s => s + 1)} disabled={!canNext()}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white gradient-blue rounded-lg hover:opacity-90 transition-opacity shadow-sm disabled:opacity-50"
              >
                Siguiente <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit} disabled={createAnalysis.isPending}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm disabled:opacity-60"
              >
                {createAnalysis.isPending
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analizando...</>
                  : <><TrendingUp size={16} /> Analizar Propiedad</>}
              </button>
            )}
          </div>
        </div>
      </AppLayout>
      {showUpgradeModal && <UpgradeModal reason="limit" onClose={() => setShowUpgradeModal(false)} />}
    </>
  );
}
