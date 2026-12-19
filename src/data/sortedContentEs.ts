import { BUNDLE_MAP } from '../config/bundles';
import type {
  CoreValueItem,
  LaunchpadIndustryPreset,
  LaunchpadQuestion,
  OperatorTrack,
  PricingTier,
  SpiralBlock,
  SpiralBrick,
} from './sortedContent';

export const LAUNCHPAD_INDUSTRY_PRESETS_ES: {
  id: LaunchpadIndustryPreset;
  label: string;
  sampleTrade: string;
}[] = [
  { id: 'mixed', label: 'Todos los Servicios', sampleTrade: '' },
  {
    id: 'bartending',
    label: 'Bartending Privado y Eventos',
    sampleTrade: 'Bartending Privado / Barra Móvil',
  },
  {
    id: 'beauty',
    label: 'Pestañas, Cabello y Estética',
    sampleTrade: 'Estudio de Pestañas y Belleza Nupcial',
  },
  { id: 'detailing', label: 'Detallado Automotriz Móvil', sampleTrade: 'Detallado Móvil de Autos' },
  {
    id: 'creative',
    label: 'Fotografía y Creativos',
    sampleTrade: 'Fotografía de Eventos y Marca',
  },
  {
    id: 'coaching',
    label: 'Coach / Consultor Independiente',
    sampleTrade: 'Coaching Ejecutivo / Profesional',
  },
  {
    id: 'cleaning',
    label: 'Limpieza y Mantenimiento',
    sampleTrade: 'Limpieza Residencial y Comercial',
  },
  {
    id: 'trades',
    label: 'Oficios y Contratistas',
    sampleTrade: 'Pintura / Pisos / Remodelación',
  },
];

export const CLIENT_STRESS_QUOTES_ES = [
  '“Trabajo 60 horas a la semana y reviso mi cuenta el viernes esperando haber ganado dinero.”',
  '“Estoy agotado de cotizar cada trabajo desde cero y lidiar con cambios que nadie paga.”',
  '“Termino haciendo cotizaciones y papeles a las 11:00 PM porque todo vive en mi cabeza.”',
];

export const OPERATOR_TRACKS_ES: OperatorTrack[] = [
  {
    id: 'independent',
    index: 'Ruta 01 · ~75% de Clientes',
    title: 'Proveedores Independientes y Profesionales Solos',
    audience: 'Operadores Solos y Equipos de 1–2 Ayudantes',
    examples:
      'Bartenders privados y mixólogos de eventos, especialistas en pestañas/belleza, detalladores móviles, fotógrafos, coaches/consultores, servicios de limpieza, entrenadores y oficios independientes',
    problemTitle: 'Dónde se Fuga el Margen Hoy',
    problems: [
      'Agotamiento por cotizar cada mensaje desde cero y que los clientes desaparezcan',
      'Trabajo extra sin cobrar y cero límites por escrito ni anticipos claros',
      'Dinero personal y del negocio mezclados—adivinando cuánto realmente ganas',
      'Decir que sí a clientes de bajo margen y alto estrés solo para mantener agenda llena',
    ],
    outcomeTitle: 'Activos Operativos Terminados',
    outcomes: [
      'Menú estandarizado Bueno / Mejor / Superior con límites de alcance claros (02. Menú)',
      'Hoja de Cotización Rápida en 60 segundos y guiones de filtro en 15 segundos (05. Precios, 06. Conexión)',
      'Separación legal/bancaria y auditoría de seguro GL/Licor/E&O con aliados locales (07. Protección)',
      'Reglas claras de cliente ideal para cobrar tarifa completa sin descuentos (01. Posicionamiento)',
    ],
    recommendedPath: 'Motor de Margen y Cotización ($795) o Negocio Llave en Mano ($1,495)',
  },
  {
    id: 'tradeshops',
    index: 'Ruta 02 · ~25% de Clientes',
    title: 'Talleres y Negocios de Oficios ($500k–$2M)',
    audience: '2–3 Cuadrillas y Líderes de Campo',
    examples:
      'Pisos, remodelación residencial, pintura, HVAC, limpieza comercial, flotillas de detallado móvil y contratistas especializados',
    problemTitle: 'Dónde se Estanca el Crecimiento Hoy',
    problems: [
      'Catálogo inflado en QuickBooks y presupuestos inconsistentes entre trabajos',
      'Fugas de margen en preparación compleja, urgencias y cambios sin documentar',
      'Conocimiento atrapado en la cabeza del dueño—haciendo papeles a las 11:00 PM',
      'Decisiones según el saldo del banco sin visibilidad semanal de rentabilidad real',
    ],
    outcomeTitle: 'Activos Operativos Terminados',
    outcomes: [
      'Motor de precios en QBO (6 Base + A la Carta) con recargos de complejidad 50% / 75% / 100% (05. Precios)',
      'Checklists laminados de 3 fases: Carga, Ritmo de Ejecución y Cierre de Calidad (04. Sistemas)',
      'Guía de Campo Día Uno para que las cuadrillas entreguen tu estándar sin supervisión constante (04. Sistemas)',
      'Tablero Financiero Adaptativo de 3 Lentes conectado a QBO y a tu contador/CPA (08. Tablero)',
    ],
    recommendedPath: 'Sprint de Escalamiento Comercial B2B ($2,495) o GM Fraccional en Sitio ($5,500+)',
  },
];

