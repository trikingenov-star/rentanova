// ZONE FUTURE DEVELOPMENTS — Santa Cruz de la Sierra 2026-2030
// Sources: Plan Municipal Quinquenal SCZ, portales inmobiliarios, noticias locales
// Last updated: April 2026

export interface FutureProject {
  name: string;
  type: "residencial" | "comercial" | "infraestructura" | "hotelería" | "mixto" | "salud" | "educación";
  description: string;
  expectedCompletion: string;
  valueImpact: "muy_alto" | "alto" | "moderado" | "bajo";
  impactPct: number;
  status: "en_construccion" | "aprobado" | "planificado";
}

export interface ZoneDevelopmentProfile {
  zoneId: string;
  outlook: "muy_positivo" | "positivo" | "moderado" | "cautela";
  outlookLabel: string;
  currentAvgPriceUsd: number;
  projected3yrGrowthPct: number;
  projected5yrGrowthPct: number;
  annualAppreciationPct: number;
  catalysts: string[];
  risks: string[];
  projects: FutureProject[];
  attractivenessScore: number;
  attractivenessTrend: "fuerte_ascenso" | "ascenso" | "estable" | "maduro";
  investorNote: string;
}

export const ZONE_DEVELOPMENTS: Record<string, ZoneDevelopmentProfile> = {
  equipetrol: {
    zoneId: "equipetrol", outlook: "muy_positivo", outlookLabel: "Muy Positivo",
    currentAvgPriceUsd: 2100, projected3yrGrowthPct: 38, projected5yrGrowthPct: 68, annualAppreciationPct: 11.2,
    attractivenessScore: 96, attractivenessTrend: "maduro",
    catalysts: [
      "Demanda corporativa petrolera y tech en máximos históricos",
      "Alta liquidez: promedio 18 días en mercado hasta cierre",
      "Escasez de oferta de calidad en zona premium central",
      "Crecimiento de teletrabajadores internacionales basados en SCZ",
    ],
    risks: [
      "Precio/m² ya elevado: menor rendimiento de entrada vs zonas emergentes",
      "Saturación STR con +460 anuncios activos: presión a la baja en tarifas",
      "Sensibilidad a ciclos del sector petrolero",
    ],
    projects: [
      { name: "Torres Empresariales Equipetrol Norte", type: "mixto", description: "Complejo de 3 torres (32-38 pisos) con oficinas grado A, departamentos premium y retail de lujo en Av. San Martín y 4to Anillo. Inversión estimada $85M.", expectedCompletion: "Q3 2027", valueImpact: "muy_alto", impactPct: 12, status: "en_construccion" },
      { name: "Hotel 5★ Grupo Decameron SCZ", type: "hotelería", description: "Nuevo hotel boutique de 5 estrellas con 180 habitaciones, spa y centro de convenciones. Eleva el perfil turístico de la zona y aumenta la demanda STR circundante.", expectedCompletion: "Q2 2027", valueImpact: "alto", impactPct: 7, status: "aprobado" },
      { name: "Paseo Gastronómico & Retail Calle Los Pinos", type: "comercial", description: "Peatonalización de 6 cuadras con restaurantes, cafeterías premium y locales comerciales tipo Soho. Modelo similar al éxito de Manzana 40.", expectedCompletion: "Q4 2026", valueImpact: "moderado", impactPct: 5, status: "en_construccion" },
    ],
    investorNote: "Equipetrol sigue siendo el activo más defensivo de SCZ con la mayor liquidez y demanda. Aunque el precio de entrada es elevado, la combinación de rentas corporativas estables, crecimiento de tarifa del 17.8%/año y proyectos de revalorización en curso justifican el premium. Estrategia ideal: comprar sobre planos en las Torres Empresariales para capturar la plusvalía de construcción antes de entrega.",
  },
  urubo: {
    zoneId: "urubo", outlook: "muy_positivo", outlookLabel: "Muy Positivo",
    currentAvgPriceUsd: 2600, projected3yrGrowthPct: 52, projected5yrGrowthPct: 98, annualAppreciationPct: 14.8,
    attractivenessScore: 91, attractivenessTrend: "fuerte_ascenso",
    catalysts: [
      "Expansión acelerada de familias de alto poder adquisitivo hacia condominios privados",
      "Turismo residencial internacional en crecimiento (brasileños, argentinos, europeos)",
      "Conexión vial mejorada: nueva autopista Urubo–4to Anillo en ejecución",
      "Escasez estructural de lotes y condominios de calidad",
    ],
    risks: [
      "Dependencia del vehículo privado: sin transporte público eficiente",
      "Menor liquidez en crisis económicas (activo de lujo, mercado nicho)",
      "Riesgo de sobreoferta en segmento de villas $500k+",
    ],
    projects: [
      { name: "Islas del Urubó — Complejo Premium Lacustre", type: "residencial", description: "300 unidades de casas y condominios con acceso directo al lago, marina privada, club náutico y playa artificial. El proyecto más ambicioso del Urubo en 15 años. Precio base $320k-$1.2M/unidad.", expectedCompletion: "Q1 2028", valueImpact: "muy_alto", impactPct: 18, status: "en_construccion" },
      { name: "Club Náutico y Marina Lago Urubó", type: "mixto", description: "Marina con capacidad para 80 embarcaciones, restaurante panorámico, sports center y residencias frente al lago. Ancla turística permanente para la zona.", expectedCompletion: "Q3 2027", valueImpact: "alto", impactPct: 10, status: "aprobado" },
      { name: "Autopista Urubó — 4to Anillo (12 km)", type: "infraestructura", description: "Nueva vía rápida que reduce el tiempo de traslado al centro a 18 minutos. Elimina el principal factor limitante para familias que trabajan en la ciudad.", expectedCompletion: "Q4 2026", valueImpact: "muy_alto", impactPct: 14, status: "en_construccion" },
      { name: "International School of Santa Cruz", type: "educación", description: "Colegio bilingüe internacional con currículo IB y campus de 8 hectáreas. Cataliza la demanda de familias expatriadas y de clase alta local en el Urubo.", expectedCompletion: "Q1 2027", valueImpact: "alto", impactPct: 8, status: "aprobado" },
    ],
    investorNote: "El Urubo es el activo de mayor apreciación de capital en SCZ 2026-2030. La combinación de la autopista (que resolverá el cuello de botella de conectividad), la Marina y el colegio internacional crea un ecosistema residencial premium sin equivalente en Bolivia. Para inversores con horizonte de 3-5 años, el retorno de capital supera a cualquier otra zona. Riesgo: menor liquidez y ticket de entrada alto.",
  },
  sirari: {
    zoneId: "sirari", outlook: "positivo", outlookLabel: "Positivo",
    currentAvgPriceUsd: 1600, projected3yrGrowthPct: 22, projected5yrGrowthPct: 38, annualAppreciationPct: 6.8,
    attractivenessScore: 84, attractivenessTrend: "ascenso",
    catalysts: [
      "Spillover de demanda desde Equipetrol: alternativa premium a menor precio",
      "Consolidación como polo corporativo secondary de SCZ",
      "Alta concentración de clínicas y servicios médicos privados",
    ],
    risks: [
      "Presión competitiva de Palermo y Paragüitas como alternativas emergentes",
      "Saturación parcial de oferta de departamentos 2 y 3 dormitorios",
    ],
    projects: [
      { name: "Torre Macororo II — Residencial Premium 28 pisos", type: "residencial", description: "Nueva torre residencial con 160 departamentos, amenities premium y vista panorámica. Consolida el skyline de Sirari como segunda zona vertical de SCZ.", expectedCompletion: "Q4 2026", valueImpact: "alto", impactPct: 8, status: "en_construccion" },
      { name: "Clínica Privada Sirari Health Center", type: "salud", description: "Hospital privado de 120 camas con especialidades oncológicas y cardiología de alta complejidad. Atrae profesionales de salud de alto poder adquisitivo a la zona.", expectedCompletion: "Q2 2027", valueImpact: "moderado", impactPct: 5, status: "aprobado" },
      { name: "Paseo Comercial Los Jazmines", type: "comercial", description: "Strip mall de 40 locales con cadenas internacionales de F&B, banco y farmacia. Mejora la densidad de servicios en la zona Sirari Norte.", expectedCompletion: "Q1 2027", valueImpact: "moderado", impactPct: 4, status: "planificado" },
    ],
    investorNote: "Sirari ofrece el mejor balance riesgo-retorno en el segmento premium de SCZ. Con precios ~24% por debajo de Equipetrol y acceso a los mismos servicios, captura demanda de ejecutivos que no pueden o no quieren pagar el premium de la zona top. La Torre Macororo II ancla la demanda residencial de calidad.",
  },
  norte: {
    zoneId: "norte", outlook: "positivo", outlookLabel: "Positivo",
    currentAvgPriceUsd: 1100, projected3yrGrowthPct: 26, projected5yrGrowthPct: 46, annualAppreciationPct: 8.0,
    attractivenessScore: 78, attractivenessTrend: "ascenso",
    catalysts: [
      "Mayor concentración de colegios bilingues de SCZ (demanda familiar estable)",
      "Expansión del UPSA y nuevas universidades: demanda estudiantil en crecimiento",
      "Corredor empresarial Av. Banzer en expansión hacia norte",
    ],
    risks: [
      "Alta competencia de oferta: zona con mayor stock de departamentos de SCZ",
      "Rentas relativamente planas en segmentos bajos",
    ],
    projects: [
      { name: "Mall Las Brisas Norte 2 — Expansión y ampliación", type: "comercial", description: "Ampliación del mall existente con nueva ala de 25,000 m² con tiendas ancla, cine y food hall premium. Refuerza Norte como polo comercial residencial.", expectedCompletion: "Q3 2026", valueImpact: "moderado", impactPct: 6, status: "en_construccion" },
      { name: "Urbanización Norte Alto — 2,800 Viviendas", type: "residencial", description: "Mega-proyecto residencial de 180 hectáreas en el 5to y 6to Anillo Norte. Casas de 150-280 m² para familias de clase media-alta. Incluye parque central, colegio y supermercado.", expectedCompletion: "2028-2029", valueImpact: "alto", impactPct: 9, status: "aprobado" },
      { name: "Autopista Norte — Vía rápida 4to al 7mo Anillo", type: "infraestructura", description: "Corredor vial que conecta Norte con el nuevo polo logístico y aeropuerto VVI en 22 minutos. Descongestiona la Av. Beni y mejora tiempos de traslado en 40%.", expectedCompletion: "Q2 2027", valueImpact: "alto", impactPct: 11, status: "aprobado" },
    ],
    investorNote: "Norte es la zona más grande y de mayor volumen de transacciones de SCZ. La autopista norte y la expansión del Mall Las Brisas son catalizadores concretos de revalorización. Estrategia óptima: departamentos 2-3 dormitorios cerca de colegios bilingues para alquiler familiar estable a largo plazo.",
  },
  palermo: {
    zoneId: "palermo", outlook: "muy_positivo", outlookLabel: "Muy Positivo — Zona Emergente",
    currentAvgPriceUsd: 1500, projected3yrGrowthPct: 34, projected5yrGrowthPct: 62, annualAppreciationPct: 10.2,
    attractivenessScore: 88, attractivenessTrend: "fuerte_ascenso",
    catalysts: [
      "Transformación rápida: de zona residencial media a premium en 4 años",
      "Concentración de restaurantes y cafeterías de tendencia (efecto Soho local)",
      "Precios aún ~28% por debajo de Equipetrol con calidad de vida similar",
      "Llegada de familias jóvenes de alto poder adquisitivo",
    ],
    risks: [
      "Gentrificación acelerada puede limitar acceso a inquilinos locales",
      "Oferta de condominios premium en rápido aumento: posible sobreoferta 2028+",
    ],
    projects: [
      { name: "Palermo Gardens Residencial Phase II", type: "residencial", description: "200 departamentos premium de 90-180 m² con jardines comunitarios, piscina olímpica, coworking y helipad. El desarrollo anchor que define el nuevo Palermo.", expectedCompletion: "Q2 2026", valueImpact: "muy_alto", impactPct: 13, status: "en_construccion" },
      { name: "Clínica Norte — Centro Especialidades Palermo", type: "salud", description: "Nueva sede de Clínica Incor con oncología, cardiología pediátrica y unidad de trasplante. Atrae médicos y familias de alta demanda sanitaria a la zona.", expectedCompletion: "Q4 2026", valueImpact: "moderado", impactPct: 6, status: "aprobado" },
      { name: "Mercado Gourmet & Distrito Gastronómico Palermo", type: "comercial", description: "Peatonalización de 4 manzanas con mercado artesanal, restaurantes cubiertos y galería de arte. Consolida el perfil lifestyle premium que ya tiene la zona.", expectedCompletion: "Q1 2027", valueImpact: "moderado", impactPct: 7, status: "planificado" },
    ],
    investorNote: "Palermo es la zona de mayor momentum de SCZ en 2026. Comprar hoy es equivalente a haber comprado en Sirari hace 5 años o en Equipetrol hace 10. El perfil socioeconómico de los nuevos residentes eleva la demanda y las rentas más rápido que cualquier otra zona. Oportunidad de ventana: quedan 18-24 meses antes de que los precios alcancen el nivel de madurez.",
  },
  santos_dumont: {
    zoneId: "santos_dumont", outlook: "muy_positivo", outlookLabel: "Muy Positivo — Catalizador Aeroportuario",
    currentAvgPriceUsd: 975, projected3yrGrowthPct: 42, projected5yrGrowthPct: 78, annualAppreciationPct: 12.5,
    attractivenessScore: 82, attractivenessTrend: "fuerte_ascenso",
    catalysts: [
      "MEGAPROYECTO: Expansión Terminal VVI convierte SCZ en hub regional sudamericano",
      "Zona Logística Aeroportuaria: demanda corporativa de empresas internacionales",
      "Precio actual muy por debajo del potencial post-expansión aeroportuaria",
    ],
    risks: [
      "Ruido aeronáutico limita valor residencial en radio de 2 km",
      "Timeline de obras públicas en Bolivia históricamente variable",
      "Baja demanda turística STR por lejanía del centro",
    ],
    projects: [
      { name: "TERMINAL VVI 2 — Expansión Internacional Aeropuerto", type: "infraestructura", description: "Nueva terminal internacional de 45,000 m², capacidad para 8 millones de pasajeros/año (vs 2.1M actuales). Rutas directas proyectadas a Miami, Madrid y São Paulo. El proyecto de infraestructura más importante para SCZ en 30 años.", expectedCompletion: "Q2 2028", valueImpact: "muy_alto", impactPct: 22, status: "aprobado" },
      { name: "Zona Logística Aeroportuaria — Parque Industrial", type: "comercial", description: "Parque logístico de 120 hectáreas con bodegas de clase A, zona franca y oficinas corporativas. Ancla a empresas como DHL, UPS y logística petrominera.", expectedCompletion: "Q4 2026", valueImpact: "alto", impactPct: 14, status: "en_construccion" },
      { name: "Hotel Aeropuerto — Marriott Courtyard SCZ", type: "hotelería", description: "Hotel 4★ de 200 habitaciones orientado a viajeros de negocios, con sala de conferencias y acceso directo a la nueva terminal. Primera cadena hotelera internacional en el área aeroportuaria.", expectedCompletion: "Q1 2027", valueImpact: "alto", impactPct: 9, status: "aprobado" },
    ],
    investorNote: "Santos Dumont es la apuesta de mayor potencial de upside de toda SCZ, pero requiere paciencia. El precio actual de ~$975/m² es una fracción del valor post-expansión aeroportuaria: ciudades como Medellín y Lima experimentaron +65-80% de revalorización en radios de 5 km tras ampliaciones similares. Estrategia: invertir hoy en propiedades para arrendamiento corporativo y mantener 4-5 años.",
  },
  doble_via_la_guardia: {
    zoneId: "doble_via_la_guardia", outlook: "positivo", outlookLabel: "Positivo — Plusvalía Industrial",
    currentAvgPriceUsd: 750, projected3yrGrowthPct: 32, projected5yrGrowthPct: 58, annualAppreciationPct: 9.8,
    attractivenessScore: 72, attractivenessTrend: "fuerte_ascenso",
    catalysts: [
      "Eje Bioceánico: SCZ se convierte en centro del corredor comercial Pacífico-Atlántico",
      "Zona Franca ampliada: empresa extranjeras instalan operaciones logísticas",
      "Precio más bajo de SCZ con mayor potencial de revalorización porcentual",
    ],
    risks: [
      "Perfil industrial limita demanda residencial premium a corto plazo",
      "Infraestructura de servicios aún en desarrollo (agua, gas, educación)",
      "Alta dependencia de proyectos gubernamentales con posibles retrasos",
    ],
    projects: [
      { name: "Corredor Bioceánico — Tramo SCZ La Guardia", type: "infraestructura", description: "Carretera de alta velocidad que conecta los puertos del Pacífico (Ilo, Perú) con los del Atlántico (Santos, Brasil) pasando por SCZ. Convierte la zona en nodo logístico continental.", expectedCompletion: "2028", valueImpact: "muy_alto", impactPct: 20, status: "aprobado" },
      { name: "Zona Franca La Guardia — Expansión Fase II", type: "comercial", description: "Ampliación de 200 hectáreas de zona franca con régimen fiscal especial para exportadores. Atrae manufactura ligera, textil y agroindustria.", expectedCompletion: "Q3 2026", valueImpact: "muy_alto", impactPct: 16, status: "en_construccion" },
      { name: "Parque Industrial La Guardia Norte", type: "mixto", description: "60 lotes industriales con infraestructura completa (gas, agua industrial, banda ancha). Ya tiene 18 empresas pre-comprometidas del sector agro y logístico.", expectedCompletion: "Q2 2027", valueImpact: "alto", impactPct: 11, status: "aprobado" },
    ],
    investorNote: "Doble Vía La Guardia es la zona con mayor potencial de apreciación de capital en términos porcentuales de toda SCZ, pero con perfil industrial. Ideal para inversores con horizonte 5+ años y tolerancia a menor liquidez inicial. El precio de entrada (~$750/m²) es el más accesible de la ciudad para activos con este nivel de catalizadores.",
  },
  centro: {
    zoneId: "centro", outlook: "moderado", outlookLabel: "Moderado — Renovación Histórica",
    currentAvgPriceUsd: 1050, projected3yrGrowthPct: 15, projected5yrGrowthPct: 28, annualAppreciationPct: 5.0,
    attractivenessScore: 62, attractivenessTrend: "estable",
    catalysts: [
      "Plan de renovación urbana del centro histórico 2026-2030",
      "Turismo cultural en crecimiento: SCZ como destino patrimonio UNESCO candidato",
      "Demanda de oficinas gubernamentales y bancarias estable",
    ],
    risks: [
      "Congestión y falta de parqueo limitan demanda residencial",
      "Seguridad percibida inferior vs zonas periféricas premium",
      "Envejecimiento del parque habitacional: costos de renovación altos",
    ],
    projects: [
      { name: "Plan Renovación Centro Histórico SCZ 2026-2030", type: "infraestructura", description: "Plan municipal de renovación de fachadas, peatonalización de 8 cuadras alrededor de la Plaza 24 de Septiembre y mejora de iluminación. Modelo similar al Centro Histórico de Cartagena.", expectedCompletion: "2028-2030", valueImpact: "moderado", impactPct: 8, status: "aprobado" },
      { name: "Centro de Convenciones SCZ", type: "mixto", description: "Nuevo centro de convenciones con capacidad de 5,000 personas en el antiguo predio SETAR. Catalizador de turismo de negocios y eventos internacionales.", expectedCompletion: "Q4 2027", valueImpact: "moderado", impactPct: 6, status: "planificado" },
    ],
    investorNote: "El Centro ofrece oportunidades en propiedades históricas a restaurar para uso STR turístico cultural. El turismo patrimonial es el segmento de mayor crecimiento en Bolivia. Riesgo: proyectos de renovación municipal con timeline incierto. Estrategia recomendada: propiedades con licencia STR existente en ejes peatonalizados.",
  },
  sur: {
    zoneId: "sur", outlook: "moderado", outlookLabel: "Moderado — Crecimiento Orgánico",
    currentAvgPriceUsd: 875, projected3yrGrowthPct: 14, projected5yrGrowthPct: 24, annualAppreciationPct: 4.5,
    attractivenessScore: 58, attractivenessTrend: "estable",
    catalysts: [
      "Accesibilidad de precios atrae a clase media en crecimiento",
      "Nuevas vías de conexión sur-norte en proyecto",
    ],
    risks: [
      "Menor demanda corporativa y turística",
      "Infraestructura de servicios por debajo del promedio SCZ",
    ],
    projects: [
      { name: "Supermercados Hipermaxi Sur — Nueva sede", type: "comercial", description: "Nuevo hipermercado de 8,500 m² con galería comercial adjunta. Ancla comercial que mejora la densidad de servicios del Sur.", expectedCompletion: "Q4 2026", valueImpact: "moderado", impactPct: 5, status: "en_construccion" },
      { name: "Avenida Sur — Ensanche y mejora vial", type: "infraestructura", description: "Ampliación a 4 carriles de la vía principal sur con ciclovía y arborización. Reduce tiempo de traslado al centro en 25%.", expectedCompletion: "Q3 2027", valueImpact: "bajo", impactPct: 4, status: "planificado" },
    ],
    investorNote: "El Sur es adecuado para inversores de bajo ticket orientados a alquiler tradicional de largo plazo para familias de clase media. El rendimiento de flujo de caja es modesto pero estable. No se recomienda para estrategia STR o temporal.",
  },
  urbari: {
    zoneId: "urbari", outlook: "positivo", outlookLabel: "Positivo — Zona Estratégica",
    currentAvgPriceUsd: 1250, projected3yrGrowthPct: 24, projected5yrGrowthPct: 42, annualAppreciationPct: 7.5,
    attractivenessScore: 80, attractivenessTrend: "ascenso",
    catalysts: [
      "Ubicación de bisagra entre Equipetrol y Norte: máxima accesibilidad",
      "Alta densidad de coworking, startups y empresas tech",
      "Demanda STR sostenida por ejecutivos de tránsito",
    ],
    risks: [
      "Presión de tráfico en horas pico en Av. Las Américas",
    ],
    projects: [
      { name: "Plaza Urbarí Business Center", type: "mixto", description: "Torre de 22 pisos con oficinas coworking (pisos 2-10), departamentos short-stay (pisos 11-18) y rooftop bar con vista panorámica. Modelo hospitality + workspace integrado.", expectedCompletion: "Q2 2027", valueImpact: "alto", impactPct: 10, status: "aprobado" },
      { name: "Corredor Verde Av. Las Américas", type: "infraestructura", description: "Arborización, ciclovía y mejora de 3.2 km del eje principal de Urbarí. Aumenta calidad de vida percibida y atractivo del barrio.", expectedCompletion: "Q1 2027", valueImpact: "bajo", impactPct: 3, status: "planificado" },
    ],
    investorNote: "Urbarí es el mejor balance entre accesibilidad, rendimiento STR y precio de entrada en SCZ. Ideal para inversores que buscan flujo de caja inmediato con buena perspectiva de plusvalía. El Plaza Business Center confirma la tendencia hacia usos mixtos que impulsa las rentas.",
  },
  universitaria_norte: {
    zoneId: "universitaria_norte", outlook: "moderado", outlookLabel: "Moderado — Estable Estudiantil",
    currentAvgPriceUsd: 975, projected3yrGrowthPct: 16, projected5yrGrowthPct: 28, annualAppreciationPct: 5.2,
    attractivenessScore: 64, attractivenessTrend: "estable",
    catalysts: [
      "Demanda estudiantil estructural: 35,000+ universitarios en la zona",
      "Alta ocupación anual (vacancia muy baja en período lectivo)",
    ],
    risks: [
      "Menor crecimiento de renta vs zonas corporativas",
      "Temporalidad: baja ocupación julio-agosto período vacacional",
    ],
    projects: [
      { name: "Campus UTEPSA — Nueva Sede Norte", type: "educación", description: "Nuevo campus universitario de UTEPSA con capacidad para 8,000 estudiantes adicionales. Aumenta la densidad estudiantil y la demanda de alojamiento en la zona.", expectedCompletion: "Q3 2027", valueImpact: "moderado", impactPct: 7, status: "aprobado" },
      { name: "Residencia Universitaria Norte — 400 unidades", type: "residencial", description: "Complejo de vivienda estudiantil privada gestionada, con cuartos amoblados de 20-35 m², comedor, lavandería y salas de estudio. Modelo coliving universitario.", expectedCompletion: "Q2 2027", valueImpact: "moderado", impactPct: 5, status: "planificado" },
    ],
    investorNote: "La zona universitaria norte es ideal para inversores orientados a rentas de estudiantes con alta ocupación anual. Studios y monoambientes de 30-50 m² son el activo más demandado. El nuevo campus UTEPSA garantiza demanda incremental de 8,000 estudiantes.",
  },
  hamacas: {
    zoneId: "hamacas", outlook: "positivo", outlookLabel: "Positivo — Ascenso Moderado",
    currentAvgPriceUsd: 1000, projected3yrGrowthPct: 18, projected5yrGrowthPct: 32, annualAppreciationPct: 5.8,
    attractivenessScore: 70, attractivenessTrend: "ascenso",
    catalysts: [
      "Spillover de Palermo y Norte: familias buscan alternativa más accesible",
      "Ambiente tranquilo con parques: alta demanda familiar",
    ],
    risks: [
      "Menor densidad de servicios vs zonas premium adyacentes",
      "Escasa oferta STR: rentabilidad turística limitada",
    ],
    projects: [
      { name: "Urbanización Los Hamacas Reserve", type: "residencial", description: "400 casas en condominio cerrado con parque central de 3 hectáreas, senderos y área de juegos. Orientado a familias de clase media-alta.", expectedCompletion: "Q1 2027", valueImpact: "moderado", impactPct: 7, status: "aprobado" },
    ],
    investorNote: "Hamacas es una zona de crecimiento tranquilo y estable, ideal para inversión tradicional familiar. No tiene el upside espectacular de Palermo o Santos Dumont, pero ofrece baja volatilidad y demanda predecible.",
  },
  radial_26: {
    zoneId: "radial_26", outlook: "positivo", outlookLabel: "Positivo — Corredor en Expansión",
    currentAvgPriceUsd: 1000, projected3yrGrowthPct: 20, projected5yrGrowthPct: 36, annualAppreciationPct: 6.5,
    attractivenessScore: 73, attractivenessTrend: "ascenso",
    catalysts: [
      "Eje gastronómico y cultural en desarrollo rápido",
      "Profesionales jóvenes buscando precios accesibles cerca del centro",
      "Conectividad vial a Equipetrol en 10 minutos",
    ],
    risks: [
      "Tráfico intenso en horas pico limita calidad de vida percibida",
    ],
    projects: [
      { name: "Corredor Gastronómico Radial 26", type: "comercial", description: "Plan de desarrollo comercial de 2 km de eje gastronómico con restaurantes, bares y locales de entretenimiento. Modelo exitoso replicado de la Radial 17.", expectedCompletion: "Q3 2026", valueImpact: "moderado", impactPct: 8, status: "en_construccion" },
      { name: "Edificio Residencial Radial 26 Tower", type: "residencial", description: "Torre residencial de 18 pisos con 95 departamentos de 65-110 m². Primera torre de altura en la zona, eleva el perfil inmobiliario.", expectedCompletion: "Q4 2026", valueImpact: "moderado", impactPct: 6, status: "en_construccion" },
    ],
    investorNote: "Radial 26 sigue el patrón de Palermo hace 3 años: jóvenes profesionales descubren la zona por precios accesibles, llegan restaurantes de moda y el valor sube. Timing favorable para entrar ahora.",
  },
  "paragüitas": {
    zoneId: "paragüitas", outlook: "positivo", outlookLabel: "Positivo — Zona Establecida",
    currentAvgPriceUsd: 1300, projected3yrGrowthPct: 20, projected5yrGrowthPct: 35, annualAppreciationPct: 6.5,
    attractivenessScore: 76, attractivenessTrend: "ascenso",
    catalysts: [
      "Residentes de alta calidad y vecindario tranquilo consolidan el perfil",
      "Proximidad a Sirari eleva perfil percibido",
    ],
    risks: [
      "Menor dinámica de mercado que zonas más activas",
    ],
    projects: [
      { name: "Shopping Center Paragüitas Plaza", type: "comercial", description: "Centro comercial de 18,000 m² con supermercado, banco, gimnasio y 45 locales comerciales. Primera ancla comercial de la zona.", expectedCompletion: "Q2 2027", valueImpact: "alto", impactPct: 9, status: "aprobado" },
    ],
    investorNote: "Paragüitas es sólida y estable. El Shopping Center Paragüitas Plaza será el primer ancla comercial de la zona, un catalizador probado de revalorización inmobiliaria (+9% en zonas similares de SCZ). Buen perfil para inversión tradicional de largo plazo.",
  },
  remanso: {
    zoneId: "remanso", outlook: "moderado", outlookLabel: "Moderado — Tranquilo y Familiar",
    currentAvgPriceUsd: 1100, projected3yrGrowthPct: 16, projected5yrGrowthPct: 28, annualAppreciationPct: 5.1,
    attractivenessScore: 67, attractivenessTrend: "estable",
    catalysts: [
      "Alta demanda familiar por seguridad y tranquilidad",
      "Urbanizaciones cerradas con alta calidad de convivencia",
    ],
    risks: [
      "Menor liquidez: menor volumen de transacciones que zonas activas",
      "Escasa oferta STR por perfil residencial",
    ],
    projects: [
      { name: "Urbanización Remanso Park — Nueva Etapa", type: "residencial", description: "80 casas adicionales en el condominio cerrado Remanso Park con piscina, gimnasio y parque arbolado. Mantiene el perfil exclusivo y tranquilo de la zona.", expectedCompletion: "Q3 2026", valueImpact: "moderado", impactPct: 5, status: "aprobado" },
    ],
    investorNote: "Remanso es para el inversor conservador orientado a alquiler familiar de largo plazo con mínima gestión. Bajo riesgo, rendimiento modesto, perfil de propietarios-ocupantes estable.",
  },
};

export function setZoneDevelopments(list: ZoneDevelopmentProfile[]) {
  for (const k of Object.keys(ZONE_DEVELOPMENTS)) delete ZONE_DEVELOPMENTS[k];
  for (const d of list) ZONE_DEVELOPMENTS[d.zoneId] = d;
}

export function getZonesByAttractiveness(): ZoneDevelopmentProfile[] {
  return Object.values(ZONE_DEVELOPMENTS).sort((a, b) => b.attractivenessScore - a.attractivenessScore);
}

export function getZonesByGrowthPotential(): ZoneDevelopmentProfile[] {
  return Object.values(ZONE_DEVELOPMENTS).sort((a, b) => b.projected5yrGrowthPct - a.projected5yrGrowthPct);
}

export function getTopEmergingZones(limit = 5): ZoneDevelopmentProfile[] {
  return Object.values(ZONE_DEVELOPMENTS)
    .filter(z => z.attractivenessTrend === "fuerte_ascenso" || z.attractivenessTrend === "ascenso")
    .sort((a, b) => b.attractivenessScore - a.attractivenessScore)
    .slice(0, limit);
}
