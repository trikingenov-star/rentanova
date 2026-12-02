import { useState } from "react";
import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/AppLayout";
import { ScoreGauge } from "@/components/ScoreGauge";
import { KpiCard } from "@/components/KpiCard";
import { RiskBadge } from "@/components/RiskBadge";
import { useGetAnalysis, useGetComparables, useGetAnalysisReport } from "@workspace/api-client-react";
import {
  Building2, MapPin, TrendingUp, Star, Shield, AlertCircle,
  CheckCircle, XCircle, FileText, ChevronRight, ArrowRight,
  Home, Bath, Car, Layers, BedDouble, Info, Database,
  TrendingDown, Minus, BarChart2, Calendar, Users,
  Hammer, HardHat, Zap, Clock, Rocket, ChevronDown
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  CartesianGrid, AreaChart, Area, Cell
} from "recharts";
import {
  formatBOB, formatPercent, getClassificationLabel, getClassificationColor,
  getPropertyTypeLabel, getConditionLabel, formatDate, cn, getScoreColor, getScoreBg
} from "@/lib/utils";
import { RentalEstimateResult, StrategyResult, ConfidenceData, RentRange, MarketPosition, SeasonalityMonth, FutureProjectSummary, ValuationProjection } from "@/types";

const STRATEGY_LABELS: Record<string, string> = {
  tradicional: "Alquiler Tradicional",
  temporal: "Alquiler Temporal",
  turistico: "Turístico / Airbnb",
};

const STRATEGY_COLORS: Record<string, string> = {
  tradicional: "border-blue-200 bg-blue-50",
  temporal: "border-indigo-200 bg-indigo-50",
  turistico: "border-emerald-200 bg-emerald-50",
};

const SCENARIO_INFO = {
  conservador: { label: "Conservador", color: "border-amber-200 bg-amber-50", textColor: "text-amber-700", badgeColor: "bg-amber-100 text-amber-700" },
  probable: { label: "Probable", color: "border-blue-200 bg-blue-50", textColor: "text-blue-700", badgeColor: "bg-blue-100 text-blue-700" },
  optimista: { label: "Optimista", color: "border-emerald-200 bg-emerald-50", textColor: "text-emerald-700", badgeColor: "bg-emerald-100 text-emerald-700" },
};