export const DISQUALIFIER_LIST_ES = [
  'Tiendas de e-commerce o dropshipping',
  'Startups de software o tecnología financiadas por capital de riesgo',
  'Redes de mercadeo o esquemas multinivel (MLM)',
  'Quien busque fórmulas mágicas de ingreso pasivo o coaching por hora',
];

export const SPIRAL_CENTER_ES = {
  id: 'launchpad',
  zoneLabel: 'Centro · Inicio Obligatorio',
  name: 'Launchpad',
  price: '$195 Tarifa Fija · 1–2 Días Hábiles',
  summary:
    'Punto de partida obligatorio antes de construir un solo activo. Extraemos tu operación real en español claro, detectamos tus 1–2 fugas en Zona Roja dentro de los 4 Bloques y te recetamos solo las piezas que necesitas.',
  deliverable:
    'Hoja de Ruta Diagnóstica de 1 Página, Análisis de Zona Roja y Prescripción de Paquete (100% acreditable a cualquier paquete en 7 días).',
};

export const SPIRAL_OUTER_ES = {
  id: 'horizon',
  zoneLabel: 'Anillo Exterior · Cierre de Graduación Incluido',
  name: 'Horizonte',
  price: 'Incluido en Cada Paquete',
  summary:
    'Lo completamos en los últimos 15 minutos de cada paquete para que tus sistemas perduren después de nuestro trabajo. Te gradúas con números exactos de capacidad y contratación.',
  deliverable:
    'Plan de Capacidad y Contratación a 12 Meses, acceso permanente VIP a la red de aliados Sorted Alumni y ciclo de reciprocidad.',
};

export const SPIRAL_BLOCKS_ES: SpiralBlock[] = [
  {
    id: 'identity',
    ringNumber: 1,
    name: 'Identidad',
    label: 'Bloque 1: Identidad',
    roleLabel: 'Interno · Quién eres y qué ofreces',
    summary:
      'Define a quién atiendes, a quién rechazas y qué paquetes ofreces antes de poner un solo precio.',
    soloRedZone: true,
    tradeRedZone: false,
    soloLeakNote:
      'Zona Roja común (Independiente): Decir sí a todo pedido a la medida—como menús de cócteles únicos, retoques baratos o llamadas sueltas—roba horas y atrae regateo.',
    tradeLeakNote:
      'Revisión Taller: Define con precisión el enfoque residencial vs. comercial y estandariza alcances repetibles antes de cotizar.',
  },
  {
    id: 'curate',
    ringNumber: 2,
    name: 'Experiencia',
    label: 'Bloque 2: Experiencia',
    roleLabel: 'Interno · Cómo te viven tus clientes y cómo entregas siempre',
    summary:
      'Mapea cada paso desde la reserva hasta el cierre y saca tu calidad de tu cabeza hacia checklists laminados.',
    soloRedZone: false,
    tradeRedZone: true,
    soloLeakNote:
      'Estabilidad Independiente: Cambia mensajes sueltos y olvidos de preparación por un mapa claro de expectativas y lista de carga.',
    tradeLeakNote:
      'Zona Roja común (Taller): La calidad depende de que el dueño esté encima; el equipo salta pasos, los retrabajos comen el margen y la oficina se alarga hasta las 11:00 PM.',
  },
  {
    id: 'cashflow',
    ringNumber: 3,
    name: 'Flujo de Caja',
    label: 'Bloque 3: Flujo de Caja',
    roleLabel: 'Precios Internos → Ventas Externas',
    summary:
      'Costea cada ingrediente al centavo primero y luego despliega guiones claros para que cada nuevo cliente escale utilidad, no desgaste.',
    soloRedZone: true,
    tradeRedZone: true,
    soloLeakNote:
      'Zona Roja común (Independiente): Cotizar al tanteo ignora horas de preparación, traslado y seguro—y tardar en responder hace que los buenos prospectos desaparezcan.',
    tradeLeakNote:
      'Zona Roja común (Taller): Listas desordenadas en QuickBooks y complejidad sin recargo empujan el margen bruto por debajo del 35%.',
  },
  {
    id: 'ownership',
    ringNumber: 4,
    name: 'Propiedad',
    label: 'Bloque 4: Propiedad',
    roleLabel: 'Protección y Control',
    summary:
      'Activa protección legal, bancaria y de seguros temprano en paralelo, y dirige cada semana con un tablero simple.',
    soloRedZone: false,
    tradeRedZone: false,
    soloLeakNote:
      'Protección en Paralelo: Separa cuentas personales y de negocio desde el inicio y cubre vacíos de seguro GL/Licor/E&O con aliados verificados.',
    tradeLeakNote:
      'Control Ejecutivo: Sustituye el revisar el saldo el viernes por un Tablero de 3 Lentes conectado con QBO y tu CPA.',
  },
];

