import { COMPARABLES, ComparableProperty } from "../data/comparables.js";

export interface ScoredComparable extends ComparableProperty {
  similarityScore: number;
  similarityPct: number;
  similarityBreakdown: { zone: number; propertyType: number; bedrooms: number; size: number; furnished: number; condition: number };
  similarityLabel: string;
  similarityReasons: string[];
}

interface TargetProperty {
  zone: string;
  propertyType: string;
  bedrooms: number;
  builtAreaM2: number;
  furnished?: boolean;
  condition?: string;
}

export function scoreComparable(comp: ComparableProperty, target: TargetProperty): ScoredComparable {
  let total = 0;
  const breakdown = { zone: 0, propertyType: 0, bedrooms: 0, size: 0, furnished: 0, condition: 0 };

  // Zone (40 pts)
  breakdown.zone = comp.zone === target.zone ? 40 : 0;
  total += breakdown.zone;

  // Property type (20 pts)
  if (comp.propertyType === target.propertyType) {
    breakdown.propertyType = 20;
  } else if (
    (comp.propertyType === "departamento" && target.propertyType === "estudio") ||
    (comp.propertyType === "estudio" && target.propertyType === "departamento") ||
    (comp.propertyType === "penthouse" && target.propertyType === "departamento") ||
    (comp.propertyType === "departamento" && target.propertyType === "penthouse")
  ) {
    breakdown.propertyType = 10;
  }
  total += breakdown.propertyType;

  // Bedrooms (15 pts)
  const bedroomDiff = Math.abs(comp.bedrooms - target.bedrooms);
  if (bedroomDiff === 0) breakdown.bedrooms = 15;
  else if (bedroomDiff === 1) breakdown.bedrooms = 8;
  else if (bedroomDiff === 2) breakdown.bedrooms = 3;
  total += breakdown.bedrooms;

  // Size (15 pts)
  const sizeDiff = Math.abs(comp.builtAreaM2 - target.builtAreaM2) / Math.max(target.builtAreaM2, 1);
  if (sizeDiff <= 0.10) breakdown.size = 15;
  else if (sizeDiff <= 0.20) breakdown.size = 10;
  else if (sizeDiff <= 0.35) breakdown.size = 5;
  else if (sizeDiff <= 0.50) breakdown.size = 2;
  total += breakdown.size;

  // Furnished (7 pts)
  if (target.furnished !== undefined) breakdown.furnished = comp.furnished === target.furnished ? 7 : 2;
  else breakdown.furnished = 4;
  total += breakdown.furnished;

  // Condition (3 pts)
  if (target.condition && comp.condition) breakdown.condition = comp.condition === target.condition ? 3 : 1;
  else breakdown.condition = 1;
  total += breakdown.condition;

  const similarityPct = Math.round(Math.min(total, 100));
  const similarityLabel =
    similarityPct >= 85 ? "Muy similar" :
    similarityPct >= 65 ? "Similar" :
    similarityPct >= 45 ? "Moderadamente similar" : "Poco similar";

  const similarityReasons: string[] = [];
  if (breakdown.zone === 40) similarityReasons.push("Misma zona");
  if (breakdown.propertyType === 20) similarityReasons.push("Mismo tipo");
  if (breakdown.bedrooms === 15) similarityReasons.push("Mismos dormitorios");
  else if (breakdown.bedrooms === 8) similarityReasons.push("Dormitorios similares");
  if (breakdown.size >= 10) similarityReasons.push(`Tamaño parecido (${comp.builtAreaM2}m²)`);
  if (breakdown.furnished === 7) similarityReasons.push(comp.furnished ? "Amoblado" : "Sin amueblar");

  return { ...comp, similarityScore: total, similarityPct, similarityBreakdown: breakdown, similarityLabel, similarityReasons };
}

export function findSimilarComparables(
  target: TargetProperty,
  options: { minSimilarity?: number; limit?: number; requireSameZone?: boolean } = {}
): ScoredComparable[] {
  const { minSimilarity = 0, limit = 10, requireSameZone = false } = options;
  return COMPARABLES
    .map(c => scoreComparable(c, target))
    .filter(c => (requireSameZone && c.zone !== target.zone) ? false : c.similarityPct >= minSimilarity)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, limit);
}

export function computeComparableStats(comparables: ScoredComparable[]) {
  if (comparables.length === 0) {
    return {
      avgRentTradicional: 0, avgRentTemporal: 0, avgNightlyRate: 0, avgOccupancy: 0, count: 0,
      weightedRentTradicional: 0, weightedRentTemporal: 0, weightedNightlyRate: 0,
    };
  }
  const totalWeight = comparables.reduce((s, c) => s + c.similarityPct, 0);
  const weightedSum = (field: keyof ComparableProperty) =>
    comparables.reduce((s, c) => s + (c[field] as number) * c.similarityPct, 0) / (totalWeight || 1);
  const avg = (field: keyof ComparableProperty) =>
    comparables.reduce((s, c) => s + (c[field] as number), 0) / comparables.length;
  return {
    avgRentTradicional: Math.round(avg("monthlyRentTradicional")),
    avgRentTemporal: Math.round(avg("monthlyRentTemporal")),
    avgNightlyRate: Math.round(avg("nightlyRateTuristico")),
    avgOccupancy: avg("occupancyRate"),
    count: comparables.length,
    weightedRentTradicional: Math.round(weightedSum("monthlyRentTradicional")),
    weightedRentTemporal: Math.round(weightedSum("monthlyRentTemporal")),
    weightedNightlyRate: Math.round(weightedSum("nightlyRateTuristico")),
  };
}
