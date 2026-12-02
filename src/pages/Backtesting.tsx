import { AppLayout } from "@/components/AppLayout";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell, LineChart, Line, ReferenceLine
} from "recharts";
import {
  FlaskConical, CheckCircle, AlertCircle, TrendingUp,
  BarChart2, Target, Info, ChevronRight, Database,
  Award, Minus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBOB, formatPercent } from "@/lib/utils";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function useBacktesting() {
  return useQuery({
    queryKey: ["backtesting"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/backtesting`);
      if (!res.ok) throw new Error("Error loading backtesting data");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });
}

function GradeCard({ grade, label }: { grade: string; label: string }) {
  const colors: Record<string, string> = {
    A: "bg-emerald-100 border-emerald-300 text-emerald-800",
    B: "bg-blue-100 border-blue-300 text-blue-800",
    C: "bg-amber-100 border-amber-300 text-amber-800",
    D: "bg-red-100 border-red-300 text-red-800",
  };
  return (
    <div className={cn("rounded-2xl border-2 px-8 py-6 text-center", colors[grade] ?? "bg-gray-100 border-gray-300 text-gray-800")}>
      <p className="text-6xl font-black mb-2">{grade}</p>
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

function MetricBox({ label, value, sub, good }: { label: string; value: string; sub?: string; good?: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      <p className={cn("text-2xl font-bold", good === true ? "text-emerald-700" : good === false ? "text-red-600" : "text-gray-900")}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

const STRATEGY_COLORS: Record<string, string> = {
  "Alquiler Tradicional": "#3b82f6",
  "Alquiler Temporal": "#8b5cf6",
  "Turístico / Airbnb": "#10b981",
};

export default function Backtesting() {
  const { data, isLoading, error } = useBacktesting();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 max-w-6xl mx-auto space-y-4">
          <div className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout>
        <div className="p-6 flex items-center justify-center min-h-96">
          <div className="text-center">
            <AlertCircle size={40} className="text-red-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-900">Error al cargar los datos de backtesting</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const { metrics, byZone, errorDistribution, overallMAPE, overallMAE, modelGrade, modelGradeLabel, samplesUsed, methodology, runAt } = data;

  const distData = [
    { label: "< 5%", value: errorDistribution.dentro5pct, color: "#10b981" },
    { label: "< 10%", value: errorDistribution.dentro10pct - errorDistribution.dentro5pct, color: "#3b82f6" },
    { label: "< 20%", value: errorDistribution.dentro20pct - errorDistribution.dentro10pct, color: "#f59e0b" },
    { label: "< 30%", value: errorDistribution.dentro30pct - errorDistribution.dentro20pct, color: "#f97316" },
    { label: "> 30%", value: errorDistribution.masde30pct, color: "#ef4444" },
  ];

  const strategyBarData = [
    { name: "Tradicional", mape: metrics.tradicional.mapeCalibratedPct ?? metrics.tradicional.mape, mae: metrics.tradicional.mae, r2: metrics.tradicional.r2 },
    { name: "Temporal", mape: metrics.temporal.mapeCalibratedPct ?? metrics.temporal.mape, mae: metrics.temporal.mae, r2: metrics.temporal.r2 },
    { name: "Turístico", mape: metrics.turistico.mapeCalibratedPct ?? metrics.turistico.mape, mae: metrics.turistico.mae, r2: metrics.turistico.r2 },
  ];

  const runDate = new Date(runAt).toLocaleDateString("es-BO", { year: "numeric", month: "short", day: "numeric" });

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FlaskConical size={18} className="text-blue-600" />
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Validación del Modelo</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Backtesting — Precisión del Modelo</h1>
            <p className="text-gray-400 text-sm mt-1">
              El modelo se ejecutó sobre {samplesUsed} propiedades reales con valores de mercado conocidos.
              Ejecutado: {runDate}
            </p>
          </div>
          <GradeCard grade={modelGrade} label={modelGradeLabel} />
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <MetricBox
            label="MAPE Calibrado"
            value={`${data.overallMAPECalibrated ?? overallMAPE}%`}
            sub="Error tras corrección de sesgo"
            good={(data.overallMAPECalibrated ?? overallMAPE) <= 20}
          />
          <MetricBox
            label="MAE Global"
            value={`Bs. ${overallMAE.toLocaleString("es-BO")}`}
            sub="Error absoluto medio"
            good={overallMAE < 600}
          />
          <MetricBox
            label="Precisión ≤ 20%"
            value={`${errorDistribution.dentro20pct}%`}
            sub="de casos dentro del ±20%"
            good={errorDistribution.dentro20pct >= 70}
          />
          <MetricBox
            label="Muestras"
            value={String(samplesUsed)}
            sub="propiedades reales validadas"
          />
        </div>

        {/* MAPE por estrategia */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Object.values(metrics).map((m: any) => (
            <div key={m.strategy} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <p className="text-sm font-semibold text-gray-700 mb-3">{m.strategy}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-400">MAPE calibrado</p>
                  <p className={cn("text-xl font-bold", m.mapeCalibratedPct <= 15 ? "text-emerald-700" : m.mapeCalibratedPct <= 25 ? "text-amber-600" : "text-red-600")}>
                    {m.mapeCalibratedPct ?? m.mape}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">MAE</p>
                  <p className="text-xl font-bold text-gray-900">Bs. {m.mae.toLocaleString("es-BO")}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">R²</p>
                  <p className={cn("text-lg font-bold", m.r2 >= 0.8 ? "text-emerald-700" : m.r2 >= 0.6 ? "text-amber-600" : "text-red-600")}>{m.r2}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Dentro ±10%</p>
                  <p className="text-lg font-bold text-gray-700">{m.within10pct}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Factor de sesgo</p>
                  <p className={cn("text-sm font-medium", m.biasFactor > 1.2 ? "text-amber-600" : m.biasFactor < 0.8 ? "text-blue-600" : "text-emerald-700")}>
                    ×{m.biasFactor ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Mejor zona</p>
                  <p className="text-sm font-medium text-gray-700 capitalize">{m.bestZone.replace(/_/g, " ")}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Error distribution */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-1">Distribución de Errores — Alquiler Tradicional</h2>
          <p className="text-xs text-gray-400 mb-5">Porcentaje de propiedades dentro de cada banda de error</p>
          <div className="flex gap-4 items-end mb-4">
            {distData.map((d) => (
              <div key={d.label} className="flex-1 text-center">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-sm font-bold text-gray-800">{d.value}%</span>
                  <div
                    className="w-full rounded-t-md transition-all"
                    style={{ height: `${Math.max(d.value * 2.5, 8)}px`, backgroundColor: d.color }}
                  />
                  <span className="text-xs text-gray-500">{d.label}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-lg">
            <p className="text-xs text-emerald-800 font-semibold">
              ✓ {errorDistribution.dentro20pct}% de propiedades estimadas con error ≤ 20% · {errorDistribution.dentro10pct}% con error ≤ 10%
            </p>
          </div>
        </div>

        {/* MAPE per strategy chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">MAPE por Estrategia</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={strategyBarData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, Math.max(...strategyBarData.map(d => d.mape)) + 5]} />
              <Tooltip
                formatter={(v: number, name: string) => [`${v}%`, name === "mape" ? "MAPE" : name]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
              <ReferenceLine y={15} stroke="#10b981" strokeDasharray="4 4" label={{ value: "Excelente (15%)", position: "right", fontSize: 10, fill: "#10b981" }} />
              <ReferenceLine y={25} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "Aceptable (25%)", position: "right", fontSize: 10, fill: "#f59e0b" }} />
              <Bar dataKey="mape" name="MAPE %" radius={[4, 4, 0, 0]}>
                {strategyBarData.map((entry, index) => (
                  <Cell key={index} fill={entry.mape <= 15 ? "#10b981" : entry.mape <= 25 ? "#f59e0b" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-zone performance */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Precisión por Zona</h2>
            <p className="text-xs text-gray-400 mt-0.5">Ordenado de mayor a menor precisión</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Zona</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Muestras</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">MAPE Trad.</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">MAPE Temp.</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">MAPE STR</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">MAPE Medio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {byZone.map((z: any) => (
                  <tr key={z.zone} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800 capitalize">{z.zone.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-500">{z.sampleCount}</td>
                    <td className="px-4 py-3 text-sm text-center">
                      <span className={cn("font-semibold", z.mapeTradicional <= 15 ? "text-emerald-700" : z.mapeTradicional <= 25 ? "text-amber-600" : "text-red-600")}>
                        {z.mapeTradicional}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <span className={cn("font-semibold", z.mapeTemporal <= 15 ? "text-emerald-700" : z.mapeTemporal <= 25 ? "text-amber-600" : "text-red-600")}>
                        {z.mapeTemporal}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <span className={cn("font-semibold", z.mapeNightly <= 15 ? "text-emerald-700" : z.mapeNightly <= 25 ? "text-amber-600" : "text-red-600")}>
                        {z.mapeNightly}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold",
                        z.mapeAvg <= 15 ? "bg-emerald-100 text-emerald-800" :
                        z.mapeAvg <= 25 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
                      )}>
                        {z.mapeAvg}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Methodology */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Info size={15} className="text-slate-500" />
            <h3 className="text-sm font-semibold text-slate-700">Metodología de Validación</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{methodology}</p>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <CheckCircle size={12} className="text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>MAPE ≤ 15%</strong> = Excelente. El modelo replica el mercado con alta fidelidad.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle size={12} className="text-amber-500 mt-0.5 flex-shrink-0" />
              <span><strong>MAPE 15-25%</strong> = Bueno. Error comparable a tasaciones profesionales manuales.</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle size={12} className="text-red-400 mt-0.5 flex-shrink-0" />
              <span><strong>MAPE &gt; 30%</strong> = Mejorable. Zona con pocos datos o alta dispersión de precios.</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 italic">
            Nota: El backtesting se realiza sobre las propiedades comparables de la base de datos (UltraCasas, InfoCasas, Century21, AirROI). Para una validación externa independiente, se requeriría un dataset de transacciones cerradas no utilizado en el entrenamiento del modelo.
          </p>
        </div>

      </div>
    </AppLayout>
  );
}
