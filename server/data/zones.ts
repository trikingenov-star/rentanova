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
  // Real market data from Excel (2024-2025 → 2025-2026)
  residents: number;
  visitorsPerYear: number;
  securityScore: number;
  liquidityScore: number;
  ltRentGrowthPct: number;
  strNightRateGrowthPct: number;
  avgOccupancySTR: number;
  strListingsEstimate: number;
  demandTypes: string[];
  // Confidence & Range metadata
  dataQuality: 1 | 2 | 3;        // 3=high (AirROI+Excel real data), 2=medium, 1=extrapolated
  ltRentRangeFactor: [number, number];
  strRangeFactor: [number, number];
  dataLastUpdated: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// SOURCE: SantaCruz_Immobiliare_2024-2025 + 2025-2026 Excel files
// Exchange rate: 1 USD ≈ 6.91 BOB (2024-2025), 6.90 BOB (2025-2026)
// STR market (AirROI 2026): 1,594 listings, ADR $34/night, occ 29%, rev $2,151/yr
// avgTraditionalRentPerM2 calibrated for 60m² 1-bed unfurnished apartment
// avgShortTermNightlyRate calibrated for 1-bed furnished, good condition, ~5yrs old
// baseOccupancyRate = base STR occupancy before property-level adjustments
// avgTraditionalRentPerM2 RECALIBRATED 2026-04 via backtesting bias factors
// ─────────────────────────────────────────────────────────────────────────────
export const ZONES: ZoneProfile[] = [
  {
    id: "equipetrol", name: "Equipetrol", displayName: "Equipetrol",
    demandIntensity: 95, rentalLevel: 95, shortTermAttractiveness: 92, investorAppeal: 95,
    serviceDensity: 95, commercialDensity: 95, corporateDemand: 95, tourismPotential: 85,
    avgPricePerM2: 14500, avgTraditionalRentPerM2: 48, avgShortTermNightlyRate: 268, baseOccupancyRate: 0.22,
    description: "Zona más premium de Santa Cruz. Máxima demanda corporativa, ejecutivos y turistas. Bilocales amoblados $725/m (2025-2026), studios desde $478/m. STR muy activo con +400 anuncios activos. Crecimiento interanual ~20% en rentas.",
    nearbyPOIs: ["Ventura Mall", "Manzana 40", "Hotel Los Tajibos", "Business District", "Clínicas privadas", "Aeropuerto VVI (15 km)", "Cinemark", "Plaza Banderas", "Restaurantes gourmet"],
    residents: 25000, visitorsPerYear: 80000, securityScore: 5, liquidityScore: 5,
    ltRentGrowthPct: 17.8, strNightRateGrowthPct: -2.9, avgOccupancySTR: 0.32, strListingsEstimate: 460,
    demandTypes: ["Corporate", "Turística"], dataQuality: 3,
    ltRentRangeFactor: [0.72, 1.40], strRangeFactor: [0.65, 1.85], dataLastUpdated: "2025-04-01"
  },
  {
    id: "urubo", name: "Urubó", displayName: "Urubó",
    demandIntensity: 78, rentalLevel: 88, shortTermAttractiveness: 78, investorAppeal: 85,
    serviceDensity: 65, commercialDensity: 60, corporateDemand: 60, tourismPotential: 90,
    avgPricePerM2: 18000, avgTraditionalRentPerM2: 44, avgShortTermNightlyRate: 320, baseOccupancyRate: 0.17,
    description: "Zona exclusiva de villas y condominios de lujo al oeste de la ciudad. Casas 4 cam desde $1,300/m, villas premium $3,600/m (2025-2026). Ideal para STR vacacional y turismo residencial de alto nivel. Seguridad y privacidad máximas.",
    nearbyPOIs: ["Club Urubó", "Lago Urubó", "Casa del Camba", "Mall Urubó", "Condominios Colinas", "Jardines del Urubó", "Naturaleza y piscinas privadas", "Aeropuerto VVI (25 km)"],
    residents: 15000, visitorsPerYear: 25000, securityScore: 5, liquidityScore: 4,
    ltRentGrowthPct: 28.7, strNightRateGrowthPct: 14.3, avgOccupancySTR: 0.20, strListingsEstimate: 55,
    demandTypes: ["Familiar alta fascia", "Corporate", "Turística"], dataQuality: 2,
    ltRentRangeFactor: [0.62, 2.20], strRangeFactor: [0.68, 2.10], dataLastUpdated: "2025-04-01"
  },
  {
    id: "sirari", name: "Sirari", displayName: "Sirari",
    demandIntensity: 88, rentalLevel: 85, shortTermAttractiveness: 86, investorAppeal: 87,
    serviceDensity: 85, commercialDensity: 82, corporateDemand: 82, tourismPotential: 75,
    avgPricePerM2: 11000, avgTraditionalRentPerM2: 45, avgShortTermNightlyRate: 192, baseOccupancyRate: 0.20,
    description: "Zona premium adyacente a Equipetrol. Bilocales amoblados $550/m, studios $435/m (2025-2026). Excelente mix residencial/corporativo, fuerte demanda ejecutiva. Cond. Macororo, Puerto Madero, Sky Luxia. Crecimiento del 9% en renta anual.",
    nearbyPOIs: ["Equipetrol (2 km)", "Hotel Los Tajibos (1 km)", "Clínicas (2 km)", "Universidad UPSA (3 km)", "Ventura Mall (3 km)", "Aeropuerto VVI (12 km)", "Calle Los Jazmines", "Av. Piraí"],
    residents: 30000, visitorsPerYear: 30000, securityScore: 4, liquidityScore: 4,
    ltRentGrowthPct: 8.7, strNightRateGrowthPct: 7.1, avgOccupancySTR: 0.26, strListingsEstimate: 135,
    demandTypes: ["Corporate", "Familiar"], dataQuality: 2,
    ltRentRangeFactor: [0.78, 1.30], strRangeFactor: [0.80, 1.22], dataLastUpdated: "2025-04-01"
  },
  {
    id: "centro", name: "Centro", displayName: "Centro Histórico",
    demandIntensity: 80, rentalLevel: 70, shortTermAttractiveness: 72, investorAppeal: 68,
    serviceDensity: 98, commercialDensity: 98, corporateDemand: 78, tourismPotential: 82,
    avgPricePerM2: 7200, avgTraditionalRentPerM2: 29, avgShortTermNightlyRate: 160, baseOccupancyRate: 0.17,
    description: "Corazón histórico y administrativo de Santa Cruz. Alta densidad de bancos, oficinas gubernamentales y comercio. Apartamentos históricos 1-cam $391/m, oficinas Centro-Nord $464/m (2025-2026). Arquitectura colonial, turismo cultural. Menor liquididad residencial.",
    nearbyPOIs: ["Plaza 24 de Septiembre", "Catedral Metropolitana", "Torres CAINCO", "Av. Irala", "Mercado Los Pozos", "Banco Central", "Gobernación", "Alcaldía", "Aeropuerto VVI (12 km)"],
    residents: 50000, visitorsPerYear: 100000, securityScore: 3, liquidityScore: 3,
    ltRentGrowthPct: 8.0, strNightRateGrowthPct: 4.5, avgOccupancySTR: 0.22, strListingsEstimate: 105,
    demandTypes: ["Turística", "Corporate"], dataQuality: 2,
    ltRentRangeFactor: [0.80, 1.28], strRangeFactor: [0.82, 1.30], dataLastUpdated: "2025-04-01"
  },
  {
    id: "norte", name: "Norte", displayName: "Norte",
    demandIntensity: 76, rentalLevel: 72, shortTermAttractiveness: 65, investorAppeal: 74,
    serviceDensity: 78, commercialDensity: 74, corporateDemand: 68, tourismPotential: 55,
    avgPricePerM2: 7600, avgTraditionalRentPerM2: 28, avgShortTermNightlyRate: 140, baseOccupancyRate: 0.16,
    description: "Zona residencial consolidada con buena infraestructura familiar. Norte 2°/3° desde $406/m, 3°/5° desde $522/m (2025-2026). Colegios bilingues, Mall Las Brisas, UPSA. Alta densidad poblacional (~200k hab en la zona). Buena conectividad al aeropuerto.",
    nearbyPOIs: ["Mall Las Brisas", "Colegio La Salle", "UPSA (2 km)", "Clínicas privadas", "Equipetrol (3-5 km)", "Aeropuerto VVI (8-10 km)", "Av. Beni", "Av. Banzer", "Av. Alemana"],
    residents: 200000, visitorsPerYear: 20000, securityScore: 4, liquidityScore: 4,
    ltRentGrowthPct: 10.5, strNightRateGrowthPct: 4.5, avgOccupancySTR: 0.20, strListingsEstimate: 130,
    demandTypes: ["Familiar", "Corporate"], dataQuality: 2,
    ltRentRangeFactor: [0.77, 1.27], strRangeFactor: [0.80, 1.24], dataLastUpdated: "2025-04-01"
  },
  {
    id: "sur", name: "Sur", displayName: "Sur",
    demandIntensity: 70, rentalLevel: 65, shortTermAttractiveness: 60, investorAppeal: 66,
    serviceDensity: 68, commercialDensity: 66, corporateDemand: 55, tourismPotential: 48,
    avgPricePerM2: 6000, avgTraditionalRentPerM2: 28, avgShortTermNightlyRate: 128, baseOccupancyRate: 0.14,
    description: "Zona en crecimiento con accesibilidad en mejora. Apartamentos desde $420/m (2025-2026). Inversión interesante por plusvalía esperada. Viviendas familiares, mercados y comercio mediano. Menor demanda STR vs zonas céntricas.",
    nearbyPOIs: ["Avenida Alemana", "Mercado Mutualista", "Colegios", "Farmacias", "UDABOL (zona sur)", "Aeropuerto VVI (14 km)"],
    residents: 120000, visitorsPerYear: 10000, securityScore: 4, liquidityScore: 3,
    ltRentGrowthPct: 5.5, strNightRateGrowthPct: 2.8, avgOccupancySTR: 0.18, strListingsEstimate: 60,
    demandTypes: ["Familiar", "Estudiantes"], dataQuality: 2,
    ltRentRangeFactor: [0.80, 1.22], strRangeFactor: [0.82, 1.25], dataLastUpdated: "2025-04-01"
  },
  {
    id: "urbari", name: "Urbarí", displayName: "Urbarí",
    demandIntensity: 82, rentalLevel: 78, shortTermAttractiveness: 76, investorAppeal: 80,
    serviceDensity: 80, commercialDensity: 78, corporateDemand: 72, tourismPotential: 65,
    avgPricePerM2: 8600, avgTraditionalRentPerM2: 38, avgShortTermNightlyRate: 160, baseOccupancyRate: 0.18,
    description: "Zona estratégica entre Equipetrol y Norte (2°-3° Anillo). Bilocales/studios $464/m (2025-2026). Excelente acceso a servicios, supermercados y centros comerciales. Alta demanda de ejecutivos y familias por ubicación y precio moderado. AirROI lo califica entre las mejores zonas para STR.",
    nearbyPOIs: ["Equipetrol (1.5 km)", "Norte (1 km)", "Plaza Urbarí", "Supermercados Hipermaxi", "Aeropuerto VVI (12 km)"],
    residents: 35000, visitorsPerYear: 15000, securityScore: 4, liquidityScore: 4,
    ltRentGrowthPct: 9.2, strNightRateGrowthPct: 5.4, avgOccupancySTR: 0.22, strListingsEstimate: 90,
    demandTypes: ["Familiar", "Corporate"], dataQuality: 2,
    ltRentRangeFactor: [0.80, 1.24], strRangeFactor: [0.82, 1.26], dataLastUpdated: "2025-04-01"
  },
  {
    id: "santos_dumont", name: "Santos Dumont", displayName: "Santos Dumont / Aeroportuaria",
    demandIntensity: 65, rentalLevel: 62, shortTermAttractiveness: 48, investorAppeal: 62,
    serviceDensity: 60, commercialDensity: 65, corporateDemand: 72, tourismPotential: 35,
    avgPricePerM2: 6700, avgTraditionalRentPerM2: 35, avgShortTermNightlyRate: 105, baseOccupancyRate: 0.10,
    description: "Zona corporativa/logística próxima al aeropuerto VVI (5-8 km). Demanda corporativa fuerte de industria petrolera, logística y transporte. Oficinas y casas $551-609/m (2025-2026). Baja demanda turística pero renta corporativa estable. Zona Petrolera adyacente.",
    nearbyPOIs: ["Aeropuerto VVI (5-8 km)", "Zona Petrolera", "Av. Santos Dumont", "Av. Roca y Coronado", "Logística e industria", "Colegios", "Mall (5 km)"],
    residents: 40000, visitorsPerYear: 10000, securityScore: 3, liquidityScore: 3,
    ltRentGrowthPct: 7.5, strNightRateGrowthPct: 0.0, avgOccupancySTR: 0.12, strListingsEstimate: 28,
    demandTypes: ["Corporate", "Industrial"], dataQuality: 1,
    ltRentRangeFactor: [0.72, 1.42], strRangeFactor: [0.75, 1.45], dataLastUpdated: "2025-04-01"
  },
  {
    id: "universitaria_norte", name: "Área Universitaria Norte", displayName: "Área Universitaria Norte",
    demandIntensity: 72, rentalLevel: 65, shortTermAttractiveness: 60, investorAppeal: 68,
    serviceDensity: 72, commercialDensity: 68, corporateDemand: 50, tourismPotential: 55,
    avgPricePerM2: 6800, avgTraditionalRentPerM2: 33, avgShortTermNightlyRate: 134, baseOccupancyRate: 0.13,
    description: "Zona universitaria Norte (UPSA, UTEPSA). Alta densidad estudiantil (~35k residentes). Studios y bilocales $391-406/m (2025-2026). Demanda constante durante el año académico. STR moderado. Buena relación precio/ocupación para inversión a largo plazo.",
    nearbyPOIs: ["UPSA (0-1 km)", "UTEPSA (1 km)", "Clínicas", "Centros comerciales", "Norte (2 km)", "Aeropuerto VVI (9 km)"],
    residents: 35000, visitorsPerYear: 8000, securityScore: 4, liquidityScore: 3,
    ltRentGrowthPct: 6.4, strNightRateGrowthPct: 3.2, avgOccupancySTR: 0.16, strListingsEstimate: 65,
    demandTypes: ["Estudiantil", "Familiar"], dataQuality: 2,
    ltRentRangeFactor: [0.80, 1.22], strRangeFactor: [0.80, 1.22], dataLastUpdated: "2025-04-01"
  },
  {
    id: "hamacas", name: "Hamacas", displayName: "Los Hamacas / Norte Medio",
    demandIntensity: 74, rentalLevel: 68, shortTermAttractiveness: 62, investorAppeal: 70,
    serviceDensity: 70, commercialDensity: 68, corporateDemand: 60, tourismPotential: 50,
    avgPricePerM2: 7200, avgTraditionalRentPerM2: 28, avgShortTermNightlyRate: 132, baseOccupancyRate: 0.15,
    description: "Zona residencial norte de nivel medio-alto. Ambiente familiar, parques y comercio local. Crecimiento sostenido. Precios competitivos con respecto a zonas premium. Buena conectividad con Equipetrol y Norte.",
    nearbyPOIs: ["Parques residenciales", "Restaurantes familiares", "Supermercados", "Colegios privados", "4to Anillo", "Equipetrol (4 km)"],
    residents: 55000, visitorsPerYear: 8000, securityScore: 4, liquidityScore: 3,
    ltRentGrowthPct: 7.0, strNightRateGrowthPct: 3.0, avgOccupancySTR: 0.18, strListingsEstimate: 45,
    demandTypes: ["Familiar", "Corporate"], dataQuality: 1,
    ltRentRangeFactor: [0.72, 1.34], strRangeFactor: [0.72, 1.38], dataLastUpdated: "2025-04-01"
  },
  {
    id: "doble_via_la_guardia", name: "Doble Vía La Guardia", displayName: "Doble Vía a La Guardia",
    demandIntensity: 62, rentalLevel: 55, shortTermAttractiveness: 45, investorAppeal: 72,
    serviceDensity: 58, commercialDensity: 62, corporateDemand: 52, tourismPotential: 38,
    avgPricePerM2: 5200, avgTraditionalRentPerM2: 17, avgShortTermNightlyRate: 110, baseOccupancyRate: 0.11,
    description: "Corredor de alto crecimiento con terrenos más amplios y precios accesibles. Zona industrial/logística con creciente demanda residencial. Ideal para inversión a largo plazo por plusvalía esperada. Acceso al aeropuerto VVI.",
    nearbyPOIs: ["Zona Industrial", "Supermercados", "Mercado agroalimentario", "Aeropuerto VVI", "Zona Franca", "La Guardia"],
    residents: 70000, visitorsPerYear: 5000, securityScore: 3, liquidityScore: 3,
    ltRentGrowthPct: 8.5, strNightRateGrowthPct: 2.0, avgOccupancySTR: 0.12, strListingsEstimate: 20,
    demandTypes: ["Industrial", "Familiar"], dataQuality: 1,
    ltRentRangeFactor: [0.70, 1.38], strRangeFactor: [0.70, 1.42], dataLastUpdated: "2025-04-01"
  },
  {
    id: "radial_26", name: "Radial 26", displayName: "Radial 26",
    demandIntensity: 74, rentalLevel: 68, shortTermAttractiveness: 62, investorAppeal: 70,
    serviceDensity: 72, commercialDensity: 70, corporateDemand: 63, tourismPotential: 52,
    avgPricePerM2: 7000, avgTraditionalRentPerM2: 34, avgShortTermNightlyRate: 138, baseOccupancyRate: 0.16,
    description: "Zona residencial-comercial en expansión entre Norte Alta y Centro. Buena conectividad. Creciente oferta gastronómica y comercial. Popular entre jóvenes profesionales. Precios competitivos con potencial de plusvalía.",
    nearbyPOIs: ["Av. Roca y Coronado", "Restaurantes", "Colegios", "Clínicas privadas", "Supermercados", "Norte (3 km)", "Equipetrol (6 km)"],
    residents: 90000, visitorsPerYear: 12000, securityScore: 4, liquidityScore: 3,
    ltRentGrowthPct: 9.0, strNightRateGrowthPct: 4.0, avgOccupancySTR: 0.18, strListingsEstimate: 50,
    demandTypes: ["Familiar", "Corporate"], dataQuality: 1,
    ltRentRangeFactor: [0.73, 1.32], strRangeFactor: [0.73, 1.35], dataLastUpdated: "2025-04-01"
  },
  {
    id: "palermo", name: "Palermo", displayName: "Palermo",
    demandIntensity: 82, rentalLevel: 80, shortTermAttractiveness: 76, investorAppeal: 80,
    serviceDensity: 80, commercialDensity: 78, corporateDemand: 74, tourismPotential: 68,
    avgPricePerM2: 10400, avgTraditionalRentPerM2: 41, avgShortTermNightlyRate: 185, baseOccupancyRate: 0.19,
    description: "Zona residencial premium en auge. Condominios cerrados de alta calidad, parques, restaurantes de alta categoría. Muy valorado por familias de alto poder adquisitivo. Excelente calidad de vida. Cercano a servicios premium del Norte.",
    nearbyPOIs: ["Parque Palermo", "Restaurantes premium", "Clínica Incor", "Colegios bilingues", "Shopping centers", "Norte (2 km)", "Equipetrol (3 km)"],
    residents: 40000, visitorsPerYear: 15000, securityScore: 4, liquidityScore: 4,
    ltRentGrowthPct: 10.5, strNightRateGrowthPct: 5.5, avgOccupancySTR: 0.22, strListingsEstimate: 70,
    demandTypes: ["Familiar", "Corporate"], dataQuality: 1,
    ltRentRangeFactor: [0.75, 1.38], strRangeFactor: [0.75, 1.40], dataLastUpdated: "2025-04-01"
  },
  {
    id: "paragüitas", name: "Paragüitas", displayName: "Paragüitas",
    demandIntensity: 78, rentalLevel: 75, shortTermAttractiveness: 70, investorAppeal: 76,
    serviceDensity: 76, commercialDensity: 74, corporateDemand: 68, tourismPotential: 62,
    avgPricePerM2: 9000, avgTraditionalRentPerM2: 45, avgShortTermNightlyRate: 178, baseOccupancyRate: 0.18,
    description: "Zona consolidada de nivel socioeconómico alto-medio. Ambiente tranquilo con acceso completo a servicios. Buena conectividad y alta demanda de vivienda familiar y ejecutiva. Condominios de calidad media-alta.",
    nearbyPOIs: ["Hipermaxi", "Clínicas", "Restaurantes", "Universidades", "4to y 5to Anillo", "Sirari (2 km)"],
    residents: 50000, visitorsPerYear: 12000, securityScore: 4, liquidityScore: 4,
    ltRentGrowthPct: 8.5, strNightRateGrowthPct: 4.0, avgOccupancySTR: 0.20, strListingsEstimate: 55,
    demandTypes: ["Familiar", "Corporate"], dataQuality: 1,
    ltRentRangeFactor: [0.75, 1.34], strRangeFactor: [0.76, 1.36], dataLastUpdated: "2025-04-01"
  },
  {
    id: "oeste", name: "Oeste", displayName: "Zona Oeste",
    demandIntensity: 65, rentalLevel: 58, shortTermAttractiveness: 42, investorAppeal: 63,
    serviceDensity: 62, commercialDensity: 60, corporateDemand: 48, tourismPotential: 30,
    avgPricePerM2: 4500, avgTraditionalRentPerM2: 18, avgShortTermNightlyRate: 95, baseOccupancyRate: 0.10,
    description: "Zona popular de alta densidad al oeste del 3er Anillo. Plan 3000 y Av. Brasil concentran la mayor actividad. Mercado de alquiler muy activo para clase media-baja. Precios accesibles con alta demanda de familias y trabajadores industriales. Fuerte crecimiento esperado por nueva infraestructura.",
    nearbyPOIs: ["Plan 3000", "Av. Cristóbal de Mendoza", "Mercado Minorista", "Cementerio Parque", "Terminal bimodal (5 km)", "Av. Brasil", "Comercio informal"],
    residents: 180000, visitorsPerYear: 5000, securityScore: 2, liquidityScore: 3,
    ltRentGrowthPct: 6.5, strNightRateGrowthPct: 1.5, avgOccupancySTR: 0.10, strListingsEstimate: 12,
    demandTypes: ["Familiar", "Obrero/Trabajador"], dataQuality: 1,
    ltRentRangeFactor: [0.72, 1.30], strRangeFactor: [0.70, 1.35], dataLastUpdated: "2025-04-01"
  },
  {
    id: "este", name: "Este", displayName: "Zona Este",
    demandIntensity: 68, rentalLevel: 62, shortTermAttractiveness: 50, investorAppeal: 67,
    serviceDensity: 65, commercialDensity: 63, corporateDemand: 55, tourismPotential: 40,
    avgPricePerM2: 5700, avgTraditionalRentPerM2: 22, avgShortTermNightlyRate: 108, baseOccupancyRate: 0.12,
    description: "Zona residencial en expansión al este de la ciudad. Conecta con La Guardia. Urbanizaciones de costo moderado, buena densidad escolar y comercial. Creciente interés de inversores por plusvalía esperada con expansión del 4to y 5to anillo.",
    nearbyPOIs: ["Av. La Salle", "Av. Ibáñez", "Colegios privados", "Supermercados", "La Guardia (10 km)", "Aeropuerto VVI (18 km)", "Zona Industrial Este"],
    residents: 95000, visitorsPerYear: 7000, securityScore: 3, liquidityScore: 3,
    ltRentGrowthPct: 7.5, strNightRateGrowthPct: 2.5, avgOccupancySTR: 0.13, strListingsEstimate: 22,
    demandTypes: ["Familiar", "Estudiantil"], dataQuality: 1,
    ltRentRangeFactor: [0.73, 1.33], strRangeFactor: [0.72, 1.38], dataLastUpdated: "2025-04-01"
  },
  {
    id: "remanso", name: "Remanso", displayName: "Remanso",
    demandIntensity: 74, rentalLevel: 70, shortTermAttractiveness: 65, investorAppeal: 72,
    serviceDensity: 72, commercialDensity: 70, corporateDemand: 62, tourismPotential: 58,
    avgPricePerM2: 8000, avgTraditionalRentPerM2: 33, avgShortTermNightlyRate: 158, baseOccupancyRate: 0.16,
    description: "Barrio residencial tranquilo con urbanizaciones cerradas. Alta demanda familiar. Buena seguridad en condominios privados. Precio asequible con tendencia de crecimiento positiva. Ambiente muy tranquilo y familiar.",
    nearbyPOIs: ["Urbanizaciones cerradas", "Parques", "Colegios", "Supermercados", "Clínicas menores", "Norte (3 km)"],
    residents: 45000, visitorsPerYear: 8000, securityScore: 4, liquidityScore: 3,
    ltRentGrowthPct: 7.5, strNightRateGrowthPct: 3.5, avgOccupancySTR: 0.18, strListingsEstimate: 40,
    demandTypes: ["Familiar"], dataQuality: 1,
    ltRentRangeFactor: [0.75, 1.32], strRangeFactor: [0.75, 1.34], dataLastUpdated: "2025-04-01"
  }
];