export const SPIRAL_BRICKS_ES: SpiralBrick[] = [
  {
    id: 'brick-01',
    number: '01',
    blockId: 'identity',
    blockLabel: 'Bloque 1: Identidad',
    role: 'Internal',
    title: '01. Posicionamiento',
    hook: 'Define tu servicio más rentable, perfila a tus clientes ideales y pon una frontera firme contra clientes problema.',
    deliverable:
      'Carta de Posicionamiento de 1 Página, Tabla de Promesa X → Y, Matriz de Qué Hacemos / Qué No Hacemos y Filtro Imprimible de 5 Banderas Rojas.',
    problemSolved:
      'Te saca de la guerra de precios y filtra a los clientes difíciles antes de que entren a tu agenda.',
    bundles: ['Motor de Margen y Cotización', 'Negocio Llave en Mano', 'Pieza Individual ($250)'],
  },
  {
    id: 'brick-02',
    number: '02',
    blockId: 'identity',
    blockLabel: 'Bloque 1: Identidad',
    role: 'Internal',
    title: '02. Menú',
    hook: 'Convierte cotizaciones personalizadas en paquetes Bueno / Mejor / Superior con límites claros—antes de tocar precios.',
    deliverable:
      'Lista de Eliminación 80/20, Menú Bueno / Mejor / Superior con Límites de Alcance, Paquete Ancla a Medida y Oferta Recurrente B2B.',
    problemSolved:
      'Elimina el desgaste de cotizar desde cero y el trabajo extra gratis al hacer que el cliente elija entre niveles claros.',
    bundles: [
      'Motor de Margen y Cotización',
      'Negocio Llave en Mano',
      'Sprint Comercial B2B',
      'Pieza Individual ($250)',
    ],
  },
  {
    id: 'brick-03',
    number: '03',
    blockId: 'curate',
    blockLabel: 'Bloque 2: Experiencia',
    role: 'Internal',
    title: '03. Recorrido',
    hook: 'Ordena cada paso desde el anticipo hasta el cierre para que tus clientes se sientan atendidos sin perseguirte por mensajes.',
    deliverable:
      'Plano de 4 Etapas del Servicio (Reserva → Preparación → Entrega → Cierre) + PDF de Mapa de Expectativas para el Cliente.',
    problemSolved:
      'Elimina olvidos, clientes sin preparación, anticipos perdidos y cadenas interminables de mensajes.',
    bundles: ['Negocio Llave en Mano', 'Pieza Individual ($250)'],
  },
  {
    id: 'brick-04',
    number: '04',
    blockId: 'curate',
    blockLabel: 'Bloque 2: Experiencia',
    role: 'Internal',
    title: '04. Sistemas',
    hook: 'Saca tu estándar de calidad de tu cabeza hacia checklists laminados de alto contraste que cualquier ayudante o cuadrilla puede seguir.',
    deliverable:
      'Checklists Laminados de 3 Fases (Carga/Preparación, Ritmo de Entrega, Control Final) + Guía de Campo Día Uno para Nuevas Contrataciones.',
    problemSolved:
      'Elimina retrabajos y permite que ayudantes o cuadrillas entreguen tu estándar 10/10 sin supervisión constante.',
    bundles: [
      'Motor de Margen y Cotización',
      'Negocio Llave en Mano',
      'Sprint Comercial B2B',
      'Pieza Individual ($250)',
    ],
  },
  {
    id: 'brick-05',
    number: '05',
    blockId: 'cashflow',
    blockLabel: 'Bloque 3: Flujo de Caja',
    role: 'Internal',
    title: '05. Precios',
    hook: 'Costea cada ingrediente, hora de preparación y recargo de complejidad para cotizar en 60 segundos protegiendo 50%+ de margen bruto.',
    deliverable:
      'Matriz QBO 6 Base + A la Carta (con Auditoría de 5 Filtros B2B), Recargos 50%/75%/100%, Mínimo de Rechazo y Hoja Laminada de Cotización Rápida.',
    problemSolved:
      'Sustituye los cálculos al tanteo y el desorden en QuickBooks por márgenes matemáticamente protegidos en cada trabajo.',
    bundles: [
      'Motor de Margen y Cotización',
      'Negocio Llave en Mano',
      'Sprint Comercial B2B',
      'Pieza Individual ($250)',
    ],
  },
  {
    id: 'brick-06',
    number: '06',
    blockId: 'cashflow',
    blockLabel: 'Bloque 3: Flujo de Caja',
    role: 'External',
    title: '06. Conexión',
    hook: 'Responde consultas en 15 segundos y defiende tu precio completo con calma usando guiones consultivos palabra por palabra.',
    deliverable:
      'Manual Consultivo de Ventas de 4 Fases, Respuestas Rápidas de 15 Segundos para SMS/WhatsApp y Tarjetas de Respuesta a Objeciones de Precio.',
    problemSolved:
      'Detiene el que te dejen en visto y los descuentos por pánico—llevando a clientes serios directo al anticipo.',
    bundles: ['Negocio Llave en Mano', 'Pieza Individual ($250)'],
  },
  {
    id: 'brick-07',
    number: '07',
    blockId: 'ownership',
    blockLabel: 'Bloque 4: Propiedad',
    role: 'Parallel Protection',
    title: '07. Protección',
    hook: 'Se activa temprano en paralelo tras Launchpad o 01. Posicionamiento para que trámites legales, bancarios y de seguro nunca frenen tu avance.',
    deliverable:
      'Checklist de LLC/DBA y Separación Bancaria Profit First, Auditoría de Seguro GL / Licor / E&O y Presentaciones Directas a Aliados Locales.',
    problemSolved:
      'Protege tu patrimonio personal y ahorra semanas al avanzar con abogado, corredor de seguros y CPA en paralelo a los Bloques 1–3.',
    bundles: ['Negocio Llave en Mano', 'Pieza Individual ($250)'],
  },
  {
    id: 'brick-08',
    number: '08',
    blockId: 'ownership',
    blockLabel: 'Bloque 4: Propiedad',
    role: 'Internal',
    title: '08. Tablero',
    hook: 'Cambia la ansiedad de revisar el banco el viernes por un pulso semanal de 15 minutos con tu margen real, cierres y flujo de caja.',
    deliverable:
      'Tablero Semanal de 3–5 Métricas (Independiente) o Tablero Financiero Adaptativo de 3 Lentes (Caja, Margen y Utilización) + Entrega QBO/CPA.',
    problemSolved:
      'Te da claridad semanal real para decidir sobre precios, contrataciones y efectivo con datos en lugar de corazonadas.',
    bundles: ['Negocio Llave en Mano', 'Sprint Comercial B2B', 'Pieza Individual ($250)'],
  },
];

