// Frontend mirror of the API types (kept in sync with server/services/analysisEngine.ts)
export type {
  PropertyInputs, FinancialScenario, ScenarioBreakdown, StrategyResult, InvestmentScores,
  FutureProjectSummary, ValuationProjection, AIInsight, RentRange, ConfidenceData, RentRanges,
  MarketPosition, MarketPositions, SeasonalityMonth,
} from "../../server/services/analysisEngine";
import type { RentalEstimateResult as EngineResult, PropertyInputs } from "../../server/services/analysisEngine";

export interface ZoneProfile {
  id: string;
  name: string;
  displayName: string;
  demandIntensity: number;
  rentalLevel: number;
  shortTermAttractiveness: number;
  investorAppeal: number;
  serviceDensity: number;
  commercialDensity: number;
  corporateDemand: number;
  tourismPotential: number;
  avgPricePerM2: number;
  avgTraditionalRentPerM2: number;
  avgShortTermNightlyRate: number;
  baseOccupancyRate: number;
  description: string;
  nearbyPOIs: string[];
}

export type RentalEstimateResult = Omit<EngineResult, "zoneProfile" | "seasonality" | "purchasePriceEstimated"> & {
  zoneProfile: ZoneProfile;
  seasonality?: EngineResult["seasonality"];
  purchasePriceEstimated?: boolean;
};

export interface Analysis {
  id: string;
  title?: string;
  property: PropertyInputs;
  result: RentalEstimateResult;
  createdAt: string;
  updatedAt: string;
}

export interface ComparableProperty {
  id: string;
  address: string;
  zone: string;
  propertyType: string;
  builtAreaM2: number;
  bedrooms: number;
  bathrooms: number;
  furnished: boolean;
  monthlyRentTradicional: number;
  monthlyRentTemporal: number;
  nightlyRateTuristico: number;
  occupancyRate: number;
  priceForSale?: number;
  amenities: string[];
  lastUpdated: string;
}

export interface DashboardSummary {
  totalAnalyses: number;
  averageRoi: number;
  averageMonthlyRent: number;
  topZone: string;
  bestStrategy: string;
  analysesThisMonth: number;
  averageInvestmentScore: number;
}
