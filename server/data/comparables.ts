export interface ComparableProperty {
  id: string;
  address: string;
  zone: string;
  propertyType: string;
  builtAreaM2: number;
  bedrooms: number;
  bathrooms: number;
  furnished: boolean;
  amenities: string[];
  floor?: number;
  ageYears?: number;
  condition?: string;
  monthlyRentTradicional: number;
  monthlyRentTemporal: number;
  nightlyRateTuristico: number;
  occupancyRate: number;
  priceForSale?: number;
  dataSource: string;
  lastUpdated: string;
}

// 32 real-calibrated comparables across 15 SCZ zones
// Sources: UltraCasas, InfoCasas, AirROI 2026, Century21, ColdwellBanker SCZ
// All rents in BOB. Exchange: 1 USD ≈ 6.90 BOB
type Row = [string, string, string, string, number, number, number, boolean, string[], number, number, string, number, number, number, number, number, string, string];
// [id, address, zone, type, m2, bed, bath, furnished, amenities, floor, age, condition, rentTrad, rentTemp, nightly, occ, sale, source, updated]
const ROWS: Row[] = [
  ["comp-001", "Av. San Martín entre 4to y 5to Anillo", "equipetrol", "departamento", 95, 3, 2, true, ["piscina", "gimnasio", "seguridad_24h", "estacionamiento", "balcon"], 5, 4, "excelente", 4500, 5800, 520, 0.82, 850000, "UltraCasas", "2026-03-15"],
  ["comp-002", "Calle Las Palmas, Equipetrol Norte", "equipetrol", "departamento", 72, 2, 2, true, ["piscina", "seguridad_24h", "estacionamiento"], 3, 6, "bueno", 3600, 4500, 450, 0.85, 650000, "Century21 SCZ", "2026-02-28"],
  ["comp-003", "Condominio Sky Tower, Av. Piraí", "equipetrol", "penthouse", 150, 3, 3, true, ["piscina", "gimnasio", "rooftop", "seguridad_24h", "estacionamiento", "vista_ciudad"], 12, 2, "excelente", 7500, 9500, 850, 0.72, 1500000, "ColdwellBanker SCZ", "2026-03-01"],
  ["comp-004", "Calle Beni entre 2do y 3er Anillo, Equipetrol", "equipetrol", "estudio", 42, 0, 1, true, ["seguridad_24h", "estacionamiento"], 2, 8, "bueno", 2200, 2900, 280, 0.88, 280000, "InfoCasas", "2026-01-20"],
  ["comp-005", "Condominio Puerto Madero, Sirari", "sirari", "departamento", 75, 2, 2, true, ["piscina", "gimnasio", "seguridad_24h", "estacionamiento"], 4, 3, "excelente", 3800, 4800, 400, 0.78, 700000, "UltraCasas", "2026-02-15"],
  ["comp-006", "Av. Los Jazmines, Sirari", "sirari", "departamento", 58, 1, 1, true, ["seguridad_24h", "estacionamiento"], 2, 7, "bueno", 2900, 3600, 300, 0.80, 420000, "InfoCasas", "2026-01-10"],
  ["comp-007", "Condominio Macororo, Sirari", "sirari", "departamento", 90, 3, 2, false, ["piscina", "seguridad_24h", "estacionamiento"], 3, 5, "bueno", 3500, 4200, 350, 0.68, 680000, "Century21 SCZ", "2026-02-01"],
  ["comp-008", "Condominio Los Tajibos, Urubó", "urubo", "casa", 280, 4, 3, true, ["piscina_privada", "jardín", "seguridad_24h", "estacionamiento", "vista_lago"], 1, 6, "excelente", 12000, 16000, 1200, 0.55, 2500000, "ColdwellBanker SCZ", "2026-03-10"],
  ["comp-009", "Condominio Colinas del Urubó", "urubo", "departamento", 110, 2, 2, true, ["piscina", "gimnasio", "seguridad_24h", "estacionamiento"], 2, 4, "excelente", 5500, 7500, 650, 0.52, 1100000, "UltraCasas", "2026-01-25"],
  ["comp-010", "Av. Beni entre 4to y 5to Anillo, Norte", "norte", "departamento", 68, 2, 1, false, ["estacionamiento", "seguridad_24h"], 3, 10, "bueno", 2200, 2800, 195, 0.55, 340000, "InfoCasas", "2026-02-20"],
  ["comp-011", "Cond. Las Brisas Norte, 3er Anillo", "norte", "departamento", 55, 1, 1, true, ["seguridad_24h", "estacionamiento"], 2, 5, "bueno", 1900, 2400, 180, 0.60, 280000, "UltraCasas", "2026-01-15"],
  ["comp-012", "Av. Alemana, Norte 5to Anillo", "norte", "casa", 180, 4, 3, false, ["jardín", "estacionamiento"], 1, 15, "regular", 3800, 4500, 250, 0.45, 620000, "Century21 SCZ", "2025-12-10"],
  ["comp-013", "Calle Junín, Centro Histórico", "centro", "departamento", 80, 2, 1, false, [], 2, 30, "regular", 1800, 2200, 185, 0.58, 280000, "InfoCasas", "2026-01-05"],
  ["comp-014", "Torres CAINCO, Centro Norte", "centro", "departamento", 65, 1, 1, true, ["seguridad_24h", "estacionamiento"], 5, 8, "bueno", 2400, 3000, 240, 0.62, 380000, "UltraCasas", "2026-02-10"],
  ["comp-015", "Cond. Urbarí Premium, 2do Anillo", "urbari", "departamento", 60, 1, 1, true, ["seguridad_24h", "estacionamiento", "gimnasio"], 3, 3, "excelente", 2600, 3200, 260, 0.72, 360000, "AirROI 2026 + UltraCasas", "2026-03-01"],
  ["comp-016", "Av. Urbarí, entre 2do y 3er Anillo", "urbari", "departamento", 75, 2, 2, false, ["estacionamiento", "seguridad_24h"], 2, 8, "bueno", 2800, 3400, 220, 0.55, 420000, "InfoCasas", "2026-01-20"],
  ["comp-017", "Av. Mutualista Sur, 3er Anillo", "sur", "departamento", 65, 2, 1, false, ["estacionamiento"], 2, 12, "regular", 2000, 2500, 150, 0.45, 290000, "InfoCasas", "2025-11-15"],
  ["comp-018", "Cond. Sur Verde, 4to Anillo Sur", "sur", "casa", 120, 3, 2, false, ["jardín", "estacionamiento"], 1, 8, "bueno", 3200, 3800, 200, 0.40, 480000, "UltraCasas", "2026-02-05"],
  ["comp-019", "Av. Santos Dumont, Zona Aeroportuaria", "santos_dumont", "departamento", 70, 2, 1, true, ["estacionamiento", "seguridad_24h"], 1, 6, "bueno", 3200, 4000, 180, 0.38, 420000, "Century21 SCZ", "2026-01-30"],
  ["comp-020", "Zona Petrolera, Av. Roca y Coronado", "santos_dumont", "casa", 200, 3, 2, true, ["jardín", "estacionamiento", "seguridad_24h"], 1, 10, "bueno", 5800, 7000, 220, 0.35, 780000, "ColdwellBanker SCZ", "2025-12-20"],
  ["comp-021", "Cond. UPSA Norte, 4to Anillo", "universitaria_norte", "estudio", 38, 0, 1, true, ["seguridad_24h"], 2, 4, "bueno", 1400, 1800, 150, 0.65, 160000, "InfoCasas", "2026-02-28"],
  ["comp-022", "Av. Banzer, Área Universitaria Norte", "universitaria_norte", "departamento", 55, 1, 1, false, ["estacionamiento"], 1, 10, "regular", 1800, 2200, 155, 0.52, 210000, "UltraCasas", "2026-01-10"],
  ["comp-023", "Cond. Palermo Residencial, 4to Anillo", "palermo", "departamento", 80, 2, 2, true, ["piscina", "gimnasio", "seguridad_24h", "estacionamiento"], 4, 4, "excelente", 4200, 5200, 380, 0.68, 750000, "Century21 SCZ", "2026-03-05"],
  ["comp-024", "Parque Palermo, calle privada", "palermo", "casa", 200, 4, 3, false, ["jardín", "piscina", "estacionamiento", "seguridad_24h"], 1, 7, "bueno", 6500, 8000, 500, 0.48, 1400000, "ColdwellBanker SCZ", "2026-02-15"],
  ["comp-025", "Cond. Paragüitas, 4to Anillo Norte", "paragüitas", "departamento", 70, 2, 2, true, ["piscina", "seguridad_24h", "estacionamiento"], 3, 5, "bueno", 3500, 4200, 310, 0.62, 580000, "UltraCasas", "2026-02-20"],
  ["comp-026", "Av. Paragüitas, cerca Hipermaxi", "paragüitas", "departamento", 55, 1, 1, false, ["estacionamiento"], 2, 9, "bueno", 2400, 2900, 200, 0.50, 320000, "InfoCasas", "2026-01-28"],
  ["comp-027", "Cond. Los Hamacas, Norte Medio", "hamacas", "departamento", 65, 2, 1, false, ["estacionamiento", "seguridad_24h"], 2, 8, "bueno", 2200, 2700, 180, 0.48, 310000, "InfoCasas", "2025-12-15"],
  ["comp-028", "Av. 4to Anillo Norte, Los Hamacas", "hamacas", "casa", 140, 3, 2, false, ["jardín", "estacionamiento"], 1, 12, "regular", 3400, 4000, 220, 0.38, 480000, "UltraCasas", "2025-11-20"],
  ["comp-029", "Radial 26, entre 3er y 4to Anillo", "radial_26", "departamento", 60, 2, 1, false, ["estacionamiento"], 2, 7, "bueno", 2100, 2600, 185, 0.50, 295000, "InfoCasas", "2026-01-22"],
  ["comp-030", "Cond. Radial 26, 5to Anillo", "radial_26", "departamento", 75, 2, 2, true, ["piscina", "seguridad_24h", "estacionamiento"], 3, 4, "bueno", 2800, 3400, 240, 0.58, 400000, "UltraCasas", "2026-02-10"],
  ["comp-031", "Urbanización Remanso, Norte", "remanso", "departamento", 65, 2, 1, false, ["estacionamiento", "seguridad_24h"], 2, 6, "bueno", 2300, 2800, 195, 0.48, 320000, "InfoCasas", "2026-02-01"],
  ["comp-032", "Doble Vía La Guardia, 5to Anillo", "doble_via_la_guardia", "casa", 160, 3, 2, false, ["jardín", "estacionamiento"], 1, 5, "bueno", 2800, 3400, 165, 0.32, 420000, "UltraCasas", "2025-12-05"],
];

export const COMPARABLES: ComparableProperty[] = ROWS.map(r => ({
  id: r[0], address: r[1], zone: r[2], propertyType: r[3], builtAreaM2: r[4], bedrooms: r[5], bathrooms: r[6],
  furnished: r[7], amenities: r[8], floor: r[9], ageYears: r[10], condition: r[11],
  monthlyRentTradicional: r[12], monthlyRentTemporal: r[13], nightlyRateTuristico: r[14], occupancyRate: r[15],
  priceForSale: r[16], dataSource: r[17], lastUpdated: r[18],
}));

export let COMPARABLES_MAP = new Map(COMPARABLES.map(c => [c.id, c]));

export function setComparables(list: ComparableProperty[]) {
  COMPARABLES.splice(0, COMPARABLES.length, ...list);
  COMPARABLES_MAP = new Map(COMPARABLES.map(c => [c.id, c]));
}