export const DELIVERABLE_PREVIEWS_ES = [
  {
    id: 'roadmap',
    tabLabel: 'Hoja de Ruta Launchpad',
    brickTag: 'Entrega de Launchpad · En 1–2 Días Hábiles',
    title: 'Hoja de Ruta Diagnóstica Espiral (1 Página)',
    caption:
      'Todo proceso inicia con una hoja clara que aísla tus 1–2 fugas en Zona Roja antes de invertir un dólar en construcción.',
    rows: [
      { label: 'Perfil del Cliente', value: 'Mixóloga de Eventos Independiente · $140k/año · Prospectos que desaparecen' },
      { label: 'Zona Roja #1 (Bloque 1 · 02. Menú)', value: 'Sin paquetes estándar; cada menú a medida toma 45 min por consulta' },
      { label: 'Zona Roja #2 (Bloque 3 · 05. Precios)', value: 'Sin mínimos de traslado/montaje ni costo de seguro de licor $2M en tarifas' },
      { label: 'Disparo Paralelo (07. Protección)', value: 'Presentación inmediata con corredor de seguro de licor + cuentas Profit First' },
      { label: 'Paquete Recetado', value: 'Motor de Margen y Cotización ($795) — $195 de Launchpad acreditados al 100%' },
    ],
  },
  {
    id: 'quick-quote',
    tabLabel: 'Hoja Cotización 60 Seg',
    brickTag: 'Entrega 02. Menú y 05. Precios · Tarjeta Laminada',
    title: 'Matriz de Cotización Rápida en 60 Segundos',
    caption:
      'Deja de perder prospectos por tardar 3 días en cotizar. Cotiza Bueno / Mejor / Superior con multiplicadores de complejidad al instante.',
    rows: [
      { label: 'Mínimo de Rechazo', value: '$450 reserva mínima · 50% de anticipo no reembolsable para apartar fecha' },
      { label: 'BUENO · Servicio Estándar', value: 'Alcance base únicamente · Límite estricto de 2 líneas · Tarifa base (1.0x)' },
      { label: 'MEJOR · Paquete Firma (Objetivo)', value: 'Preparación completa, acabado firma y limpieza · 54% margen bruto · (1.45x)' },
      { label: 'SUPERIOR · Llave en Mano', value: 'Agenda prioritaria, extras clave y cero estrés para el cliente · (2.1x)' },
      { label: 'Multiplicadores de Complejidad', value: '+50% urgencia (<72h) · +75% preparación pesada · +100% fuera de horario' },
    ],
  },
  {
    id: 'hire-checklist',
    tabLabel: 'Checklist Laminado Día Uno',
    brickTag: 'Entrega 04. Sistemas · SOP Resistente al Agua',
    title: 'Estándar de Ejecución en 3 Fases y Guía Día Uno',
    caption:
      'Diseñado en tipografía de alto contraste lista para laminar en camioneta, maleta de eventos o estación de estudio.',
    rows: [
      { label: 'Fase 1 · Carga / Preparación', value: 'Verificación de 12 puntos · Cero consumibles faltantes antes de salir' },
      { label: 'Fase 2 · Llegada y Ritmo', value: 'Aviso 15 min antes · Confirmación de alcance · Protección del espacio' },
      { label: 'Fase 3 · Control Final y Salida', value: 'Recorrido de aprobación · Fotos de respaldo · Espacio más limpio que al llegar' },
      { label: 'Cierre y Reseña', value: 'Cobro del 50% restante en sitio · Envío inmediato de enlace para reseña y referidos' },
    ],
  },
];

