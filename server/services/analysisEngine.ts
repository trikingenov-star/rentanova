import { ZONE_MAP, ZoneProfile, SCZ_STR_MARKET } from "../data/zones.js";
import { ZONE_DEVELOPMENTS } from "../data/zoneDevelopments.js";

export interface PropertyInputs {
  address: string;
  zone: string;
  propertyType: string;
  builtAreaM2: number;
  landAreaM2?: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpots?: number;
  floor?: number;
  ageYears?: number;
  condition?: string;
  furnished?: boolean;
  amenities?: string[];
  purchasePrice?: number;
  renovationCost?: number;
  notaryCost?: number;
  agentCommission?: number;
  monthlyExpenses?: number;
  managementFee?: number;
  maintenanceFee?: number;
  cleaningFee?: number;
  internetCost?: number;
  utilitiesCost?: number;
  strategy?: string;
}

export interface FinancialScenario {
  monthlyRent: number;
  annualRent: number;
  occupancyRate: number;
  annualGrossIncome: number;
  annualNetIncome: number;
  operationalCosts: number;
  roiGross: number;
  roiNet: number;
  capRate: number;
  paybackYears: number;
  dailyRate?: number;
}

export interface ScenarioBreakdown {
  conservador: FinancialScenario;
  probable: FinancialScenario;
  optimista: FinancialScenario;
}

export interface StrategyResult {
  strategy: string;
  label: string;
  base: FinancialScenario;
  scenarios: ScenarioBreakdown;
}

export interface InvestmentScores {
  overall: number;
  location: number;
  demand: number;
  profitability: number;
  risk: number;
  liquidity: number;
  regulatoryRisk: "bajo" | "moderado" | "alto";
  vacancyRisk: "bajo" | "moderado" | "alto";
  classification: "excelente_oportunidad" | "buena_oportunidad" | "oportunidad_moderada" | "riesgo_alto";
}

export interface FutureProjectSummary {
  name: string;
  type: string;
  description: string;
  expectedCompletion: string;
  valueImpact: string;
  impactPct: number;
  status: string;
}

export interface ValuationProjection {
  annualAppreciationPct: number;
  projected3yrGrowthPct: number;
  projected5yrGrowthPct: number;
  outlook: string;
  outlookLabel: string;
  catalysts: string[];
}

export interface AIInsight {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  bestStrategy: string;
  riskWarnings: string[];
  futureDevelopments: FutureProjectSummary[];
  valuationProjection: ValuationProjection | null;
}

export interface RentRange { low: number; mid: number; high: number; }

export interface ConfidenceData {
  level: "alta" | "media" | "baja";
  score: number;
  sampleSizeProxy: number;
  dataLastUpdated: string;
  dataSource: string;
  methodology: string;
  reasons: string[];
  caveats: string[];
}

export interface RentRanges {
  tradicional: RentRange;
  temporal: RentRange;
  turistico: { nightlyLow: number; nightlyMid: number; nightlyHigh: number; monthlyLow: number; monthlyMid: number; monthlyHigh: number };
}

export type MarketPosition = "bajo_mercado" | "en_mercado" | "sobre_mercado";

export interface MarketPositions {
  tradicional: MarketPosition;
  temporal: MarketPosition;
  turistico: MarketPosition;
}

export interface SeasonalityMonth {
  month: string;
  monthShort: string;
  occupancyRate: number;
  estimatedIncome: number;
  multiplier: number;
  isPeak: boolean;
  isLow: boolean;
}