// City-wide STR market data (AirROI 2026: Apr 2025 – Mar 2026)
export const SCZ_STR_MARKET = {
  totalListings: 1594,
  adrUsd: 34,
  adrBob: 234.6,
  occupancyMedian: 0.29,
  annualRevenueAvgUsd: 2151,
  annualRevenueAvgBob: 14840,
  monthlyRevenueAvgBob: 1237,
  supplyGrowthPct: 134.8,
  regulatoryRisk: "bajo" as const,
  peakMonth: "Diciembre",
  lowMonth: "Abril",
  topZones: ["Equipetrol", "Centro Histórico", "Urbarí", "Sirari"],
  exchangeRate: 6.90,
  dataSource: "AirROI 2026 (abr 2025 – mar 2026)",
};

// Mutable at runtime: the DB loader (lib/marketData.ts) can replace these
// with the rows stored in Postgres, so data can be edited without code changes.
export let ZONE_MAP = new Map(ZONES.map(z => [z.id, z]));

export function setZones(list: ZoneProfile[]) {
  ZONES.splice(0, ZONES.length, ...list);
  ZONE_MAP = new Map(ZONES.map(z => [z.id, z]));
}

export function getZoneById(id: string): ZoneProfile | undefined {
  return ZONE_MAP.get(id);
}
