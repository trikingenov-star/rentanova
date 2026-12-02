import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBOB(amount: number, decimals = 0): string {
  return `Bs. ${amount.toLocaleString("es-BO", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("es-BO");
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 65) return "text-blue-600";
  if (score >= 50) return "text-amber-600";
  return "text-red-500";
}

export function getScoreBg(score: number): string {
  if (score >= 80) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (score >= 65) return "bg-blue-50 text-blue-700 border-blue-200";
  if (score >= 50) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

export function getRiskColor(risk: "bajo" | "moderado" | "alto"): string {
  if (risk === "bajo") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (risk === "moderado") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

export function getClassificationLabel(cls: string): string {
  const labels: Record<string, string> = {
    excelente_oportunidad: "Excelente Oportunidad",
    buena_oportunidad: "Buena Oportunidad",
    oportunidad_moderada: "Oportunidad Moderada",
    riesgo_alto: "Riesgo Alto",
  };
  return labels[cls] ?? cls;
}

export function getClassificationColor(cls: string): string {
  if (cls === "excelente_oportunidad") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (cls === "buena_oportunidad") return "bg-blue-100 text-blue-800 border-blue-300";
  if (cls === "oportunidad_moderada") return "bg-amber-100 text-amber-800 border-amber-300";
  return "bg-red-100 text-red-800 border-red-300";
}

export function getStrategyLabel(strategy: string): string {
  const labels: Record<string, string> = {
    tradicional: "Alquiler Tradicional",
    temporal: "Alquiler Temporal",
    turistico: "Alquiler Turístico / Airbnb",
    comparar: "Comparar Todas",
  };
  return labels[strategy] ?? strategy;
}

export function getPropertyTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    departamento: "Departamento", casa: "Casa", estudio: "Estudio", penthouse: "Penthouse",
    local_comercial: "Local Comercial", oficina: "Oficina",
  };
  return labels[type] ?? type;
}

export function getConditionLabel(condition: string): string {
  const labels: Record<string, string> = {
    excelente: "Excelente", bueno: "Bueno", regular: "Regular", requiere_renovacion: "Requiere Renovación",
  };
  return labels[condition] ?? condition;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-BO", { year: "numeric", month: "short", day: "numeric" });
}