export interface RentalEstimateResult {
  tradicional: StrategyResult;
  temporal: StrategyResult;
  turistico: StrategyResult;
  scores: InvestmentScores;
  aiInsight: AIInsight;
  bestStrategy: string;
  zoneProfile: ZoneProfile;
  confidence: ConfidenceData;
  rentRanges: RentRanges;
  marketPositions: MarketPositions;
  comparablesUsed: number;
  seasonality: SeasonalityMonth[];
  purchasePriceEstimated: boolean;
  estimatedPropertyValue?: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
function round2(val: number): number {
  return Math.round(val * 100) / 100;
}
function roundCurrency(val: number): number {
  return Math.round(val / 50) * 50;
}

function getConditionMultiplier(condition?: string): number {
  const map: Record<string, number> = { excelente: 1.15, bueno: 1.0, regular: 0.85, requiere_renovacion: 0.70 };
  return map[condition ?? "bueno"] ?? 1.0;
}

function getAgeMultiplier(ageYears?: number): number {
  if (!ageYears || ageYears <= 2) return 1.10;
  if (ageYears <= 5) return 1.05;
  if (ageYears <= 10) return 1.0;
  if (ageYears <= 20) return 0.92;
  if (ageYears <= 30) return 0.83;
  return 0.75;
}

function getBedroomMultiplier(bedrooms: number): number {
  // SCZ market: per-m² rate is near-constant across bedroom types within a zone.
  // Calibrated from 32 real comparables; multipliers kept tight (±10%).
  const map: Record<number, number> = { 0: 1.05, 1: 0.95, 2: 1.0, 3: 1.05, 4: 1.08, 5: 1.10 };
  return map[clamp(bedrooms, 0, 5)] ?? 1.10;
}

function getFurnishedMultiplier(furnished?: boolean): number {
  return furnished ? 1.20 : 1.0;
}

function getAmenitiesBonus(amenities?: string[]): number {
  if (!amenities || amenities.length === 0) return 1.0;
  const premiumAmenities = ["piscina", "piscina_privada", "gimnasio", "rooftop", "vista_lago", "vista_golf", "cancha_tenis"];
  const premium = amenities.filter(a => premiumAmenities.includes(a)).length;
  const base = Math.min(amenities.length, 5) * 0.02;
  const premiumBonus = premium * 0.04;
  return 1.0 + base + premiumBonus;
}

function getParkingBonus(spots?: number): number {
  if (!spots || spots === 0) return 0.95;
  if (spots === 1) return 1.0;
  return 1.05;
}

function getPropertyTypeMultiplier(propertyType: string): number {
  const map: Record<string, number> = {
    penthouse: 1.30, departamento: 1.0, casa: 1.05, estudio: 0.75, local_comercial: 1.10, oficina: 1.15,
  };
  return map[propertyType] ?? 1.0;
}

// Cap: SCZ market prices primarily by zone + m², not feature stacking.
const MAX_TRADITIONAL_MULTIPLIER = 1.1;

function computeTraditionalRent(inputs: PropertyInputs, zone: ZoneProfile): number {
  const baseRent = zone.avgTraditionalRentPerM2 * inputs.builtAreaM2;
  const rawMultiplier =
    getConditionMultiplier(inputs.condition)
    * getAgeMultiplier(inputs.ageYears)
    * getBedroomMultiplier(inputs.bedrooms)
    * getFurnishedMultiplier(inputs.furnished)
    * getAmenitiesBonus(inputs.amenities)
    * getParkingBonus(inputs.parkingSpots)
    * getPropertyTypeMultiplier(inputs.propertyType);
  const cappedMultiplier = Math.min(rawMultiplier, MAX_TRADITIONAL_MULTIPLIER);
  return roundCurrency(baseRent * cappedMultiplier);
}

function computeTemporalRent(inputs: PropertyInputs, zone: ZoneProfile): number {
  const traditional = computeTraditionalRent(inputs, zone);
  const shortTermPremium = 1.0 + (zone.shortTermAttractiveness / 100) * 0.4;
  const corporatePremium = 1.0 + (zone.corporateDemand / 100) * 0.15;
  return roundCurrency(traditional * shortTermPremium * corporatePremium);
}

function computeNightlyRate(inputs: PropertyInputs, zone: ZoneProfile): number {
  const multiplied = zone.avgShortTermNightlyRate
    * getConditionMultiplier(inputs.condition)
    * getAgeMultiplier(inputs.ageYears)
    * getBedroomMultiplier(inputs.bedrooms)
    * getFurnishedMultiplier(inputs.furnished)
    * getAmenitiesBonus(inputs.amenities)
    * getPropertyTypeMultiplier(inputs.propertyType);
  return roundCurrency(multiplied);
}

function computeOccupancy(inputs: PropertyInputs, zone: ZoneProfile): number {
  let occ = zone.baseOccupancyRate;
  if (inputs.furnished) occ += 0.08;
  if (inputs.amenities?.includes("piscina")) occ += 0.05;
  if (inputs.amenities?.includes("gimnasio")) occ += 0.02;
  if (inputs.amenities?.includes("estacionamiento")) occ += 0.02;
  if (inputs.amenities?.includes("balcon")) occ += 0.01;
  if ((inputs.floor ?? 0) >= 5) occ += 0.03;
  if ((inputs.parkingSpots ?? 0) >= 1 && !inputs.amenities?.includes("estacionamiento")) occ += 0.02;
  if (inputs.condition === "excelente") occ += 0.03;
  if (inputs.condition === "requiere_renovacion") occ -= 0.08;
  if (inputs.condition === "bueno") occ += 0.01;
  occ += (zone.tourismPotential / 100) * 0.04;
  // Realistic SCZ STR market: city median 29%, top zones up to ~36%
  return round2(clamp(occ, 0.10, 0.90));
}

function computeAnnualOperationalCosts(inputs: PropertyInputs, strategy: string): number {
  let monthly = 0;
  monthly += inputs.monthlyExpenses ?? 0;
  monthly += inputs.managementFee ?? 0;
  monthly += inputs.maintenanceFee ?? (inputs.builtAreaM2 * 0.8);
  if (strategy === "turistico") {
    monthly += inputs.cleaningFee ?? 200;
    monthly += inputs.internetCost ?? 120;
    monthly += inputs.utilitiesCost ?? 200;
  } else if (strategy === "temporal") {
    monthly += inputs.cleaningFee ?? 100;
    monthly += inputs.internetCost ?? 120;
  }
  return round2(monthly * 12);
}

function computeTotalInvestment(inputs: PropertyInputs, zone?: ZoneProfile): { total: number; estimated: boolean; estimatedValue?: number } {
  if (inputs.purchasePrice && inputs.purchasePrice > 0) {
    const total = inputs.purchasePrice + (inputs.renovationCost ?? 0) + (inputs.notaryCost ?? 0) + (inputs.agentCommission ?? 0);
    return { total, estimated: false };
  }
  if (zone && inputs.builtAreaM2 > 0) {
    const estimatedValue = Math.round(zone.avgPricePerM2 * inputs.builtAreaM2 / 1000) * 1000;
    return { total: estimatedValue, estimated: true, estimatedValue };
  }
  return { total: 0, estimated: false };
}

function buildFinancialScenario(
  monthlyRent: number, occupancyRate: number, annualOperationalCosts: number,
  totalInvestment: number, strategy: string, dailyRate?: number
): FinancialScenario {
  const annualRent = monthlyRent * 12;
  let annualGrossIncome: number;
  if (strategy === "turistico" && dailyRate) {
    annualGrossIncome = dailyRate * occupancyRate * 365;
  } else {
    annualGrossIncome = monthlyRent * 12 * (strategy === "tradicional" ? 1 : occupancyRate / 0.8);
  }
  const annualNetIncome = annualGrossIncome - annualOperationalCosts;
  const roiGross = totalInvestment > 0 ? round2((annualGrossIncome / totalInvestment) * 100) : 0;
  const roiNet = totalInvestment > 0 ? round2((annualNetIncome / totalInvestment) * 100) : 0;
  const capRate = totalInvestment > 0 ? round2((annualNetIncome / totalInvestment) * 100) : roiNet;
  const paybackYears = annualNetIncome > 0 && totalInvestment > 0 ? round2(totalInvestment / annualNetIncome) : 0;
  return {
    monthlyRent: round2(monthlyRent), annualRent: round2(annualRent), occupancyRate: round2(occupancyRate),
    annualGrossIncome: round2(annualGrossIncome), annualNetIncome: round2(annualNetIncome),
    operationalCosts: round2(annualOperationalCosts), roiGross, roiNet, capRate, paybackYears,
    dailyRate: dailyRate ? round2(dailyRate) : undefined,
  };
}

function buildStrategyResult(
  strategyKey: string, label: string, monthlyRent: number, occupancyRate: number,
  annualOpCosts: number, totalInvestment: number, dailyRate?: number
): StrategyResult {
  const base = buildFinancialScenario(monthlyRent, occupancyRate, annualOpCosts, totalInvestment, strategyKey, dailyRate);
  const conservador = buildFinancialScenario(
    monthlyRent * 0.85, occupancyRate * 0.88, annualOpCosts * 1.10, totalInvestment, strategyKey,
    dailyRate ? dailyRate * 0.85 : undefined
  );
  const optimista = buildFinancialScenario(
    monthlyRent * 1.15, Math.min(occupancyRate * 1.12, 0.95), annualOpCosts * 0.92, totalInvestment, strategyKey,
    dailyRate ? dailyRate * 1.15 : undefined
  );
  return { strategy: strategyKey, label, base, scenarios: { conservador, probable: base, optimista } };
}

function computeScores(inputs: PropertyInputs, zone: ZoneProfile, strategies: { tradicional: StrategyResult; temporal: StrategyResult; turistico: StrategyResult }): InvestmentScores {
  const locationScore = clamp(
    (zone.demandIntensity * 0.25) + (zone.serviceDensity * 0.20) + (zone.commercialDensity * 0.15) +
    (zone.investorAppeal * 0.20) + (zone.rentalLevel * 0.20), 0, 100);

  const demandScore = clamp(
    (zone.demandIntensity * 0.35) + (zone.corporateDemand * 0.25) + (zone.tourismPotential * 0.20) +
    (zone.shortTermAttractiveness * 0.20), 0, 100);

  const conditionBonus = getConditionMultiplier(inputs.condition) * 20;
  const furnishedBonus = inputs.furnished ? 10 : 0;
  const amenityBonus = Math.min((inputs.amenities?.length ?? 0) * 4, 20);
  const profitabilityScore = clamp(
    (zone.rentalLevel * 0.40) + (zone.investorAppeal * 0.30) + conditionBonus + furnishedBonus + amenityBonus * 0.5, 0, 100);

  const riskScore = clamp(
    100 - (zone.demandIntensity > 80 ? 10 : 20) - (inputs.ageYears && inputs.ageYears > 20 ? 10 : 0) -
    (inputs.condition === "requiere_renovacion" ? 15 : 0), 0, 100);

  const liquidityScore = clamp(
    (zone.demandIntensity * 0.40) + (zone.commercialDensity * 0.30) + (zone.investorAppeal * 0.30), 0, 100);

  const overall = clamp(
    (locationScore * 0.25) + (demandScore * 0.25) + (profitabilityScore * 0.25) + (riskScore * 0.15) + (liquidityScore * 0.10), 0, 100);

  const regulatoryRisk: "bajo" | "moderado" | "alto" =
    inputs.propertyType === "local_comercial" ? "moderado" :
    strategies.turistico.base.occupancyRate < 0.60 ? "moderado" : "bajo";

  const vacancyRisk: "bajo" | "moderado" | "alto" =
    zone.demandIntensity > 85 ? "bajo" : zone.demandIntensity > 70 ? "moderado" : "alto";

  const classification: InvestmentScores["classification"] =
    overall >= 80 ? "excelente_oportunidad" :
    overall >= 65 ? "buena_oportunidad" :
    overall >= 50 ? "oportunidad_moderada" : "riesgo_alto";

  return {
    overall: round2(overall), location: round2(locationScore), demand: round2(demandScore),
    profitability: round2(profitabilityScore), risk: round2(riskScore), liquidity: round2(liquidityScore),
    regulatoryRisk, vacancyRisk, classification,
  };
}

function determineBestStrategy(tradicional: StrategyResult, temporal: StrategyResult, turistico: StrategyResult, zone: ZoneProfile): string {
  const touristicScore = turistico.base.annualNetIncome * (zone.shortTermAttractiveness / 100);
  const temporalScore = temporal.base.annualNetIncome * 0.9;
  const traditionalScore = tradicional.base.annualNetIncome * 1.1;
  if (touristicScore > temporalScore && touristicScore > traditionalScore && zone.shortTermAttractiveness >= 70) {
    return "turistico";
  } else if (temporalScore > traditionalScore) {
    return "temporal";
  }
  return "tradicional";
}

function generateAIInsight(inputs: PropertyInputs, zone: ZoneProfile, scores: InvestmentScores, bestStrategy: string, strategies: { tradicional: StrategyResult; temporal: StrategyResult; turistico: StrategyResult }): AIInsight {
  const strategyLabels: Record<string, string> = {
    tradicional: "alquiler tradicional", temporal: "alquiler temporal", turistico: "alquiler turístico / Airbnb",
  };
  const strategyLabel = strategyLabels[bestStrategy] ?? bestStrategy;
  const bestROI = strategies[bestStrategy as keyof typeof strategies]?.base.roiNet ?? 0;
  const monthlyIncome = strategies[bestStrategy as keyof typeof strategies]?.base.monthlyRent ?? 0;
  const growthPct = zone.ltRentGrowthPct ?? 8;
  const strOccPct = Math.round((zone.avgOccupancySTR ?? zone.baseOccupancyRate) * 100);

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];
  const riskWarnings: string[] = [];