function ConfidenceBadge({ level }: { level: "alta" | "media" | "baja" }) {
  const cfg = {
    alta: { label: "Precisión alta", cls: "bg-emerald-100 text-emerald-800 border-emerald-200", dot: "bg-emerald-500" },
    media: { label: "Precisión media", cls: "bg-blue-100 text-blue-800 border-blue-200", dot: "bg-blue-500" },
    baja: { label: "Precisión orientativa", cls: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-400" },
  }[level];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full border", cfg.cls)}>
      <span className={cn("w-1.5 h-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}

function MarketPositionBadge({ position }: { position: MarketPosition }) {
  const cfg = {
    sobre_mercado: { label: "Por encima del mercado", icon: TrendingUp, cls: "text-emerald-700 bg-emerald-50" },
    en_mercado: { label: "En línea con el mercado", icon: Minus, cls: "text-blue-700 bg-blue-50" },
    bajo_mercado: { label: "Por debajo del mercado", icon: TrendingDown, cls: "text-amber-700 bg-amber-50" },
  }[position];
  const Icon = cfg.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded", cfg.cls)}>
      <Icon size={11} />
      {cfg.label}
    </span>
  );
}

function RentRangeBar({ low, mid, high }: { low: number; mid: number; high: number }) {
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
        <span>Mín. {formatBOB(low)}</span>
        <span className="font-semibold text-gray-700">Típico {formatBOB(mid)}</span>
        <span>Máx. {formatBOB(high)}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full relative">
        <div
          className="absolute h-full bg-gradient-to-r from-amber-300 via-blue-400 to-emerald-400 rounded-full"
          style={{ left: "0%", right: "0%" }}
        />
        {/* Mid marker */}
        <div
          className="absolute w-2 h-2 bg-blue-600 border-2 border-white rounded-full shadow-sm -top-0.25"
          style={{ left: `${((mid - low) / (high - low)) * 100}%`, transform: "translateX(-50%)" }}
        />
      </div>
    </div>
  );
}

function StrategyCard({ strategy, result, isBest, rentRange, marketPosition, priceEstimated }: {
  strategy: string;
  result: StrategyResult;
  isBest: boolean;
  rentRange?: RentRange;
  marketPosition?: MarketPosition;
  priceEstimated?: boolean;
}) {
  const b = result.base;
  return (
    <div className={cn(
      "rounded-xl border-2 p-5 relative",
      isBest ? "border-emerald-400 bg-emerald-50" : STRATEGY_COLORS[strategy] ?? "border-gray-200 bg-gray-50"
    )}>
      {isBest && (
        <div className="absolute -top-3 left-4">
          <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
            MEJOR ESTRATEGIA
          </span>
        </div>
      )}
      <h3 className="font-bold text-gray-900 mb-1 mt-1">{STRATEGY_LABELS[strategy] ?? strategy}</h3>
      {marketPosition && (
        <div className="mb-3">
          <MarketPositionBadge position={marketPosition} />
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gray-400">Renta/mes</p>
          <p className="text-lg font-bold text-gray-900">{formatBOB(b.monthlyRent)}</p>
          {rentRange && (
            <p className="text-xs text-gray-400 mt-0.5">
              {formatBOB(rentRange.low)} – {formatBOB(rentRange.high)}
            </p>
          )}
        </div>
        {strategy === "turistico" && b.dailyRate && (
          <div>
            <p className="text-xs text-gray-400">Tarifa/noche</p>
            <p className="text-lg font-bold text-gray-900">{formatBOB(b.dailyRate)}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-400">Ocupación</p>
          <p className="text-lg font-bold text-gray-900">{formatPercent(b.occupancyRate * 100, 0)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Ingreso bruto/año</p>
          <p className="text-base font-bold text-emerald-700">{formatBOB(b.annualGrossIncome)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Ingreso neto/año</p>
          <p className="text-base font-bold text-emerald-700">{formatBOB(b.annualNetIncome)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            ROI Bruto
            {priceEstimated && <span className="text-amber-500 font-medium">(est.)</span>}
          </p>
          <p className="text-base font-bold text-blue-700">{formatPercent(b.roiGross)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            ROI Neto
            {priceEstimated && <span className="text-amber-500 font-medium">(est.)</span>}
          </p>
          <p className="text-base font-bold text-blue-700">{formatPercent(b.roiNet)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            Cap Rate
            {priceEstimated && <span className="text-amber-500 font-medium">(est.)</span>}
          </p>
          <p className="text-base font-bold text-gray-700">{formatPercent(b.capRate)}</p>
        </div>
        {b.paybackYears > 0 && (
          <div>
            <p className="text-xs text-gray-400">Recupero</p>
            <p className="text-base font-bold text-gray-700">{b.paybackYears.toFixed(1)} años</p>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-400">Costos operativos/año</p>
          <p className="text-sm font-medium text-gray-600">{formatBOB(b.operationalCosts)}</p>
        </div>
      </div>
      {rentRange && (
        <RentRangeBar low={rentRange.low} mid={rentRange.mid} high={rentRange.high} />
      )}
    </div>
  );
}

const IMPROVE_TIPS: Record<string, string[]> = {
  baja: [
    "Agrega el precio de compra para calcular ROI real",
    "Indica si la propiedad está amoblada (+precisión en tarifa STR)",
    "Añade amenities como piscina o gimnasio para afinar la estimación",
  ],
  media: [
    "Completa el estado de la propiedad y antigüedad para mayor detalle",
  ],
};

function ConfidenceBanner({ confidence, comparablesUsed }: { confidence: ConfidenceData; comparablesUsed: number }) {
  const bannerColors = {
    alta: "bg-emerald-50 border-emerald-200",
    media: "bg-blue-50 border-blue-200",
    baja: "bg-slate-50 border-slate-200",
  };
  const iconColors = {
    alta: "text-emerald-600",
    media: "text-blue-600",
    baja: "text-slate-500",
  };
  const subtitles = {
    alta: "Análisis completo con alta precisión de datos",
    media: "Buena estimación — algunos datos adicionales la afinarían",
    baja: "Estimación de zona basada en comparables de mercado",
  };

  const dateStr = confidence.dataLastUpdated
    ? new Date(confidence.dataLastUpdated).toLocaleDateString("es-BO", { year: "numeric", month: "short" })
    : "2025";

  const tips = IMPROVE_TIPS[confidence.level] ?? [];

  return (
    <div className={cn("rounded-xl border p-4", bannerColors[confidence.level])}>
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className={cn("flex-shrink-0 mt-0.5", iconColors[confidence.level])}>
          <Database size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <ConfidenceBadge level={confidence.level} />
            <span className="text-xs font-semibold text-gray-700">{subtitles[confidence.level]}</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1">
              <BarChart2 size={11} />
              {comparablesUsed > 0 ? `Basado en ~${comparablesUsed} propiedades comparables` : "Calibrado por zona de mercado"}
            </span>
            <span className="flex items-center gap-1">
              <Users size={11} />
              {confidence.sampleSizeProxy} anuncios STR activos en zona
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              Datos: {dateStr} · {confidence.dataSource}
            </span>
          </div>
          {tips.length > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Para aumentar la precisión:</p>
              <div className="space-y-1">
                {tips.map((tip, i) => (
                  <p key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                    <CheckCircle size={11} className="flex-shrink-0 mt-0.5 text-slate-400" />
                    {tip}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SmartDisclaimer({ confidence, zone }: { confidence: ConfidenceData; zone: any }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Info size={15} className="text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-700">Nota metodológica y limitaciones</h3>
      </div>
      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Metodología</p>
          <p className="text-xs text-gray-500 leading-relaxed">{confidence.methodology}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Fuentes de datos</p>
          <p className="text-xs text-gray-500">{confidence.dataSource} · Período: 2024-2026</p>
        </div>
        {confidence.reasons.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Factores de confianza</p>
            <ul className="space-y-1">
              {confidence.reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-gray-500">
                  <CheckCircle size={11} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-semibold text-gray-600">Aviso importante:</span> Esta estimación es de carácter
            orientativo y no constituye asesoramiento financiero ni inmobiliario. Los valores reales pueden variar
            según negociación individual, microubicación, acabados específicos y condiciones de mercado al momento
            de la transacción. Se recomienda validar con un agente inmobiliario certificado y solicitar valoración
            presencial antes de tomar decisiones de inversión.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const { data: analysis, isLoading } = useGetAnalysis(id ?? "");
  const result = analysis?.result as RentalEstimateResult | undefined;
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const { data: comparables } = useGetComparables({
    zone: analysis?.property?.zone,
    propertyType: analysis?.property?.propertyType,
    similarity: true,
    builtAreaM2: analysis?.property?.builtAreaM2,
    bedrooms: analysis?.property?.bedrooms,
    furnished: analysis?.property?.furnished,
  } as any);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 max-w-6xl mx-auto space-y-4">
          <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (!analysis || !result) {
    return (
      <AppLayout>
        <div className="p-6 flex items-center justify-center min-h-96">
          <div className="text-center">
            <Building2 size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="font-semibold text-gray-900">Análisis no encontrado</p>
            <Link href="/historial"><button className="mt-4 text-sm text-blue-600">Ver historial</button></Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const { scores, aiInsight, bestStrategy, zoneProfile, tradicional, temporal, turistico, confidence, rentRanges, marketPositions, comparablesUsed, seasonality, purchasePriceEstimated, estimatedPropertyValue } = result;
  const prop = analysis.property;

  const chartData = [
    { name: "Tradicional", ingreso: tradicional.base.annualGrossIncome, neto: tradicional.base.annualNetIncome },
    { name: "Temporal", ingreso: temporal.base.annualGrossIncome, neto: temporal.base.annualNetIncome },
    { name: "Turístico", ingreso: turistico.base.annualGrossIncome, neto: turistico.base.annualNetIncome },
  ];

  const radarData = [
    { subject: "Ubicación", score: scores.location },
    { subject: "Demanda", score: scores.demand },
    { subject: "Rentab.", score: scores.profitability },
    { subject: "Riesgo", score: scores.risk },
    { subject: "Liquidez", score: scores.liquidity },
  ];

  const bestResult = result[bestStrategy as keyof typeof result] as StrategyResult | undefined;

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin size={14} className="text-gray-400" />
              <span className="text-sm text-gray-500 capitalize">{zoneProfile?.displayName ?? prop.zone}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{analysis.title ?? prop.address}</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              {getPropertyTypeLabel(prop.propertyType)} · {prop.builtAreaM2}m² · {prop.bedrooms} dorm. · {prop.bathrooms} baños
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn("text-sm font-semibold px-4 py-2 rounded-xl border", getClassificationColor(scores.classification))}>
              {getClassificationLabel(scores.classification)}
            </span>
            <Link href={`/reporte/${id}`}>
              <button className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <FileText size={15} />
                Ver reporte
              </button>
            </Link>
          </div>
        </div>

        {/* Confidence Banner */}
        {confidence && (
          <ConfidenceBanner confidence={confidence} comparablesUsed={comparablesUsed ?? 0} />
        )}

        {/* ── HERO: Score + Best Strategy ─────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-4 items-stretch">
          {/* Score card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col items-center justify-center gap-3">
            <ScoreGauge score={scores.overall} label="Score General" size="lg" />
            <span className={cn("text-xs font-semibold px-3 py-1.5 rounded-full border text-center", getClassificationColor(scores.classification))}>
              {getClassificationLabel(scores.classification)}
            </span>
          </div>

          {/* Best Strategy card */}
          {bestResult && (
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Star size={15} className="text-emerald-200" />
                <span className="font-semibold text-emerald-100 uppercase text-xs tracking-wider">Mejor Estrategia Recomendada</span>
              </div>
              <h3 className="text-xl font-bold mb-4">{STRATEGY_LABELS[bestStrategy]}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-emerald-200 text-xs">Renta mensual</p>
                  <p className="text-xl font-bold">{formatBOB(bestResult.base.monthlyRent)}</p>
                  {rentRanges && bestStrategy === "tradicional" && (
                    <p className="text-emerald-300 text-xs mt-0.5">{formatBOB(rentRanges.tradicional.low)} – {formatBOB(rentRanges.tradicional.high)}</p>
                  )}
                  {rentRanges && bestStrategy === "temporal" && (
                    <p className="text-emerald-300 text-xs mt-0.5">{formatBOB(rentRanges.temporal.low)} – {formatBOB(rentRanges.temporal.high)}</p>
                  )}
                  {rentRanges && bestStrategy === "turistico" && (
                    <p className="text-emerald-300 text-xs mt-0.5">{formatBOB(rentRanges.turistico.monthlyLow)} – {formatBOB(rentRanges.turistico.monthlyHigh)}</p>
                  )}
                </div>
                <div>
                  <p className="text-emerald-200 text-xs">ROI Neto{purchasePriceEstimated ? " (est.)" : ""}</p>
                  <p className="text-xl font-bold">{formatPercent(bestResult.base.roiNet)}</p>
                </div>
                {bestResult.base.paybackYears > 0 && (
                  <div>
                    <p className="text-emerald-200 text-xs">Recupero{purchasePriceEstimated ? " (est.)" : ""}</p>
                    <p className="text-xl font-bold">{bestResult.base.paybackYears.toFixed(1)} años</p>
                  </div>
                )}
                <div>
                  <p className="text-emerald-200 text-xs">Ocupación</p>
                  <p className="text-xl font-bold">{formatPercent(bestResult.base.occupancyRate * 100, 0)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Strategy Comparison */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Comparar Estrategias</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StrategyCard
              strategy="tradicional"
              result={tradicional}
              isBest={bestStrategy === "tradicional"}
              rentRange={rentRanges?.tradicional}
              marketPosition={marketPositions?.tradicional}
              priceEstimated={purchasePriceEstimated}
            />
            <StrategyCard
              strategy="temporal"
              result={temporal}
              isBest={bestStrategy === "temporal"}
              rentRange={rentRanges?.temporal}
              marketPosition={marketPositions?.temporal}
              priceEstimated={purchasePriceEstimated}
            />
            <StrategyCard
              strategy="turistico"
              result={turistico}
              isBest={bestStrategy === "turistico"}
              rentRange={rentRanges ? {
                low: rentRanges.turistico.monthlyLow,
                mid: rentRanges.turistico.monthlyMid,
                high: rentRanges.turistico.monthlyHigh,
              } : undefined}
              marketPosition={marketPositions?.turistico}
              priceEstimated={purchasePriceEstimated}
            />
          </div>
          {purchasePriceEstimated && estimatedPropertyValue && (
            <p className="mt-3 text-xs text-amber-600 flex items-center gap-1.5">
              <Info size={12} />
              ROI, Cap Rate y Recupero calculados sobre precio de mercado estimado ({formatBOB(estimatedPropertyValue)}). Ingresa el precio real de compra para mayor precisión.
            </p>
          )}
        </div>

        {/* STR Nightly range callout if turistico */}
        {rentRanges && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Rango de estimación por estrategia</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">Tradicional / mes</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-gray-900">{formatBOB(rentRanges.tradicional.mid)}</span>
                  <span className="text-xs text-gray-400">típico</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{formatBOB(rentRanges.tradicional.low)} – {formatBOB(rentRanges.tradicional.high)}</p>
                <RentRangeBar low={rentRanges.tradicional.low} mid={rentRanges.tradicional.mid} high={rentRanges.tradicional.high} />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Temporal / mes</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-gray-900">{formatBOB(rentRanges.temporal.mid)}</span>
                  <span className="text-xs text-gray-400">típico</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{formatBOB(rentRanges.temporal.low)} – {formatBOB(rentRanges.temporal.high)}</p>
                <RentRangeBar low={rentRanges.temporal.low} mid={rentRanges.temporal.mid} high={rentRanges.temporal.high} />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Turístico / noche</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-gray-900">{formatBOB(rentRanges.turistico.nightlyMid)}</span>
                  <span className="text-xs text-gray-400">típico</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{formatBOB(rentRanges.turistico.nightlyLow)} – {formatBOB(rentRanges.turistico.nightlyHigh)}/noche</p>
                <RentRangeBar low={rentRanges.turistico.nightlyLow} mid={rentRanges.turistico.nightlyMid} high={rentRanges.turistico.nightlyHigh} />
              </div>
            </div>
          </div>
        )}

        {/* Income Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Comparación de Ingresos Anuales</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `Bs.${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: number) => formatBOB(v)}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
              <Bar dataKey="ingreso" name="Ingreso Bruto" fill="#3b82f6" radius={[4,4,0,0]} />
              <Bar dataKey="neto" name="Ingreso Neto" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Scenario Simulation */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Simulación de Escenarios — {STRATEGY_LABELS[bestStrategy]}</h2>
          <div className="grid grid-cols-3 gap-4">
            {(["conservador", "probable", "optimista"] as const).map(scenarioKey => {
              if (!bestResult) return null;
              const scenario = bestResult.scenarios[scenarioKey];
              const info = SCENARIO_INFO[scenarioKey];
              return (
                <div key={scenarioKey} className={cn("rounded-xl border-2 p-5", info.color)}>
                  <div className="flex items-center justify-between mb-4">
                    <span className={cn("text-xs font-bold uppercase tracking-wider", info.textColor)}>{info.label}</span>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", info.badgeColor)}>
                      {formatPercent(scenario.occupancyRate * 100, 0)} ocup.
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{formatBOB(scenario.monthlyRent)}</p>
                  <p className="text-xs text-gray-500 mb-3">por mes</p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Ingreso neto/año</span>
                      <span className="font-semibold text-gray-800">{formatBOB(scenario.annualNetIncome)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">ROI Neto</span>
                      <span className="font-semibold">{scenario.roiNet > 0 ? formatPercent(scenario.roiNet) : "—"}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Cap Rate</span>
                      <span className="font-semibold">{scenario.capRate > 0 ? formatPercent(scenario.capRate) : "—"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Recommendation */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center">
              <Star size={14} className="text-white" />
            </div>
            <span className="font-bold text-sm uppercase tracking-wide text-blue-300">Recomendación IA</span>
          </div>

          <p className="text-slate-200 leading-relaxed mb-5 text-sm">{aiInsight.summary}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {aiInsight.strengths.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2.5">Fortalezas</h4>
                <ul className="space-y-1.5">
                  {aiInsight.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {aiInsight.weaknesses.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2.5">Puntos a mejorar</h4>
                <ul className="space-y-1.5">
                  {aiInsight.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <AlertCircle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {aiInsight.recommendations.length > 0 && (
            <div className="mt-5">
              <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2.5">Recomendaciones</h4>
              <ul className="space-y-1.5">
                {aiInsight.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <ArrowRight size={13} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {aiInsight.riskWarnings.length > 0 && (
            <div className="mt-5 p-3.5 bg-red-900/30 border border-red-800/50 rounded-lg">
              <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">Alertas de Riesgo</h4>
              <ul className="space-y-1.5">
                {aiInsight.riskWarnings.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-red-300">
                    <XCircle size={13} className="text-red-400 flex-shrink-0 mt-0.5" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Future Developments & Valuation Projection */}
        {aiInsight.futureDevelopments && aiInsight.futureDevelopments.length > 0 && (
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-2xl p-6 text-white">
            {/* Header */}
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Rocket size={14} className="text-white" />
              </div>
              <span className="font-bold text-sm uppercase tracking-wide text-emerald-300">Proyectos Futuros & Plusvalía</span>
            </div>
            <p className="text-slate-400 text-xs mb-5 ml-9">Proyectos urbanísticos e infraestructura que impactarán el valor de esta zona</p>

            {/* Valuation projection bar */}
            {aiInsight.valuationProjection && (
              <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Perspectiva de plusvalía</p>
                    <p className="text-sm font-bold text-white mt-0.5">{aiInsight.valuationProjection.outlookLabel}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">+{aiInsight.valuationProjection.annualAppreciationPct}%/año</p>
                    <p className="text-emerald-400 font-bold text-lg">+{aiInsight.valuationProjection.projected5yrGrowthPct}% en 5 años</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="bg-white/5 rounded-lg p-2.5 text-center">
                    <p className="text-xs text-slate-500">En 3 años</p>
                    <p className="text-emerald-400 font-bold text-base">+{aiInsight.valuationProjection.projected3yrGrowthPct}%</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-2.5 text-center">
                    <p className="text-xs text-slate-500">En 5 años</p>
                    <p className="text-emerald-400 font-bold text-base">+{aiInsight.valuationProjection.projected5yrGrowthPct}%</p>
                  </div>
                </div>
                {aiInsight.valuationProjection.catalysts.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5">Catalizadores clave:</p>
                    <ul className="space-y-1">
                      {aiInsight.valuationProjection.catalysts.map((c, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-slate-300">
                          <Zap size={11} className="text-amber-400 flex-shrink-0 mt-0.5" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Project cards */}
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Proyectos destacados</p>
            <div className="space-y-3">
              {aiInsight.futureDevelopments.map((proj, i) => {
                const impactColor = proj.valueImpact === "muy_alto" ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                  : proj.valueImpact === "alto" ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                  : proj.valueImpact === "moderado" ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                  : "text-slate-400 bg-slate-500/10 border-slate-500/30";
                const impactLabel = proj.valueImpact === "muy_alto" ? "Impacto muy alto"
                  : proj.valueImpact === "alto" ? "Impacto alto"
                  : proj.valueImpact === "moderado" ? "Impacto moderado"
                  : "Impacto bajo";
                const statusDot = proj.status === "en_construccion" ? "bg-emerald-400"
                  : proj.status === "aprobado" ? "bg-blue-400"
                  : "bg-amber-400";
                const statusLabel = proj.status === "en_construccion" ? "En construcción"
                  : proj.status === "aprobado" ? "Aprobado"
                  : "Planificado";
                const typeIcon = proj.type === "infraestructura" ? <HardHat size={13} />
                  : proj.type === "residencial" ? <Building2 size={13} />
                  : proj.type === "hotelería" ? <Star size={13} />
                  : <Hammer size={13} />;

                return (
                  <div key={i} className="border border-white/10 rounded-xl p-3.5 bg-white/5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-start gap-2 flex-1">
                        <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5 text-slate-400">
                          {typeIcon}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white leading-tight">{proj.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center gap-1">
                              <div className={cn("w-1.5 h-1.5 rounded-full", statusDot)} />
                              <span className="text-[10px] text-slate-400">{statusLabel}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400">
                              <Clock size={9} />
                              {proj.expectedCompletion}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className={cn("flex-shrink-0 text-[10px] font-bold px-2 py-1 rounded-full border", impactColor)}>
                        +{proj.impactPct}% valor
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{proj.description}</p>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">
              * Proyecciones basadas en patrones históricos de zonas similares en SCZ y ciudades comparables de América del Sur. No constituyen garantía de rendimiento futuro.
            </p>
          </div>
        )}

        {/* Zone info */}
        {zoneProfile && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={16} className="text-blue-600" />
              <h2 className="text-lg font-bold text-gray-900">Zona: {zoneProfile.displayName}</h2>
            </div>
            <p className="text-gray-500 text-sm mb-4 leading-relaxed">{zoneProfile.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              {[
                { label: "Demanda", value: zoneProfile.demandIntensity },
                { label: "Inversión", value: zoneProfile.investorAppeal },
                { label: "Corto plazo", value: zoneProfile.shortTermAttractiveness },
                { label: "Turismo", value: zoneProfile.tourismPotential },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <div className={cn("text-2xl font-bold", getScoreColor(value))}>{value}</div>
                  <div className="text-xs text-gray-400">{label}</div>
                </div>
              ))}
            </div>
            {zoneProfile.nearbyPOIs?.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Puntos de interés cercanos</p>
                <div className="flex flex-wrap gap-1.5">
                  {zoneProfile.nearbyPOIs.map(poi => (
                    <span key={poi} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">{poi}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Comparables — Similarity Mode */}
        {comparables && comparables.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Propiedades Comparables</h2>
                <p className="text-xs text-gray-400 mt-0.5">Ordenadas por similitud a tu propiedad (zona, tipo, m², dormitorios, amoblado)</p>
              </div>
              <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                <BarChart2 size={12} />
                {comparables.length} comparables
              </div>
            </div>

            {/* Top-3 highlighted cards */}
            {(comparables as any[]).slice(0, 3).some((c: any) => c.similarityPct !== undefined) && (
              <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-gray-100">
                {(comparables as any[]).slice(0, 3).map((comp: any, i: number) => {
                  const simPct: number = comp.similarityPct ?? 0;
                  return (
                    <div key={comp.id} className={cn(
                      "rounded-xl border p-4",
                      i === 0 ? "border-emerald-200 bg-emerald-50" : "border-gray-100 bg-gray-50"
                    )}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={cn(
                          "text-xs font-bold px-2 py-0.5 rounded-full",
                          simPct >= 80 ? "bg-emerald-100 text-emerald-800" :
                          simPct >= 60 ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-700"
                        )}>
                          {simPct}% similar
                        </span>
                        {i === 0 && <span className="text-xs text-emerald-700 font-semibold">Más parecido</span>}
                      </div>
                      <p className="text-sm font-medium text-gray-800 mb-1 line-clamp-1">{comp.address}</p>
                      <p className="text-xs text-gray-400 mb-3">{comp.builtAreaM2}m² · {comp.bedrooms} dorm. · {comp.furnished ? "Amoblado" : "Sin amueblar"}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-xs text-gray-400">Tradicional/mes</p>
                          <p className="text-sm font-bold text-gray-900">{formatBOB(comp.monthlyRentTradicional)}</p>
                        </div>
                        {comp.nightlyRateTuristico > 0 && (
                          <div>
                            <p className="text-xs text-gray-400">STR/noche</p>
                            <p className="text-sm font-bold text-gray-900">{formatBOB(comp.nightlyRateTuristico)}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs text-gray-400">Ocupación</p>
                          <p className="text-sm font-bold text-emerald-700">{formatPercent(comp.occupancyRate * 100, 0)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Fuente</p>
                          <p className="text-xs text-gray-500">{comp.dataSource ?? comp.lastUpdated}</p>
                        </div>
                      </div>
                      {comp.similarityReasons && comp.similarityReasons.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="text-xs text-gray-400 leading-snug">{comp.similarityReasons.join(" · ")}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Full table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Dirección</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Similitud</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">m²</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Dorm.</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tradicional/mes</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">STR/noche</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ocupación</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actualizado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(comparables as any[]).slice(0, 8).map((comp: any) => {
                    const simPct: number | null = comp.similarityPct !== undefined ? comp.similarityPct : null;
                    return (
                      <tr key={comp.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-700">{comp.address}</td>
                        <td className="px-4 py-3 text-right">
                          {simPct !== null ? (
                            <span className={cn(
                              "text-xs font-bold px-2 py-0.5 rounded-full",
                              simPct >= 80 ? "bg-emerald-100 text-emerald-800" :
                              simPct >= 60 ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-600"
                            )}>
                              {simPct}%
                            </span>
                          ) : "—"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-right">{comp.builtAreaM2}m²</td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-right">{comp.bedrooms}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{formatBOB(comp.monthlyRentTradicional)}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                          {comp.nightlyRateTuristico > 0 ? formatBOB(comp.nightlyRateTuristico) : "—"}
                        </td>
                        <td className="px-4 py-3 text-sm text-right">
                          <span className="font-medium text-emerald-700">{formatPercent(comp.occupancyRate * 100, 0)}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 text-right">{comp.lastUpdated}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ACCORDION: Análisis avanzado ────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <button
            onClick={() => setAdvancedOpen(o => !o)}
            className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <BarChart2 size={16} className="text-blue-600" />
              <span className="font-semibold text-gray-900">Perfil completo de inversión</span>
              <span className="text-xs text-gray-400 hidden sm:inline">— scoring detallado, estacionalidad, radar</span>
            </div>
            <ChevronDown size={18} className={cn("text-gray-400 transition-transform duration-200", advancedOpen && "rotate-180")} />
          </button>

          {advancedOpen && (
            <div className="border-t border-gray-100 p-6 space-y-8">

              {/* Sub-dimension scores */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-5">Scoring por Dimensión</h3>
                <div className="flex flex-wrap justify-around gap-6">
                  <ScoreGauge score={scores.location} label="Ubicación" size="md" />
                  <ScoreGauge score={scores.demand} label="Demanda" size="md" />
                  <ScoreGauge score={scores.profitability} label="Rentabilidad" size="md" />
                  <ScoreGauge score={scores.risk} label="Seguridad" size="md" />
                  <ScoreGauge score={scores.liquidity} label="Liquidez" size="md" />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-0">
                  <RiskBadge level={scores.regulatoryRisk} label="Riesgo Regulatorio" />
                  <RiskBadge level={scores.vacancyRisk} label="Riesgo de Vacancia" />
                </div>
              </div>

              {/* Seasonality Chart */}
              {seasonality && seasonality.length > 0 && (
                <div>
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-base font-bold text-gray-900">Estacionalidad Mensual — Turístico / Airbnb</h3>
                    <span className="text-xs bg-emerald-50 border border-emerald-100 text-emerald-700 font-semibold px-2.5 py-1 rounded-full flex-shrink-0">
                      Perfil SCZ 2025-2026
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-5">
                    Ingresos estimados por mes basados en ocupación histórica calibrada de AirROI. Dic = pico (+45%), Abr = mínimo (-30%).
                  </p>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={seasonality} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="monthShort" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="income" tick={{ fontSize: 10 }} tickFormatter={v => `Bs.${(v/1000).toFixed(0)}k`} />
                      <YAxis yAxisId="occ" orientation="right" tick={{ fontSize: 10 }} tickFormatter={v => `${Math.round(v*100)}%`} domain={[0, 1]} />
                      <Tooltip
                        contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                        formatter={(value: any, name: string) => {
                          if (name === "Ingresos est.") return [formatBOB(value), name];
                          if (name === "Ocupación") return [formatPercent(value * 100, 0), name];
                          return [value, name];
                        }}
                      />
                      <Bar yAxisId="income" dataKey="estimatedIncome" name="Ingresos est." radius={[4,4,0,0]}>
                        {seasonality.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={entry.isPeak ? "#10b981" : entry.isLow ? "#f97316" : "#3b82f6"}
                            fillOpacity={entry.isPeak || entry.isLow ? 1 : 0.75}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-3 mt-3">
                    {seasonality.filter(s => s.isPeak || s.isLow).map(s => (
                      <div key={s.month} className={cn(
                        "flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium",
                        s.isPeak ? "bg-emerald-100 text-emerald-800" : "bg-orange-100 text-orange-800"
                      )}>
                        <span>{s.isPeak ? "▲" : "▼"}</span>
                        {s.month}: {formatBOB(s.estimatedIncome)}/mes ({formatPercent(s.occupancyRate * 100, 0)} ocup.)
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Radar chart */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-4">Perfil de la Inversión</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData} outerRadius="62%" cx="50%" cy="50%">
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: "#64748b" }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Smart Disclaimer */}
              {confidence && <SmartDisclaimer confidence={confidence} zone={zoneProfile} />}

            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
