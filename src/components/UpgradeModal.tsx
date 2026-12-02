import { X, Zap, Building2, Check, Star } from "lucide-react";
import { useLocation } from "wouter";

interface UpgradeModalProps {
  onClose: () => void;
  reason?: "limit" | "feature";
}

export function UpgradeModal({ onClose, reason = "limit" }: UpgradeModalProps) {
  const [, navigate] = useLocation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-blue-500" />
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
          <X size={20} />
        </button>

        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <Zap size={20} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {reason === "limit" ? "Límite del plan gratuito alcanzado" : "Función exclusiva Pro"}
              </h2>
              <p className="text-sm text-slate-400">
                {reason === "limit" ? "Has usado tus 2 análisis gratuitos este mes" : "Desbloquea todas las funciones avanzadas"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building2 size={16} className="text-slate-400" />
                <span className="text-sm font-semibold text-slate-300">Free</span>
                <span className="ml-auto text-xs text-slate-500">$0/mes</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5"><Check size={11} className="text-slate-500" /> 2 análisis/mes</li>
                <li className="flex items-center gap-1.5"><Check size={11} className="text-slate-500" /> ROI/Yield 3 estrategias</li>
                <li className="flex items-center gap-1.5 line-through opacity-50"><Check size={11} /> Comparables reales</li>
                <li className="flex items-center gap-1.5 line-through opacity-50"><Check size={11} /> Backtesting</li>
                <li className="flex items-center gap-1.5 line-through opacity-50"><Check size={11} /> Estacionalidad STR</li>
              </ul>
            </div>

            <div className="rounded-xl border border-blue-500/50 bg-blue-600/10 p-4 relative">
              <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">RECOMENDADO</span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Star size={16} className="text-blue-400" />
                <span className="text-sm font-semibold text-white">Pro</span>
                <span className="ml-auto text-xs font-bold text-blue-400">$19/mes</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Análisis ilimitados</li>
                <li className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Comparables top-3 con similitud</li>
                <li className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Backtesting completo</li>
                <li className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Estacionalidad 12 meses</li>
                <li className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Export PDF</li>
              </ul>
            </div>
          </div>

          <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
            <Star size={13} className="mt-0.5 flex-shrink-0 text-amber-400" />
            <span><strong>Oferta Fundadores:</strong> Los primeros 50 usuarios Pro acceden a <strong>$9/mes de por vida</strong>. Plazas limitadas.</span>
          </div>
        </div>

        <div className="p-4 pt-0 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-white/10 text-sm text-slate-400 hover:text-white hover:border-white/20 transition-all">
            Continuar gratis
          </button>
          <button
            onClick={() => { onClose(); navigate("/precios"); }}
            className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-all shadow-lg shadow-blue-900/30"
          >
            Ver planes →
          </button>
        </div>
      </div>
    </div>
  );
}