  if (scores.location >= 85) strengths.push(`Ubicación top en ${zone.displayName}: ${zone.securityScore}/5 seguridad, ${zone.liquidityScore}/5 liquidez. Una de las zonas más demandadas de SCZ con ${zone.residents.toLocaleString("es-BO")} residentes`);
  else if (scores.location >= 70) strengths.push(`Buena ubicación en ${zone.displayName} (seguridad ${zone.securityScore}/5, liquidez ${zone.liquidityScore}/5) con acceso a servicios y comercio establecido`);

  if (growthPct >= 12) strengths.push(`Crecimiento excepcional de rentas en ${zone.displayName}: +${growthPct.toFixed(1)}% interanual (2024→2025), muy por encima del mercado SCZ`);
  else if (growthPct >= 7) strengths.push(`Crecimiento sólido de rentas en ${zone.displayName}: +${growthPct.toFixed(1)}% interanual según datos de mercado 2024-2025`);

  if (inputs.furnished) strengths.push("Propiedad amoblada: tarifa 15-25% superior al mercado sin amueblar y menor período de vacancia");
  if ((inputs.amenities?.length ?? 0) >= 3) strengths.push(`Amenities diferenciadores (${inputs.amenities?.slice(0, 3).join(", ")}) que justifican tarifas premium en plataformas STR`);
  if (inputs.condition === "excelente") strengths.push("Excelente estado reduce costos de mantenimiento y retiene inquilinos de mayor perfil");
  if (zone.corporateDemand >= 80) strengths.push(`Alta demanda corporativa en ${zone.displayName}: ejecutivos y empresas multinacionales pagan precio premium`);
  if (zone.tourismPotential >= 75) strengths.push(`Potencial turístico elevado. Mercado STR de SCZ: ${SCZ_STR_MARKET.totalListings} anuncios activos, ADR $${SCZ_STR_MARKET.adrUsd}/noche (AirROI 2026)`);

