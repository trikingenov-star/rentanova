import { useState, useCallback } from "react";

export type PlanTier = "free" | "pro" | "agency";

export interface PlanUsage {
  tier: PlanTier;
  analysesThisMonth: number;
  analysesLimit: number;
  monthKey: string;
}

const PLAN_KEY = "rentscz_plan";
const USAGE_KEY = "rentscz_usage";

const LIMITS: Record<PlanTier, number> = { free: 2, pro: Infinity, agency: Infinity };

function getMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}`;
}

function loadUsage(_tier: PlanTier): { count: number; monthKey: string } {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return { count: 0, monthKey: getMonthKey() };
    const parsed = JSON.parse(raw);
    const currentMonth = getMonthKey();
    if (parsed.monthKey !== currentMonth) return { count: 0, monthKey: currentMonth };
    return parsed;
  } catch {
    return { count: 0, monthKey: getMonthKey() };
  }
}

export function usePlan() {
  const [tier, setTierState] = useState<PlanTier>(() => {
    try { return (localStorage.getItem(PLAN_KEY) as PlanTier) || "free"; } catch { return "free"; }
  });

  const [usage, setUsage] = useState(() => loadUsage(tier));

  const analysesLimit = LIMITS[tier];
  const analysesThisMonth = usage.count;
  const canAnalyze = tier !== "free" || analysesThisMonth < analysesLimit;
  const remainingFree = tier === "free" ? Math.max(0, analysesLimit - analysesThisMonth) : null;

  const recordAnalysis = useCallback(() => {
    if (tier === "free") {
      const current = loadUsage(tier);
      const updated = { count: current.count + 1, monthKey: getMonthKey() };
      try { localStorage.setItem(USAGE_KEY, JSON.stringify(updated)); } catch { /* ignore */ }
      setUsage(updated);
    }
  }, [tier]);

  const upgradeTo = useCallback((newTier: PlanTier) => {
    try { localStorage.setItem(PLAN_KEY, newTier); } catch { /* ignore */ }
    setTierState(newTier);
  }, []);

  const resetToFree = useCallback(() => {
    try { localStorage.setItem(PLAN_KEY, "free"); } catch { /* ignore */ }
    setTierState("free");
  }, []);

  return {
    tier, analysesThisMonth, analysesLimit, canAnalyze, remainingFree,
    recordAnalysis, upgradeTo, resetToFree,
    isPro: tier === "pro" || tier === "agency",
    isAgency: tier === "agency",
  };
}