export const CORE_VALUES_ES: CoreValueItem[] = [
  {
    number: '01',
    title: 'Claridad',
    statement:
      'Cortar el caos operativo diario con diagnósticos directos y hojas de ruta simples para que cada dueño sepa siempre cuál es su siguiente paso correcto.',
  },
  {
    number: '02',
    title: 'Buena Administración',
    statement:
      'Respetar el tiempo, el margen ganado con esfuerzo y el sustento del operador, sustituyendo las suposiciones por precios disciplinados y sistemas repetibles.',
  },
  {
    number: '03',
    title: 'Servicio',
    statement:
      'Medir el éxito por cuánto elevamos a operadores independientes—liberándolos para construir negocios estables que respalden a sus familias, equipos y comunidades.',
  },
];

export const PRICING_TIERS_ES: PricingTier[] = [
  {
    id: 'profit-quoting',
    tierLabel: 'Nivel 2 · Mejor',
    name: BUNDLE_MAP['profit-quoting'].nameEs,
    price: BUNDLE_MAP['profit-quoting'].price,
    turnaround: '5–7 días hábiles · Tarifa fija única',
    audience: 'Para Operadores Solos con Fugas de Margen',
    bricksIncluded: BUNDLE_MAP['profit-quoting'].bricksIncludedEs,
    highlights: [
      '01. Posicionamiento — Carta Estratégica y Filtro de Banderas Rojas',
      '02. Menú — Paquetes Bueno / Mejor / Superior con Límites de Alcance',
      '04. Sistemas — Checklists Laminados de 3 Fases y Guía Día Uno',
      '05. Precios — Matriz ABC y Hoja de Cotización Rápida en 60 Segundos',
      'Horizonte — Plan de Capacidad y Contratación a 12 Meses',
    ],
  },
  {
    id: 'business-in-a-box',
    tierLabel: 'Nivel 3 · Superior · Más Popular',
    name: BUNDLE_MAP['business-in-a-box'].nameEs,
    price: BUNDLE_MAP['business-in-a-box'].price,
    turnaround: '5–10 días hábiles · Sistema completo terminado',
    audience: 'Sistema Integral para Profesionales Independientes',
    bricksIncluded: BUNDLE_MAP['business-in-a-box'].bricksIncludedEs,
    highlights: [
      'Bloque 1: Identidad — 01. Posicionamiento y 02. Menú',
      'Bloque 2: Experiencia — 03. Recorrido y 04. Sistemas',
      'Bloque 3: Flujo de Caja — 05. Precios y 06. Conexión',
      'Bloque 4: Propiedad — 07. Protección (Aliados VIP) y 08. Tablero',
      'Horizonte — Cierre a 12 Meses + Acceso Permanente a Aliados',
    ],
    featured: true,
  },
  {
    id: 'b2b-scaling',
    tierLabel: 'Talleres y Equipos · 2–3 Cuadrillas',
    name: BUNDLE_MAP['b2b-scaling'].nameEs,
    price: BUNDLE_MAP['b2b-scaling'].price,
    turnaround: '7–10 días hábiles · Para negocios de $500k–$2M',
    audience: 'Para Equipos que Corrigen Desvíos de Margen y Estimación',
    bricksIncluded: BUNDLE_MAP['b2b-scaling'].bricksIncludedEs,
    highlights: [
      '02. Menú — Paquetes Comerciales y Mantenimiento Recurrente B2B',
      '04. Sistemas — Checklists Laminados para Cuadrillas y Guía Día Uno',
      '05. Precios — Auditoría QBO de 5 Filtros y Motor de Precios 6 Base',
      '08. Tablero — Tablero Financiero Adaptativo de 3 Lentes + Entrega CPA',
      'Horizonte — Hoja de Ruta de Capacidad y Contratación a 12 Meses',
    ],
  },
  {
    id: 'fractional-gm',
    tierLabel: 'Ancla Empresarial · Varias Cuadrillas',
    name: BUNDLE_MAP['fractional-gm'].nameEs,
    price: BUNDLE_MAP['fractional-gm'].price,
    turnaround: 'Implementación presencial a la medida',
    audience: 'Construcción Operativa Presencial Multi-Cuadrilla',
    bricksIncluded: BUNDLE_MAP['fractional-gm'].bricksIncludedEs,
    highlights: [
      'Observación directa en campo, estudio y mesa de presupuestos',
      'Arquitectura personalizada de ERP, CRM y costeo en QBO',
      'Capacitación en vivo a supervisores y estimadores',
      'Cadencia ejecutiva de 08. Tablero y alineación total con asesores VIP',
      'Plan Horizonte multi-trimestral de capacidad y liderazgo',
    ],
  },
];