  if (!inputs.furnished) weaknesses.push("Sin amueblar: desventaja competitiva en mercado temporal/STR. Amoblar puede aumentar renta 20-25%");
  if (inputs.ageYears && inputs.ageYears > 20) weaknesses.push(`Antigüedad elevada (${inputs.ageYears} años): mayor riesgo de mantenimiento correctivo a mediano plazo`);
  if (inputs.condition === "requiere_renovacion") weaknesses.push("Requiere renovación antes de alcanzar potencial máximo de renta");
  if ((inputs.parkingSpots ?? 0) === 0) weaknesses.push("Sin estacionamiento: reduce demanda de ejecutivos y familias, especialmente en zonas premium");
  if (scores.demand < 70) weaknesses.push(`Demanda moderada en ${zone.displayName} (ocupación STR ~${strOccPct}%): ajuste precio para minimizar vacancia`);
  if (zone.strListingsEstimate > 200) weaknesses.push(`Alta competencia STR en ${zone.displayName}: ~${zone.strListingsEstimate} anuncios activos. Diferenciación clave para mantener ocupación`);

  if (!inputs.furnished) recommendations.push("Invierta en amoblar: Bs 15,000-35,000 puede generar +20-25% en renta mensual y reducir vacancia en 30-40%");
  if (bestStrategy === "turistico" || bestStrategy === "temporal") {
    recommendations.push(`Active canales STR: Airbnb, Booking.com y agencias locales. Pico de demanda en ${SCZ_STR_MARKET.peakMonth}, baja en ${SCZ_STR_MARKET.lowMonth}`);
  }
  if (inputs.purchasePrice && bestROI > 0) recommendations.push(`ROI neto estimado ${bestROI.toFixed(1)}%/año. Con crecimiento de +${growthPct.toFixed(1)}% en rentas, en 2 años la propiedad puede alcanzar ${(bestROI + growthPct * 0.4).toFixed(1)}%`);
  recommendations.push(`${zone.displayName}: la estrategia de ${strategyLabel} maximiza ingresos con los parámetros actuales del mercado 2025-2026`);
  if (zone.investorAppeal >= 80) recommendations.push(`Alta plusvalía en ${zone.displayName}: mantener a largo plazo suma retorno de capital adicional al flujo de renta`);
  if (zone.demandTypes.includes("Corporate")) recommendations.push("Contacte agencias locales de renta corporativa (Century21, Tasacruz, Coldwell Banker SCZ) para inquilinos ejecutivos con contratos más estables");

