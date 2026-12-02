import { Check, X, Star, Building2, Zap, Crown, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { usePlan } from "@/hooks/usePlan";

const PLANS = [
  {
    id: "free" as const,
    name: "Free",
    price: "$0",
    period: "/mes",
    annualPrice: null,
    description: "Ideal para conocer la plataforma",
    icon: Building2,
    color: "slate",
    features: [
      { label: "2 análisis completos por mes", included: true },
      { label: "ROI, Yield y Cap Rate (3 estrategias)", included: true },
      { label: "Scoring de zona y recomendación AI", included: true },
      { label: "Comparables reales top-3 con similitud", included: false },
      { label: "Backtesting con MAPE/R²", included: false },
      { label: "Estacionalidad STR mensual (12 meses)", included: false },
      { label: "Historial ilimitado de análisis", included: false },
      { label: "Export PDF del informe", included: false },
      { label: "Soporte prioritario", included: false },
    ],
    cta: "Plan actual",
    ctaVariant: "outline" as const,
  },
  {
    id: "pro" as const,
    name: "Pro",
    price: "$19",
    period: "/mes",
    annualPrice: "$190/año",
    annualSaving: "ahorra $38",
    description: "Para inversores activos en SCZ",
    icon: Zap,
    color: "blue",
    badge: "Más popular",
    founderPrice: "$9/mes de por vida",
    features: [
      { label: "Análisis ilimitados", included: true },
      { label: "ROI, Yield y Cap Rate (3 estrategias)", included: true },
      { label: "Scoring de zona y recomendación AI", included: true },
      { label: "Comparables reales top-3 con similitud", included: true },
      { label: "Backtesting con MAPE/R²", included: true },
      { label: "Estacionalidad STR mensual (12 meses)", included: true },
      { label: "Historial ilimitado de análisis", included: true },
      { label: "Export PDF del informe", included: true },
      { label: "Soporte prioritario", included: false },
    ],
    cta: "Empezar Pro",
    ctaVariant: "primary" as const,
  },
  {
    id: "agency" as const,
    name: "Agencia",
    price: "$49",
    period: "/mes",
    annualPrice: "$490/año",
    annualSaving: "ahorra $98",
    description: "Para agentes y desarrolladores",
    icon: Crown,
    color: "emerald",
    features: [
      { label: "Todo lo de Pro", included: true },
      { label: "5 usuarios incluidos", included: true },
      { label: "PDF con logo personalizado (white-label)", included: true },
      { label: "Análisis multi-propiedad comparados", included: true },
      { label: "Exportación masiva a Excel", included: true },
      { label: "API de acceso (en desarrollo)", included: true },
      { label: "Soporte prioritario 24h", included: true },
      { label: "Onboarding personalizado", included: true },
      { label: "Acceso anticipado a nuevas funciones", included: true },
    ],
    cta: "Contactar ventas",
    ctaVariant: "emerald" as const,
  },
];

const FAQ = [
  {
    q: "¿Puedo cancelar en cualquier momento?",
    a: "Sí, puedes cancelar cuando quieras. No hay contratos ni penalizaciones. El acceso Pro se mantiene hasta el final del período pagado.",
  },
  {
    q: "¿Los precios son en dólares o bolivianos?",
    a: "Los precios están en USD. Aceptamos tarjetas internacionales. Próximamente también transferencias bancarias en BOB.",
  },
  {
    q: "¿Qué es la oferta Fundadores?",
    a: "Los primeros 50 usuarios que se suscriban al plan Pro acceden a $9/mes de por vida (en lugar de $19). Es nuestra forma de recompensar a los early adopters.",
  },
  {
    q: "¿Con qué frecuencia se actualizan los datos de mercado?",
    a: "Los datos de zona y comparables se actualizan trimestralmente con fuentes reales (AirROI, portales inmobiliarios SCZ, datos Excel 2024-2026).",
  },
];

export default function Pricing() {
  const [, navigate] = useLocation();
  const { tier, upgradeTo } = usePlan();

  const handleSelect = (planId: typeof PLANS[number]["id"]) => {
    if (planId === "free") return;
    if (planId === "agency") {
      window.open("mailto:ventas@rentscz.bo?subject=Plan Agencia", "_blank");
      return;
    }
    upgradeTo(planId);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors"
        >
          <ArrowLeft size={16} /> Volver al dashboard
        </button>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-4">
            <Star size={14} className="text-amber-400" />
            Oferta Fundadores: primeros 50 usuarios Pro a $9/mes de por vida
          </div>
          <h1 className="text-4xl font-bold mb-3">
            Planes simples y transparentes
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Empieza gratis. Escala cuando lo necesites.
            Una sola decisión de inversión optimizada cubre el costo del año.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isCurrentPlan = tier === plan.id;
            const isPrimary = plan.ctaVariant === "primary";
            const isEmerald = plan.ctaVariant === "emerald";

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border p-6 flex flex-col transition-all ${
                  isPrimary
                    ? "border-blue-500/60 bg-blue-950/40 shadow-xl shadow-blue-900/20 scale-[1.02]"
                    : isEmerald
                    ? "border-emerald-500/40 bg-emerald-950/20"
                    : "border-white/10 bg-white/5"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="mb-5">
                  <div className={`w-10 h-10 rounded-xl mb-3 flex items-center justify-center ${
                    isPrimary ? "bg-blue-600/30 border border-blue-500/40"
                    : isEmerald ? "bg-emerald-600/20 border border-emerald-500/30"
                    : "bg-white/10 border border-white/10"
                  }`}>
                    <Icon size={20} className={isPrimary ? "text-blue-400" : isEmerald ? "text-emerald-400" : "text-slate-400"} />
                  </div>
                  <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                  <p className="text-sm text-slate-400 mt-0.5">{plan.description}</p>
                </div>

                <div className="mb-2">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    <span className="text-slate-400 text-sm">{plan.period}</span>
                  </div>
                  {plan.annualPrice && (
                    <p className="text-xs text-slate-500 mt-1">
                      {plan.annualPrice} · <span className="text-emerald-400">{plan.annualSaving}</span>
                    </p>
                  )}
                  {plan.founderPrice && (
                    <div className="mt-2 text-xs bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5 text-amber-300 flex items-center gap-1.5">
                      <Star size={11} className="text-amber-400 flex-shrink-0" />
                      <span>Oferta Fundadores: <strong>{plan.founderPrice}</strong></span>
                    </div>
                  )}
                </div>

                <ul className="space-y-2.5 my-6 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className={`flex items-start gap-2.5 text-sm ${f.included ? "text-slate-200" : "text-slate-600"}`}>
                      {f.included
                        ? <Check size={15} className={`mt-0.5 flex-shrink-0 ${isPrimary ? "text-blue-400" : isEmerald ? "text-emerald-400" : "text-slate-400"}`} />
                        : <X size={15} className="mt-0.5 flex-shrink-0" />
                      }
                      {f.label}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelect(plan.id)}
                  disabled={isCurrentPlan && plan.id === "free"}
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isCurrentPlan
                      ? "border border-white/20 text-slate-400 cursor-default"
                      : isPrimary
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40"
                      : isEmerald
                      ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
                      : "border border-white/20 text-white hover:bg-white/10"
                  }`}
                >
                  {isCurrentPlan ? "Plan actual" : plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">Comparativa completa</h2>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium w-1/2">Función</th>
                  <th className="text-center px-4 py-4 text-slate-300 font-semibold">Free</th>
                  <th className="text-center px-4 py-4 text-blue-300 font-semibold bg-blue-950/20">Pro</th>
                  <th className="text-center px-4 py-4 text-emerald-300 font-semibold">Agencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  ["Análisis por mes", "2", "Ilimitados", "Ilimitados"],
                  ["ROI / Yield / Cap Rate", "✓", "✓", "✓"],
                  ["Comparación 3 estrategias", "✓", "✓", "✓"],
                  ["Scoring AI por zona", "✓", "✓", "✓"],
                  ["Comparables reales top-3", "—", "✓", "✓"],
                  ["Backtesting MAPE/R²", "—", "✓", "✓"],
                  ["Estacionalidad STR 12 meses", "—", "✓", "✓"],
                  ["Historial de análisis", "Limitado", "Ilimitado", "Ilimitado"],
                  ["Export PDF", "—", "✓", "✓ (con logo)"],
                  ["Multi-usuario", "—", "—", "5 usuarios"],
                  ["Soporte prioritario", "—", "—", "✓ 24h"],
                ].map(([feature, free, pro, agency], i) => (
                  <tr key={i} className="hover:bg-white/3 transition-colors">
                    <td className="px-6 py-3.5 text-slate-300">{feature}</td>
                    <td className="px-4 py-3.5 text-center text-slate-400">{free}</td>
                    <td className="px-4 py-3.5 text-center text-slate-200 bg-blue-950/10 font-medium">{pro}</td>
                    <td className="px-4 py-3.5 text-center text-slate-300">{agency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Preguntas frecuentes</h2>
          <div className="space-y-4">
            {FAQ.map((item, i) => (
              <div key={i} className="rounded-xl border border-white/10 bg-white/5 p-5">
                <h3 className="font-semibold text-white mb-2">{item.q}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-16 p-8 rounded-2xl border border-blue-500/20 bg-blue-950/20">
          <p className="text-slate-400 text-sm">
            ¿Tienes preguntas? Escríbenos a <a href="mailto:hola@rentscz.bo" className="text-blue-400 hover:text-blue-300">hola@rentscz.bo</a>
          </p>
        </div>
      </div>
    </div>
  );
}
