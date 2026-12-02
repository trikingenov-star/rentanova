import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import {
  TrendingUp, MapPin, BarChart3, Star, CheckCircle, ArrowRight, Shield, Zap, Globe,
  X, Play, Lock, BarChart2, Rocket, FlaskConical, Copy, Check, Building2, Users, Plane,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";

// ─── Demo Modal ──────────────────────────────────────────────────────────────
function DemoModal({ onClose }: { onClose: () => void }) {
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const [copied, setCopied] = useState<"email" | "pass" | null>(null);

  const copyToClipboard = (text: string, field: "email" | "pass") => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(field);
    setTimeout(() => setCopied(null), 1500);
  };

  const handleDemoAccess = () => {
    login("demo@rentscz.bo", "demo1234");
    navigate("/dashboard");
    onClose();
  };

  const FEATURES = [
    { icon: BarChart3, color: "bg-blue-500", label: "3 estrategias de alquiler comparadas" },
    { icon: TrendingUp, color: "bg-emerald-500", label: "ROI, yield y cap rate calculados" },
    { icon: Star, color: "bg-amber-500", label: "Score IA + recomendación personalizada" },
    { icon: Rocket, color: "bg-purple-500", label: "Proyectos futuros y plusvalía por zona" },
    { icon: BarChart2, color: "bg-indigo-500", label: "Gráfico estacional STR mes a mes" },
    { icon: FlaskConical, color: "bg-rose-500", label: "Backtesting con MAPE, MAE y R²" },
  ];

  const MOCK_STRATEGIES = [
    { label: "Tradicional", amount: "Bs. 4,800", roi: "9.2%", bar: 52, color: "bg-blue-500" },
    { label: "Temporal", amount: "Bs. 6,200", roi: "13.8%", bar: 68, color: "bg-violet-500" },
    { label: "Turístico", amount: "Bs. 9,450", roi: "22.4%", bar: 100, color: "bg-emerald-500", best: true },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
          <X size={15} className="text-gray-500" />
        </button>

        <div className="bg-gradient-to-r from-slate-900 to-blue-900 rounded-t-3xl px-5 sm:px-7 py-7 text-white">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="bg-[#2020cc] rounded-lg px-2.5 py-1"><Logo size="sm" variant="dark" /></div>
            <span className="ml-2 text-xs bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full">Demo gratuita</span>
          </div>
          <h2 className="text-2xl font-bold mb-1">Mira cómo funciona</h2>
          <p className="text-slate-400 text-sm">Análisis profesional de inversión inmobiliaria para Santa Cruz de la Sierra</p>
        </div>

        <div className="p-5 sm:p-7 space-y-7">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Qué incluye la plataforma</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FEATURES.map(({ icon: Icon, color, label }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0", color)}>
                    <Icon size={13} className="text-white" />
                  </div>
                  <span className="text-sm text-gray-700">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Ejemplo ilustrativo de resultados</p>
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white">
              <div className="flex items-start justify-between mb-5 gap-3">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Propiedad analizada</p>
                  <p className="text-sm font-semibold text-white">Depto 2 dorm · 75 m² · Palermo</p>
                  <p className="text-xs text-slate-500 mt-0.5">Amoblado · Piscina · Piso 6</p>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl px-3 py-1.5">
                  <span className="text-2xl font-black text-white">87</span>
                  <div>
                    <p className="text-[10px] text-slate-400 leading-none">/ 100</p>
                    <p className="text-[10px] text-emerald-400 font-semibold leading-none">Excelente</p>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Comparación de estrategias</p>
              <div className="space-y-2.5">
                {MOCK_STRATEGIES.map(s => (
                  <div key={s.label} className="flex items-center gap-2 sm:gap-3">
                    <span className="text-xs text-slate-400 w-16 sm:w-20 flex-shrink-0">{s.label}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", s.color)} style={{ width: `${s.bar}%` }} />
                    </div>
                    <span className="text-xs font-bold text-white w-20 text-right">{s.amount}/mes</span>
                    <span className={cn("text-[10px] font-bold w-10 text-right", s.best ? "text-emerald-400" : "text-slate-400")}>{s.roi}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
                {[
                  { label: "Plusvalía 5 años", value: "+62%", color: "text-emerald-400" },
                  { label: "Recupero inversión", value: "4.5 años", color: "text-amber-400" },
                  { label: "Ocupación STR", value: "68%", color: "text-blue-400" },
                ].map(m => (
                  <div key={m.label} className="text-center">
                    <p className={cn("text-base font-bold", m.color)}>{m.value}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Lock size={14} className="text-blue-500" />
              <p className="text-sm font-semibold text-blue-900">Cuenta de demostración</p>
            </div>
            <div className="space-y-2">
              {[
                { label: "Email", value: "demo@rentscz.bo", field: "email" as const },
                { label: "Contraseña", value: "demo1234", field: "pass" as const },
              ].map(({ label, value, field }) => (
                <div key={field} className="flex items-center gap-2">
                  <span className="text-xs text-blue-500 w-20">{label}</span>
                  <div className="flex-1 bg-white border border-blue-100 rounded-lg px-3 py-1.5 flex items-center justify-between">
                    <code className="text-sm text-slate-700">{value}</code>
                    <button onClick={() => copyToClipboard(value, field)} className="text-blue-400 hover:text-blue-600 transition-colors ml-2 flex-shrink-0">
                      {copied === field ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleDemoAccess} className="flex-1 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
              <Play size={15} className="fill-white" />
              Probar ahora con cuenta demo
            </button>
            <Link href="/login">
              <button onClick={onClose} className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-all">
                Crear cuenta gratis
              </button>
            </Link>
          </div>

          <p className="text-center text-xs text-gray-400">Sin tarjeta de crédito · 2 análisis gratis/mes en plan Free · Cancela cuando quieras</p>
        </div>
      </div>
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────
export default function Landing() {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {showDemo && <DemoModal onClose={() => setShowDemo(false)} />}

      <section className="relative min-h-screen gradient-navy flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 to-slate-900/95" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-96 h-96 rounded-full bg-blue-500 blur-3xl" />
          <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-indigo-500 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 pt-32">
          <div className="max-w-3xl lg:max-w-2xl xl:max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-full px-4 py-1.5 mb-6">
              <Zap size={14} className="text-blue-400" />
              <span className="text-blue-300 text-sm font-medium">Plataforma IA para Santa Cruz de la Sierra</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-bold text-white leading-tight mb-6">
              Analiza el potencial de tu propiedad con{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">inteligencia real</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl">
              Compara ingresos por alquiler tradicional, temporal y turístico. Obtén ROI, yields, scoring de inversión y recomendaciones IA para cada propiedad — adaptado al mercado de Santa Cruz.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link href="/login">
                <button className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2">
                  Analizar mi propiedad <ArrowRight size={18} />
                </button>
              </Link>
              <button onClick={() => setShowDemo(true)} className="px-8 py-4 text-base font-medium text-white border border-white/20 hover:bg-white/10 rounded-xl transition-all flex items-center justify-center gap-2">
                <Play size={16} className="fill-white" /> Ver demostración
              </button>
            </div>

            <div className="flex flex-wrap gap-6">
              {[
                { label: "Anuncios STR en SCZ (AirROI 2026)", value: "1,594" },
                { label: "Zonas analizadas", value: "17" },
                { label: "Datos de mercado 2024-2026", value: "100%" },
              ].map(stat => (
                <div key={stat.label}>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-slate-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:block absolute right-8 top-1/2 -translate-y-1/2 w-80 xl:w-96">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide">Score de Inversión</p>
                <p className="text-3xl font-bold text-white mt-0.5">94 <span className="text-sm text-emerald-400 font-normal">/ 100</span></p>
              </div>
              <div className="px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
                <span className="text-emerald-400 text-sm font-semibold">Excelente</span>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { label: "Alquiler Turístico/mes", value: "Bs. 27,075", color: "text-emerald-400" },
                { label: "ROI Neto", value: "35.8%", color: "text-blue-400" },
                { label: "Recupero de inversión", value: "2.8 años", color: "text-amber-400" },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-xs text-slate-400">{item.label}</span>
                  <span className={`text-sm font-bold ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 text-xs text-slate-500 italic">Ejemplo · Departamento · Equipetrol · 95 m²</div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Todo lo que necesitas para invertir con confianza</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">Diseñado para agencias, inversores, brokers y operadores de renta corta en Santa Cruz de la Sierra.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: BarChart3, title: "Análisis por 3 estrategias", desc: "Compara ingresos de alquiler tradicional, temporal y turístico con un solo formulario. Toma decisiones informadas con datos reales.", color: "bg-blue-600" },
              { icon: TrendingUp, title: "ROI y métricas completas", desc: "Obtén ROI bruto y neto, yield, cap rate, ocupación estimada, payback y escenarios conservador, probable y optimista.", color: "bg-emerald-600" },
              { icon: Star, title: "Score de inversión IA", desc: "Scoring inteligente de ubicación, demanda, rentabilidad, riesgo y liquidez. Recomendación personalizada por propiedad.", color: "bg-amber-500" },
              { icon: MapPin, title: "Adaptado a Santa Cruz", desc: "Datos específicos de Equipetrol, Urubó, Sirari, Centro, Norte, Hamacas y más zonas. Mercado local, no genérico.", color: "bg-indigo-600" },
              { icon: Shield, title: "Análisis de riesgo", desc: "Evalúa riesgo regulatorio, de vacancia y de mercado. Identifica alertas antes de comprometer tu inversión.", color: "bg-purple-600" },
              { icon: Globe, title: "Reportes exportables", desc: "Genera reportes profesionales para presentar a socios, bancos o clientes. Formato listo para imprimir y compartir.", color: "bg-rose-600" },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-4`}><Icon size={20} className="text-white" /></div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">¿Cómo funciona?</h2>
            <p className="text-lg text-gray-500">3 pasos para obtener tu análisis completo</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Ingresa los datos", desc: "Completa el formulario con ubicación, superficie, características y datos financieros opcionales de la propiedad." },
              { step: "02", title: "El motor analiza", desc: "Nuestro motor calcula ingresos, ROI, ocupación y scoring basado en datos reales del mercado cruceño." },
              { step: "03", title: "Recibe tu informe", desc: "Obtén resultados detallados con comparación de estrategias, escenarios y recomendación IA personalizada." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="relative">
                <div className="text-6xl font-black text-gray-100 mb-2">{step}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Para quién es EmpowEReal</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { title: "Inversores Inmobiliarios", items: ["Evalúa propiedades antes de comprar", "Compara ROI entre activos", "Simula escenarios de rentabilidad"] },
              { title: "Agencias Inmobiliarias", items: ["Asesora clientes con datos sólidos", "Genera reportes profesionales", "Destaca frente a la competencia"] },
              { title: "Brokers y Consultores", items: ["Valida proyectos para clientes", "Acelera el proceso de decisión", "Credibilidad con análisis IA"] },
              { title: "Operadores de Renta Corta", items: ["Estima ingresos por Airbnb / Booking", "Compara con alquiler tradicional", "Optimiza pricing y ocupación"] },
            ].map(({ title, items }) => (
              <div key={title} className="bg-white rounded-2xl p-6 border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
                <ul className="space-y-2.5">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2.5 text-gray-600 text-sm">
                      <CheckCircle size={15} className="text-emerald-500 flex-shrink-0" />{item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">Casos de uso típicos</h2>
          <p className="text-center text-gray-500 mb-12">Situaciones reales del día a día de un agente en SCZ</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Building2, title: "Comparar 3 departamentos en Equipetrol", text: "Ingresa los tres inmuebles y compara ROI neto, ocupación y estrategia óptima lado a lado, en minutos en lugar de días con hojas de cálculo." },
              { icon: Users, title: "Presentar un análisis a un cliente", text: "Genera un reporte con score de inversión, escenarios y comparables de la zona para respaldar tu recomendación con datos." },
              { icon: Plane, title: "Decidir entre Airbnb y alquiler largo", text: "Estima ingresos turísticos con estacionalidad mes a mes y compáralos con el alquiler tradicional antes de amoblar." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center mb-4"><Icon size={18} className="text-white" /></div>
                <p className="font-semibold text-gray-900 mb-2">{title}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 gradient-navy">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Comienza a analizar propiedades hoy</h2>
          <p className="text-lg text-slate-300 mb-8 max-w-xl mx-auto">Acceso gratuito. Sin tarjeta de crédito. Resultados en menos de 2 minutos.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <button className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-500/25 transition-all inline-flex items-center justify-center gap-2">
                Comenzar ahora — es gratis <ArrowRight size={18} />
              </button>
            </Link>
            <button onClick={() => setShowDemo(true)} className="px-8 py-4 text-base font-medium text-white border border-white/20 hover:bg-white/10 rounded-xl transition-all inline-flex items-center justify-center gap-2">
              <Play size={16} className="fill-white" /> Ver demostración
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center">
            <div className="bg-[#2020cc] rounded-lg px-2.5 py-1"><Logo size="sm" variant="dark" /></div>
            <p className="text-slate-400 text-sm">© 2026 EmpowEReal · Plataforma de análisis inmobiliario · Santa Cruz de la Sierra, Bolivia</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