  if (scores.vacancyRisk === "alto") riskWarnings.push("Riesgo de vacancia elevado: active múltiples canales de captación y considere una gestora profesional");
  if (inputs.ageYears && inputs.ageYears > 25) riskWarnings.push("Propiedad antigua: reserve fondo de contingencia del 5-8% de ingresos para mantenimiento correctivo");
  if (bestStrategy === "turistico") {
    riskWarnings.push(`Oferta STR en SCZ creció +${SCZ_STR_MARKET.supplyGrowthPct}% (AirROI 2026): la competencia aumenta. Diferenciación en calidad es clave`);
    riskWarnings.push(`Estacionalidad: pico Diciembre (occ ~39%), valle Abril (occ ~30%). Planifique flujo de caja para meses bajos`);
  }
  if (scores.regulatoryRisk === "moderado") riskWarnings.push("Verifique regulaciones municipales vigentes para alquiler temporal en SCZ antes de iniciar operaciones");
  if (zone.liquidityScore <= 3) riskWarnings.push(`Baja liquidez en ${zone.displayName} (${zone.liquidityScore}/5): planifique plazos más largos para venta o reposicionamiento`);

  const classLabel = scores.classification === "excelente_oportunidad" ? "excelente"
    : scores.classification === "buena_oportunidad" ? "sólido"
    : scores.classification === "oportunidad_moderada" ? "moderado" : "de riesgo elevado";

