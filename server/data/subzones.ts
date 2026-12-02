export interface SubZone {
  id: string;
  zoneId: string;
  name: string;
  displayName: string;
  localAliases: string[];
  description?: string;
}

// Subzonas de Santa Cruz de la Sierra — basado en nomenclatura local
// Fuente: agentes locales + UltraCasas + InfoCasas categorías reales
export const SUBZONES: SubZone[] = [
  { id: "equipetrol_norte",     zoneId: "equipetrol",          name: "Equipetrol Norte",     displayName: "Equipetrol Norte",     localAliases: ["equi norte", "av san martin norte"] },
  { id: "equipetrol_sur",       zoneId: "equipetrol",          name: "Equipetrol Sur",       displayName: "Equipetrol Sur",       localAliases: ["equi sur", "av pirai"] },
  { id: "equipetrol_core",      zoneId: "equipetrol",          name: "Equipetrol Centro",    displayName: "Equipetrol Centro",    localAliases: ["equi centro", "4to anillo equipetrol"] },
  { id: "sirari_norte",         zoneId: "sirari",              name: "Sirari Norte",         displayName: "Sirari Norte",         localAliases: ["sirari n"] },
  { id: "sirari_sur",           zoneId: "sirari",              name: "Sirari Sur",           displayName: "Sirari Sur",           localAliases: ["sirari s"] },
  { id: "norte_3er_anillo",     zoneId: "norte",               name: "Norte 3er Anillo",     displayName: "Norte - 3er Anillo",   localAliases: ["3er anillo norte", "av banzer 3er"] },
  { id: "norte_4to_anillo",     zoneId: "norte",               name: "Norte 4to Anillo",     displayName: "Norte - 4to Anillo",   localAliases: ["4to anillo norte"] },
  { id: "norte_5to_anillo",     zoneId: "norte",               name: "Norte 5to Anillo",     displayName: "Norte - 5to Anillo",   localAliases: ["5to anillo norte", "periferia norte"] },
  { id: "sur_3er_anillo",       zoneId: "sur",                 name: "Sur 3er Anillo",       displayName: "Sur - 3er Anillo",     localAliases: ["3er anillo sur", "mutualista"] },
  { id: "sur_4to_anillo",       zoneId: "sur",                 name: "Sur 4to Anillo",       displayName: "Sur - 4to Anillo",     localAliases: ["4to anillo sur"] },
  { id: "centro_historico",     zoneId: "centro",              name: "Centro Histórico",     displayName: "Centro Histórico",     localAliases: ["centro viejo", "casco viejo", "plaza 24 de septiembre"] },
  { id: "centro_norte",         zoneId: "centro",              name: "Centro Norte",         displayName: "Centro Norte",         localAliases: ["centro comercial", "torres cainco"] },
  { id: "urbari_2do_anillo",    zoneId: "urbari",              name: "Urbarí 2do Anillo",    displayName: "Urbarí - 2do Anillo",  localAliases: ["urbari interno", "2do anillo urbari"] },
  { id: "urbari_3er_anillo",    zoneId: "urbari",              name: "Urbarí 3er Anillo",    displayName: "Urbarí - 3er Anillo",  localAliases: ["urbari externo"] },
  { id: "urubo_condominio",     zoneId: "urubo",               name: "Urubó Condominios",    displayName: "Urubó - Condominios",  localAliases: ["urubo condominios", "los tajibos", "colinas urubo"] },
  { id: "urubo_lago",           zoneId: "urubo",               name: "Urubó Lago",           displayName: "Urubó - Zona Lago",    localAliases: ["urubo lago", "vista lago"] },
  { id: "palermo_residencial",  zoneId: "palermo",             name: "Palermo Residencial",  displayName: "Palermo Residencial",  localAliases: ["palermo res", "4to anillo palermo"] },
  { id: "paraguitas_norte",     zoneId: "paragüitas",          name: "Paragüitas Norte",     displayName: "Paragüitas Norte",     localAliases: ["paraguitas n", "hipermaxi"] },
  { id: "santos_aeropuerto",    zoneId: "santos_dumont",       name: "Zona Aeroportuaria",   displayName: "Santos Dumont - Aeropuerto", localAliases: ["aeropuerto viru viru", "av santos dumont"] },
  { id: "santos_roca",          zoneId: "santos_dumont",       name: "Roca y Coronado",      displayName: "Santos Dumont - Roca y Coronado", localAliases: ["roca coronado", "zona petrolera"] },
  { id: "univ_upsa",            zoneId: "universitaria_norte", name: "Zona UPSA",            displayName: "Área UPSA",            localAliases: ["upsa", "univalle"] },
  { id: "univ_uagrm",           zoneId: "universitaria_norte", name: "Zona UAGRM",           displayName: "Área UAGRM",           localAliases: ["uagrm", "av banzer universitaria"] },
  { id: "oeste_plan_3000",      zoneId: "oeste",               name: "Plan 3000",            displayName: "Oeste - Plan 3000",    localAliases: ["plan 3000", "6to anillo oeste", "av cristobal de mendoza"], description: "Zona residencial popular con alta densidad. Mercado de alquiler muy activo para clase media-baja." },
  { id: "oeste_av_brasil",      zoneId: "oeste",               name: "Av. Brasil",           displayName: "Oeste - Av. Brasil",   localAliases: ["av brasil", "3er anillo oeste"] },
  { id: "oeste_pozo_del_diablo",zoneId: "oeste",               name: "Pozo del Diablo",      displayName: "Oeste - Pozo del Diablo", localAliases: ["pozo del diablo"] },
  { id: "este_3er_anillo",      zoneId: "este",                name: "Este 3er Anillo",      displayName: "Este - 3er Anillo",    localAliases: ["3er anillo este", "av la salle"] },
  { id: "este_4to_anillo",      zoneId: "este",                name: "Este 4to Anillo",      displayName: "Este - 4to Anillo",    localAliases: ["4to anillo este", "av ibañez"] },
  { id: "este_la_guardia_dir",  zoneId: "doble_via_la_guardia",name: "Doble Vía La Guardia", displayName: "Doble Vía La Guardia", localAliases: ["la guardia", "doble via", "carretera santa cruz cochabamba"] },
];

export let SUBZONE_MAP = new Map(SUBZONES.map(s => [s.id, s]));

export function setSubzones(list: SubZone[]) {
  SUBZONES.splice(0, SUBZONES.length, ...list);
  SUBZONE_MAP = new Map(SUBZONES.map(s => [s.id, s]));
}

export function getSubzonesByZone(zoneId: string): SubZone[] {
  return SUBZONES.filter(s => s.zoneId === zoneId);
}

export function findSubzoneByAlias(alias: string): SubZone | undefined {
  const normalized = alias.toLowerCase().trim();
  return SUBZONES.find(s =>
    s.localAliases.some(a => a.toLowerCase().includes(normalized)) ||
    s.displayName.toLowerCase().includes(normalized)
  );
}