export const PARTNER_ECOSYSTEM_ES = [
  {
    role: 'Abogado de Negocios',
    scope:
      'Creación de LLC / S-Corp, contratos de servicio sólidos, cláusulas de anticipo, derechos de cobro y protección de alcance por escrito.',
  },
  {
    role: 'Corredor de Seguros Comerciales',
    scope:
      'Responsabilidad Civil (GL), auto comercial, cobertura de estudio/herramientas, pólizas de $2M para licor/eventos y auditoría E&O.',
  },
  {
    role: 'CPA / Contador',
    scope:
      'Catálogo limpio en QBO, separación bancaria Profit First, margen por proyecto e impuestos trimestrales sin sorpresas.',
  },
  {
    role: 'Marketing Digital / Web',
    scope:
      'SEO local, Perfil de Negocio en Google y sitios limpios de conversión—activado solo DESPUÉS de que Identidad, Experiencia y Flujo de Caja sostengan margen.',
  },
  {
    role: 'Imprenta Comercial',
    scope:
      'Checklists laminados de uso rudo, tarjetas impermeables de carga, menús laminados de Cotización Rápida y carpetas de cuadrilla.',
  },
];

export const PARTNER_VETTING_STANDARDS_ES = [
  'Atiende activamente a proveedores de servicios independientes y pequeños negocios locales.',
  'Responde a las presentaciones cálidas de clientes Sorted Ventures en un máximo de 24–48 horas hábiles.',
  'Trabaja bajo reciprocidad transparente de mutuo beneficio—cero comisiones ocultas y cero ventas agresivas.',
];