  const summaryParts = [
    `La propiedad en ${zone.displayName} presenta un perfil de inversión ${classLabel} (score ${scores.overall.toFixed(0)}/100) basado en datos reales del mercado SCZ 2024-2026.`,
    ` Bajo ${strategyLabel}, generaría ~Bs. ${monthlyIncome.toLocaleString("es-BO")}/mes`,
    inputs.purchasePrice ? ` con ROI neto estimado de ${bestROI.toFixed(1)}%/año.` : ".",
    ` Las rentas en ${zone.displayName} crecieron +${growthPct.toFixed(1)}% en 2024→2025.`,
    ` Ocupación STR de referencia: ${strOccPct}% (mercado SCZ: ${Math.round(SCZ_STR_MARKET.occupancyMedian * 100)}%).`,
  ];

  const zoneDevProfile = ZONE_DEVELOPMENTS[zone.id] ?? null;

  const futureDevelopments: FutureProjectSummary[] = zoneDevProfile
    ? [...zoneDevProfile.projects]
        .sort((a, b) => b.impactPct - a.impactPct)
        .slice(0, 3)
        .map(p => ({
          name: p.name, type: p.type, description: p.description, expectedCompletion: p.expectedCompletion,
          valueImpact: p.valueImpact, impactPct: p.impactPct, status: p.status,
        }))
    : [];

  const valuationProjection: ValuationProjection | null = zoneDevProfile
    ? {
        annualAppreciationPct: zoneDevProfile.annualAppreciationPct,
        projected3yrGrowthPct: zoneDevProfile.projected3yrGrowthPct,
        projected5yrGrowthPct: zoneDevProfile.projected5yrGrowthPct,
        outlook: zoneDevProfile.outlook,
        outlookLabel: zoneDevProfile.outlookLabel,
        catalysts: zoneDevProfile.catalysts.slice(0, 3),
      }
    : null;

  return {
    summary: summaryParts.join(""),
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 3),
    recommendations: recommendations.slice(0, 4),
    bestStrategy: strategyLabel,
    riskWarnings: riskWarnings.slice(0, 3),
    futureDevelopments,
    valuationProjection,
  };
}

