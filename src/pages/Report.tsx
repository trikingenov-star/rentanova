import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import { useGetAnalysisReport } from "@workspace/api-client-react";
import {
  Building2, MapPin, Printer, ArrowLeft, CheckCircle,
  AlertCircle, XCircle, ArrowRight, Star
} from "lucide-react";
import {
  formatBOB, formatPercent, getPropertyTypeLabel, getConditionLabel,
  formatDate, getClassificationLabel, getClassificationColor, cn
} from "@/lib/utils";
import type { RentalEstimateResult } from "@/types";

const STRATEGY_LABELS: Record<string, string> = {
  tradicional: "Alquiler Tradicional",
  temporal: "Alquiler Temporal",
  turistico: "Alquiler Turístico / Airbnb",
};

export default function Report() {
  const { id } = useParams<{ id: string }>();
  const { data: report, isLoading } = useGetAnalysisReport(id ?? "");

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 flex items-center justify-center min-h-96">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!report) {
    return (
      <AppLayout>
        <div className="p-6 text-center">
          <p className="text-gray-500">Reporte no disponible.</p>
          <Link href="/historial"><button className="mt-4 text-blue-600 text-sm">Volver al historial</button></Link>
        </div>
      </AppLayout>
    );
  }

  const { analysis, comparables, neighborhoodInsights, generatedAt } = report;
  const result = analysis.result as unknown as RentalEstimateResult;
  const { scores, aiInsight, bestStrategy, tradicional, temporal, turistico } = result;
  const prop = analysis.property;

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Actions */}
        <div className="flex items-center justify-between mb-6 print:hidden">
          <Link href={`/resultados/${id}`}>
            <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors">
              <ArrowLeft size={16} /> Volver a resultados
            </button>
          </Link>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white gradient-blue rounded-xl shadow-sm hover:opacity-90 transition-opacity"
          >
            <Printer size={16} /> Imprimir / Exportar PDF
          </button>
        </div>

        {/* Report */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Cover */}
          <div className="gradient-navy p-8 text-white">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Building2 size={16} className="text-white" />
              </div>
              <span className="font-bold text-lg">EmpowEReal</span>
              <span className="text-slate-400 text-sm">· Informe de Análisis de Inversión</span>
            </div>
            <h1 className="text-2xl font-bold mb-1">{analysis.title ?? prop.address}</h1>
            <p className="text-slate-300 text-sm mb-4">{prop.address}</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="text-slate-300">Generado: {formatDate(generatedAt)}</span>
              <span className={cn("px-3 py-1 rounded-full text-xs font-semibold", getClassificationColor(scores.classification))}>
                {getClassificationLabel(scores.classification)}
              </span>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* Resumen Ejecutivo */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">1. Resumen Ejecutivo</h2>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">{aiInsight.summary}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-blue-700">{Math.round(scores.overall)}</p>
                  <p className="text-xs text-blue-500 mt-0.5">Score General</p>
                </div>
                <div className="bg-emerald-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-emerald-700">
                    {formatPercent((result[bestStrategy as keyof typeof result] as { base?: { roiNet?: number } })?.base?.roiNet ?? 0)}
                  </p>
                  <p className="text-xs text-emerald-500 mt-0.5">ROI Neto</p>
                </div>
                <div className="bg-indigo-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-indigo-700">
                    {formatBOB((result[bestStrategy as keyof typeof result] as { base?: { monthlyRent?: number } })?.base?.monthlyRent ?? 0)}
                  </p>
                  <p className="text-xs text-indigo-500 mt-0.5">Renta/mes</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-amber-700">
                    {STRATEGY_LABELS[bestStrategy]}
                  </p>
                  <p className="text-xs text-amber-500 mt-0.5">Mejor estrategia</p>
                </div>
              </div>
            </section>

            {/* Datos del Inmueble */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">2. Datos del Inmueble</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: "Dirección", value: prop.address },
                  { label: "Zona", value: prop.zone },
                  { label: "Tipo", value: getPropertyTypeLabel(prop.propertyType) },
                  { label: "Superficie construida", value: `${prop.builtAreaM2} m²` },
                  { label: "Dormitorios", value: `${prop.bedrooms}` },
                  { label: "Baños", value: `${prop.bathrooms}` },
                  { label: "Estacionamiento", value: `${prop.parkingSpots ?? 0}` },
                  { label: "Piso", value: prop.floor ? `${prop.floor}º` : "—" },
                  { label: "Antigüedad", value: prop.ageYears ? `${prop.ageYears} años` : "—" },
                  { label: "Estado", value: getConditionLabel(prop.condition ?? "bueno") },
                  { label: "Amoblada", value: prop.furnished ? "Sí" : "No" },
                  { label: "Precio de compra", value: prop.purchasePrice ? formatBOB(prop.purchasePrice) : "No informado" },
                ].map(({ label, value }) => (
                  <div key={label} className="border-b border-gray-100 pb-3">
                    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                    <p className="text-sm font-medium text-gray-800">{value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Análisis por Estrategia */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">3. Análisis por Estrategia</h2>
              {[
                { key: "tradicional", data: tradicional },
                { key: "temporal", data: temporal },
                { key: "turistico", data: turistico },
              ].map(({ key, data }) => (
                <div key={key} className={cn("rounded-xl p-5 mb-4 border", key === bestStrategy ? "border-emerald-300 bg-emerald-50" : "border-gray-100 bg-gray-50")}>
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="font-bold text-gray-900">{STRATEGY_LABELS[key]}</h3>
                    {key === bestStrategy && (
                      <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Recomendada</span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
                    {[
                      { label: "Renta/mes", value: formatBOB(data.base.monthlyRent) },
                      { label: "Ocupación", value: formatPercent(data.base.occupancyRate * 100, 0) },
                      { label: "Ingreso bruto/año", value: formatBOB(data.base.annualGrossIncome) },
                      { label: "Ingreso neto/año", value: formatBOB(data.base.annualNetIncome) },
                      { label: "ROI Neto", value: formatPercent(data.base.roiNet) },
                      { label: "Cap Rate", value: formatPercent(data.base.capRate) },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-xs text-gray-400">{label}</p>
                        <p className="text-sm font-bold text-gray-900">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* Comparables */}
            {comparables.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">4. Propiedades Comparables</h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 text-xs text-gray-400 font-semibold">Dirección</th>
                      <th className="text-right py-2 text-xs text-gray-400 font-semibold">m²</th>
                      <th className="text-right py-2 text-xs text-gray-400 font-semibold">Dorm.</th>
                      <th className="text-right py-2 text-xs text-gray-400 font-semibold">Trad./mes</th>
                      <th className="text-right py-2 text-xs text-gray-400 font-semibold">Turístico/noche</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparables.map(c => (
                      <tr key={c.id} className="border-b border-gray-50">
                        <td className="py-2 text-gray-700">{c.address}</td>
                        <td className="py-2 text-right text-gray-500">{c.builtAreaM2}m²</td>
                        <td className="py-2 text-right text-gray-500">{c.bedrooms}</td>
                        <td className="py-2 text-right font-medium">{formatBOB(c.monthlyRentTradicional)}</td>
                        <td className="py-2 text-right font-medium">{c.nightlyRateTuristico > 0 ? formatBOB(c.nightlyRateTuristico) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {/* Neighborhood */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">5. Entorno y Zona</h2>
              <p className="text-gray-600 text-sm leading-relaxed mb-3">{neighborhoodInsights.description}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-emerald-600 uppercase mb-2">Fortalezas de la zona</p>
                  <ul className="space-y-1">
                    {neighborhoodInsights.strengths.map(s => (
                      <li key={s} className="flex items-center gap-2 text-xs text-gray-600">
                        <CheckCircle size={12} className="text-emerald-500" /> {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-600 uppercase mb-2">Puntos a considerar</p>
                  <ul className="space-y-1">
                    {neighborhoodInsights.risks.map(r => (
                      <li key={r} className="flex items-center gap-2 text-xs text-gray-600">
                        <AlertCircle size={12} className="text-amber-500" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {neighborhoodInsights.nearbyPOIs?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Puntos de interés cercanos</p>
                  <div className="flex flex-wrap gap-1.5">
                    {neighborhoodInsights.nearbyPOIs.map(poi => (
                      <span key={poi} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{poi}</span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Recommendation */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">6. Recomendación Final</h2>
              <div className="bg-slate-900 rounded-xl p-5 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <Star size={16} className="text-amber-400" />
                  <span className="font-bold text-sm text-amber-400">Recomendación IA</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed mb-4">{aiInsight.summary}</p>
                {aiInsight.recommendations.slice(0, 3).map((r, i) => (
                  <div key={i} className="flex items-start gap-2 mb-2">
                    <ArrowRight size={12} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-300">{r}</p>
                  </div>
                ))}
              </div>

              {aiInsight.riskWarnings.length > 0 && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <h3 className="font-semibold text-amber-800 text-sm mb-2">Alertas de Riesgo</h3>
                  {aiInsight.riskWarnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1.5">
                      <XCircle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700">{w}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Footer */}
            <div className="border-t border-gray-100 pt-4 text-center">
              <p className="text-xs text-gray-400">
                Este informe fue generado por EmpowEReal el {formatDate(generatedAt)}.
                Los datos están basados en fuentes reales: UltraCasas, InfoCasas, AirROI 2026 (abr 2025–mar 2026), Excel de mercado SCZ 2024-2026.
                Se recomienda validar con profesionales del sector inmobiliario local.
              </p>
              <p className="text-xs text-gray-300 mt-1">© 2026 EmpowEReal · rentscz.bo · Fuentes: AirROI, UltraCasas, InfoCasas, INE Bolivia</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