export const LAUNCHPAD_QUESTIONS_ES: LaunchpadQuestion[] = [
  {
    key: 'q1WhoPays',
    number: 'Pregunta 1',
    part: 1,
    title: '¿Quién te paga hoy?',
    prompt:
      'Describe los distintos tipos de personas o empresas que te contratan hoy. ¿Cuáles son tus favoritos y cuáles te dan más dolores de cabeza?',
    placeholder:
      'Ejemplo: Anfitriones corporativos y wedding planners (bartending), novias (pestañas/belleza), profesionales ocupados (detallado/limpieza) o dueños de casa (pintura/oficios). Los favoritos respetan la preparación y pagan anticipo; los difíciles regatean o escriben a medianoche...',
    byIndustry: {
      bartending:
        'Ejemplo: Cumpleaños privados, eventos corporativos y wedding planners. Los eventos corporativos y planners que reservan paquetes completos son favoritos; fiestas caseras que quieren poner sus propios mezcladores y regatean por hora son el mayor dolor de cabeza.',
      beauty:
        'Ejemplo: Clientas fijas de retoque mensual y paquetes de novia. Las clientas que reagendan cada 3 semanas son favoritas; cazadoras de ofertas que cancelan el mismo día o piden descuento son el mayor dolor de cabeza.',
      detailing:
        'Ejemplo: Profesionales ocupados con SUVs familiares y dueños de autos de colección. Los planes mensuales son favoritos; vehículos muy sucios donde el dueño quiere pagar $60 por un lavado rápido son el mayor dolor de cabeza.',
      creative:
        'Ejemplo: Marcas locales, fundadores y parejas de boda. Clientes con paquete mensual que confían en nuestra dirección son favoritos; sesiones baratas que piden cambios infinitos gratis son el mayor dolor de cabeza.',
      coaching:
        'Ejemplo: Gerentes recién promovidos y dueños de pequeños negocios. Clientes de programas de 90 días que ejecutan cada semana son favoritos; llamadas sueltas de $50 para "pedir consejos" son el mayor dolor de cabeza.',
      cleaning:
        'Ejemplo: Casas quincenales recurrentes y consultorios médicos pequeños. Las cuentas comerciales fijas son favoritas; limpiezas únicas de mudanza con sorpresas sin avisar son el mayor dolor de cabeza.',
      trades:
        'Ejemplo: Dueños de casa renovando cocinas/interiores y dos contratistas locales. Los dueños que valoran la preparación limpia son excelentes; cazadores de precio que compran materiales baratos son el mayor dolor de cabeza.',
    },
  },
  {
    key: 'q2WhyPickYou',
    number: 'Pregunta 2',
    part: 1,
    title: '¿Por qué te eligen a ti?',
    prompt: '¿Por qué te contratan tus clientes en lugar del competidor más barato de la zona?',
    placeholder:
      'Ejemplo: Llegamos puntuales, contamos con seguro comercial/de licor completo, dejamos todo impecable, comunicamos con claridad antes de la cita y entregamos un acabado 10/10 siempre...',
    byIndustry: {
      bartending:
        'Ejemplo: Llevamos menús de temporada, seguro de responsabilidad de licor de $2M, montaje y desmontaje impecable para que el anfitrión disfrute su evento.',
      beauty:
        'Ejemplo: Higiene impecable, retención real de más de 3 semanas, estudio tranquilo y citas sin prisas.',
      detailing:
        'Ejemplo: Llevamos nuestra propia agua purificada y energía hasta su casa, nunca saltamos la limpieza profunda interior y terminamos puntuales.',
      creative:
        'Ejemplo: Dirección tranquila en sesión, entrega garantizada en 5 días y licencias comerciales claras sin cargos ocultos.',
      coaching:
        'Ejemplo: Experiencia ejecutiva real sin teoría vacía—cada sesión termina con un plan concreto para la semana.',
      cleaning:
        'Ejemplo: El mismo equipo verificado de 2 personas en cada visita, checklist cuarto por cuarto y seguro completo.',
      trades:
        'Ejemplo: Preparación sin polvo, acabados limpios, cero cargos sorpresa y dejar la casa más limpia de como la encontramos.',
    },
  },
  {
    key: 'q3FindAndBook',
    number: 'Pregunta 3',
    part: 2,
    title: '¿Cómo te encuentran y reservan?',
    prompt:
      'Cuéntanos cómo se entera de ti un desconocido, cómo pide cotización o información y cómo dice que sí. ¿En qué punto suelen dejarte en visto?',
    placeholder:
      'Ejemplo: Mensajes por Instagram (belleza/bartending/fotografía), reseñas en Google (detallado/limpieza) o recomendaciones (coaching/oficios). Preguntan "¿cuánto cuesta?", paso 30 minutos armando una cotización personalizada, la envío 2 días después y la mitad desaparece...',
  },
  {
    key: 'q4Communication',
    number: 'Pregunta 4',
    part: 2,
    title: '¿Cómo te comunicas fuera del servicio?',
    prompt:
      '¿Qué pasa por mensaje de texto, Instagram DM, WhatsApp, correo o llamadas antes, durante y después de terminar el trabajo?',
    placeholder:
      'Ejemplo: Todo está regado entre textos personales, DMs de Instagram y correo—desde confirmar horarios e instrucciones de preparación la noche anterior hasta olvidar pedir reseñas al final...',
  },
  {
    key: 'q5HowPaid',
    number: 'Pregunta 5',
    part: 2,
    title: '¿Cómo cobras?',
    prompt:
      '¿Cobras por hora, por sesión, por invitado/pie cuadrado o paquetes fijos? ¿Pides anticipo al reservar o cobras hasta el final?',
    placeholder:
      'Ejemplo: Casi siempre cotizo al tanteo en mi cabeza o por hora/vehículo/pie cuadrado. A veces pido un pequeño anticipo por Zelle/Venmo y otras veces facturo al final y termino persiguiendo el pago...',
  },
  {
    key: 'q6ToolsAndWork',
    number: 'Pregunta 6',
    part: 3,
    title: '¿Qué herramientas y tareas diarias mantienen abierto tu negocio?',
    prompt:
      '¿Qué equipo, estudio, vehículo, software o tareas administrativas diarias paralizarían tu negocio si se detuvieran?',
    placeholder:
      'Ejemplo: Mi barra móvil, estación de estudio, camioneta de detallado, cámara, calendario de citas, QuickBooks/facturación, compras de insumos y escribir propuestas a las 11:00 PM porque nada está estandarizado...',
  },
  {
    key: 'q7HelpAndMoney',
    number: 'Pregunta 7',
    part: 3,
    title: '¿Quién te ayuda y a dónde se va el dinero?',
    prompt:
      '¿En quién te apoyas (ayudantes, asistentes, subcontratistas, proveedores, asesores) y cuáles son tus mayores gastos mensuales o fugas de efectivo?',
    placeholder:
      'Ejemplo: Un ayudante de fin de semana, asistente parcial, segundo fotógrafo o pequeña cuadrilla, además de proveedores. Las mayores fugas son horas de preparación sin cobrar, compras de último minuto, software duplicado y huecos en la agenda...',
  },
  {
    key: 'q8Goal',
    number: 'Pregunta 8',
    part: 3,
    title: '¿Cuál es tu meta #1 para los próximos 6–12 meses?',
    prompt: '¿Qué estás tratando de construir, lanzar o corregir en este momento?',
    placeholder:
      'Ejemplo: Dejar de cotizar tarde en la noche, asegurar márgenes de 50%+ con paquetes claros, separar las finanzas del negocio correctamente y tener checklists para contratar con confianza o recuperar mis fines de semana...',
  },
];

export const POSITIONING_CUSTOMER_PAINS_ES = [
  'Cobros sorpresa / tarifas ocultas',
  'Incumplimientos o retrasos en tiempos',
  'Desorden o daños a la propiedad',
  'Riesgo legal, de seguridad o responsabilidad',
  'Tener que supervisar o perseguir actualizaciones',
  'Trabajo mal hecho que no dura',
  'Experiencia incómoda o poco profesional',
];

export const POSITIONING_ANTI_AVATAR_FLAGS_ES = [
  'Abre preguntando “¿Cuál es tu precio más barato?”',
  'Te compara con aficionados de Facebook / Craigslist',
  'Quiere aportar sus propios materiales o productos baratos',
  'Se niega a pagar anticipo',
  'Regatea o pide extras gratis fuera de alcance',
  'Escribe o llama a las 11 PM o ignora límites',
  'Espacio sin preparar o señales de riesgo/responsabilidad',
];