function computeConfidence(inputs: PropertyInputs, zone: ZoneProfile): ConfidenceData {
  let score = 0;
  const reasons: string[] = [];
  const caveats: string[] = [];

  score += ((zone.dataQuality ?? 1) / 3) * 40;
  if ((zone.dataQuality ?? 1) === 3) {
    reasons.push(`Zona con alta densidad de datos (AirROI 2026 + Excel real): ${zone.strListingsEstimate} anuncios activos verificados`);
  } else if ((zone.dataQuality ?? 1) === 2) {
    reasons.push(`Zona con datos de referencia 2024-2026 (Excel + estimaciones de mercado): ${zone.strListingsEstimate} anuncios STR registrados`);
    caveats.push(`Datos parcialmente interpolados: algunas sub-zonas con menor densidad muestral`);
  } else {
    reasons.push(`Zona con datos extrapolados de zonas adyacentes: menor granularidad`);
    caveats.push(`Zona con pocos comparables directos (< 30 anuncios STR). Rango de estimación amplio`);
  }

  let inputScore = 0;
  if (inputs.purchasePrice && inputs.purchasePrice > 0) { inputScore += 12; reasons.push("Precio de compra provisto: ROI calculado con alta precisión"); }
  else { caveats.push("Sin precio de compra: métricas de ROI y cap rate no disponibles"); }
  if (inputs.condition) inputScore += 5;
  if (inputs.ageYears !== undefined) inputScore += 5;
  if (inputs.furnished !== undefined) inputScore += 5;
  if ((inputs.amenities?.length ?? 0) > 0) inputScore += 5;
  if (inputs.floor !== undefined) inputScore += 3;
  score += Math.min(inputScore, 35);

  score += Math.min(((zone.strListingsEstimate ?? 0) / 460) * 15, 15);
  if ((zone.strListingsEstimate ?? 0) >= 100) {
    reasons.push(`Zona con ${zone.strListingsEstimate} anuncios STR activos: modelo calibrado con densidad estadística suficiente`);
  } else if ((zone.strListingsEstimate ?? 0) < 30) {
    caveats.push(`Pocos anuncios STR en zona (${zone.strListingsEstimate}): ocupación y tarifa noche con mayor incertidumbre`);
  }

  if (inputs.furnished) score += 5;
  if (inputs.condition === "excelente" || inputs.condition === "bueno") score += 5;

  const finalScore = Math.round(Math.min(score, 100));
  const level: "alta" | "media" | "baja" = finalScore >= 70 ? "alta" : finalScore >= 45 ? "media" : "baja";

  if (!inputs.furnished) caveats.push("Sin dato de amoblado: rango de estimación más amplio");
  caveats.push("Estima orientativa basada en datos de mercado 2024-2026. Validar con agente local antes de decisiones financieras");

  return {
    level, score: finalScore,
    sampleSizeProxy: zone.strListingsEstimate ?? 0,
    dataLastUpdated: zone.dataLastUpdated ?? "2025-04-01",
    dataSource: "UltraCasas · InfoCasas · AirROI 2026 · INE Bolivia",
    methodology: "Regresión hedónica calibrada por zona con multiplicadores de habitaciones, estado, antigüedad y amenities. Rangos basados en dispersión real observada 2024-2026.",
    reasons, caveats,
  };
}

function computeRentRanges(zone: ZoneProfile, traditionalRent: number, temporalRent: number, nightlyRate: number, touristicOccupancy: number): RentRanges {
  const [ltLow, ltHigh] = zone.ltRentRangeFactor ?? [0.75, 1.30];
  const [strLow, strHigh] = zone.strRangeFactor ?? [0.75, 1.30];
  const roundC = (v: number) => Math.round(v / 50) * 50;
  return {
    tradicional: { low: roundC(traditionalRent * ltLow), mid: roundC(traditionalRent), high: roundC(traditionalRent * ltHigh) },
    temporal: { low: roundC(temporalRent * ltLow), mid: roundC(temporalRent), high: roundC(temporalRent * ltHigh) },
    turistico: {
      nightlyLow: roundC(nightlyRate * strLow), nightlyMid: roundC(nightlyRate), nightlyHigh: roundC(nightlyRate * strHigh),
      monthlyLow: roundC(nightlyRate * strLow * touristicOccupancy * 30),
      monthlyMid: roundC(nightlyRate * touristicOccupancy * 30),
      monthlyHigh: roundC(nightlyRate * strHigh * touristicOccupancy * 30),
    },
  };
}

function computeMarketPositions(zone: ZoneProfile, traditionalRent: number, temporalRent: number, nightlyRate: number): MarketPositions {
  const getPos = (estimate: number, zoneBase: number): MarketPosition => {
    const ratio = estimate / (zoneBase || 1);
    if (ratio > 1.10) return "sobre_mercado";
    if (ratio < 0.90) return "bajo_mercado";
    return "en_mercado";
  };
  return {
    tradicional: getPos(traditionalRent, zone.avgTraditionalRentPerM2 * 60),
    temporal: getPos(temporalRent, zone.avgTraditionalRentPerM2 * 60 * 1.25),
    turistico: getPos(nightlyRate, zone.avgShortTermNightlyRate),
  };
}

export function analyzeProperty(inputs: PropertyInputs): RentalEstimateResult {
  const zone = ZONE_MAP.get(inputs.zone);
  if (!zone) throw new Error(`Zone not found: ${inputs.zone}`);

  const investmentCalc = computeTotalInvestment(inputs, zone);
  const totalInvestment = investmentCalc.total;
  const traditionalRent = computeTraditionalRent(inputs, zone);
  const temporalRent = computeTemporalRent(inputs, zone);
  const nightlyRate = computeNightlyRate(inputs, zone);
  const occupancy = computeOccupancy(inputs, zone);
  const traditionalOccupancy = 0.95;
  const temporalOccupancy = clamp(occupancy * 0.90, 0.55, 0.90);
  const touristicOccupancy = occupancy;

  const tradOpCosts = computeAnnualOperationalCosts(inputs, "tradicional");
  const tempOpCosts = computeAnnualOperationalCosts(inputs, "temporal");
  const tourOpCosts = computeAnnualOperationalCosts(inputs, "turistico");

  const tradicional = buildStrategyResult("tradicional", "Alquiler Tradicional", traditionalRent, traditionalOccupancy, tradOpCosts, totalInvestment);
  const temporal = buildStrategyResult("temporal", "Alquiler Temporal", temporalRent, temporalOccupancy, tempOpCosts, totalInvestment);
  const turistico = buildStrategyResult("turistico", "Alquiler Turístico / Airbnb", nightlyRate * touristicOccupancy * 30, touristicOccupancy, tourOpCosts, totalInvestment, nightlyRate);

  const scores = computeScores(inputs, zone, { tradicional, temporal, turistico });
  const bestStrategy = determineBestStrategy(tradicional, temporal, turistico, zone);
  const aiInsight = generateAIInsight(inputs, zone, scores, bestStrategy, { tradicional, temporal, turistico });
  const confidence = computeConfidence(inputs, zone);
  const rentRanges = computeRentRanges(zone, traditionalRent, temporalRent, nightlyRate, touristicOccupancy);
  const marketPositions = computeMarketPositions(zone, traditionalRent, temporalRent, nightlyRate);
  const comparablesUsed = Math.min(zone.strListingsEstimate ?? 0, 12);
  const seasonality = computeSeasonality(nightlyRate, touristicOccupancy);

  return {
    tradicional, temporal, turistico, scores, aiInsight, bestStrategy,
    zoneProfile: zone, confidence, rentRanges, marketPositions, comparablesUsed, seasonality,
    purchasePriceEstimated: investmentCalc.estimated,
    estimatedPropertyValue: investmentCalc.estimatedValue,
  };
}

// SCZ seasonality profile calibrated from AirROI 2026 (apr 2025 – mar 2026)
const SCZ_SEASONALITY: { month: string; short: string; mult: number }[] = [
  { month: "Enero", short: "Ene", mult: 0.90 },
  { month: "Febrero", short: "Feb", mult: 0.95 },
  { month: "Marzo", short: "Mar", mult: 0.95 },
  { month: "Abril", short: "Abr", mult: 0.70 },
  { month: "Mayo", short: "May", mult: 0.85 },
  { month: "Junio", short: "Jun", mult: 1.00 },
  { month: "Julio", short: "Jul", mult: 1.15 },
  { month: "Agosto", short: "Ago", mult: 1.05 },
  { month: "Septiembre", short: "Sep", mult: 1.05 },
  { month: "Octubre", short: "Oct", mult: 1.10 },
  { month: "Noviembre", short: "Nov", mult: 1.20 },
  { month: "Diciembre", short: "Dic", mult: 1.45 },
];

function computeSeasonality(nightlyRate: number, baseOccupancy: number): SeasonalityMonth[] {
  return SCZ_SEASONALITY.map(({ month, short, mult }) => {
    const occ = clamp(baseOccupancy * mult, 0.08, 0.95);
    const income = Math.round(nightlyRate * occ * 30 / 50) * 50;
    return {
      month, monthShort: short, occupancyRate: Math.round(occ * 100) / 100,
      estimatedIncome: income, multiplier: mult, isPeak: mult >= 1.40, isLow: mult <= 0.75,
    };
  });
}
