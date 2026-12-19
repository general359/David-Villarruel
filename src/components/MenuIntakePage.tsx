import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface MenuIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToJourney?: (params: { name: string; business: string; email: string }) => void;
}

const MENU_CONFIG: BrickIntakeConfig = {
  kind: 'menu',
  collectionName: 'menuIntakes',
  idPrefix: 'menu02',
  draftKeyPrefix: 'sorted_menu_draft_v1_',
  webhookEvent: 'menu_02_intake',
  headerTagEn: '02. Menu Intake',
  headerTagEs: '02. Menú',
  blockKickerEn: 'Block 1: Identity · Private Client Worksheet',
  blockKickerEs: 'Bloque 1: Identidad · Hoja Privada de Cliente',
  titleEn: '02. Menu',
  titleEs: '02. Menú',
  introEn:
    'Answer in plain English—bullet points are great. We will turn your raw answers into a 1-page Good / Better / Best fixed-scope menu, an 80/20 kill list, and tight scope-creep fences.',
  introEs:
    'Responde con tus propias palabras—viñetas sencillas funcionan perfecto. Convertiremos tus respuestas en un menú escalonado Bueno / Mejor / Óptimo de 1 página, lista de eliminación 80/20 y cercos contra trabajo extra sin pago.',
  submitLabelEn: 'Lock In 02. Menu & Build Sheet',
  submitLabelEs: 'Guardar 02. Menú y Generar Hoja',
  generatingLabelEn: 'Generating Productized Tiered Menu & Scope Fences...',
  generatingLabelEs: 'Generando Menú Escalonado y Cercos de Alcance...',
  lockedBannerEn: '02. Menu Intake Locked In',
  lockedBannerEs: '02. Menú Guardado',
  successHeadlineEn: "You're all set—your automated 02. Menu sheet is ready below.",
  successHeadlineEs: 'Listo—tu hoja automatizada de 02. Menú está lista abajo.',
  successSubEn:
    'Review your Good / Better / Best fixed-scope packages, high-ticket decoy anchor, recurring offer, and 80/20 kill list below—ready to print, download, or email.',
  successSubEs:
    'Revisa tus paquetes Bueno / Mejor / Óptimo de alcance fijo, ancla decoy de alto valor, oferta recurrente y lista de eliminación 80/20 abajo—lista para imprimir, descargar o enviar.',
  questions: [
    {
      field: 'q1KeepServices',
      kickerEn: 'Q1 · Repeatable Core Services',
      kickerEs: 'P1 · Servicios Repetibles Principales',
      questionEn:
        'What are the top 2–4 repeatable services you want to package into clean, fixed-scope menu items?',
      questionEs:
        '¿Cuáles son los 2 a 4 servicios repetibles principales que quieres empaquetar en opciones claras de alcance fijo?',
      placeholderEn:
        'e.g., Full wedding craft cocktail bar (4 hrs), corporate mixer bar (3 hrs), full interior + exterior auto detail, kitchen cabinet 2K spray refinishing.',
      placeholderEs:
        'Ej.: Barra completa artesanal para bodas (4 hrs), barra corporativa (3 hrs), detallado interior + exterior completo, restauración de gabinetes de cocina.',
      errorEn: 'List your top repeatable services to package.',
      errorEs: 'Enumera tus servicios repetibles principales para empaquetar.',
    },
    {
      field: 'q2KillList',
      kickerEn: 'Q2 · 80/20 Kill List (Low-Margin Custom Tasks)',
      kickerEs: 'P2 · Lista de Eliminación 80/20 (Trabajos de Bajo Margen)',
      questionEn:
        'Which one-off custom requests, tiny nuisance jobs, or low-margin favors need to be officially cut from your menu?',
      questionEs:
        '¿Qué pedidos personalizados sueltos, trabajos pequeños desgastantes o favores de bajo margen debes eliminar oficialmente de tu menú?',
      placeholderEn:
        'e.g., Custom 12-drink bespoke menus for small budgets, $60 express wash-and-vacs, single drywall patch calls, one-off advice calls.',
      placeholderEs:
        'Ej.: Menús personalizados de 12 tragos para presupuestos bajos, lavados exprés de $60, parches pequeños aislados, llamadas sueltas sin paquete.',
      errorEn: 'List the low-margin custom tasks you want to eliminate.',
      errorEs: 'Enumera los trabajos de bajo margen que quieres eliminar.',
    },
    {
      field: 'q3TierIdeas',
      kickerEn: 'Q3 · Good / Better / Best Scope Differences',
      kickerEs: 'P3 · Diferencias Entre Bueno / Mejor / Óptimo',
      questionEn:
        'How should your entry (Good), core recommended (Better), and turnkey flagship (Best) tiers differ in deliverables, time, or convenience?',
      questionEs:
        '¿En qué deben diferenciarse tu paquete inicial (Bueno), tu opción recomendada (Mejor) y tu paquete llave en mano (Óptimo) en entregables, tiempo o conveniencia?',
      placeholderEn:
        'e.g., Good: beer/wine + 1 signature cocktail. Better: full bar + 2 signature cocktails + custom menu sign + setup/teardown. Best: 2 bartenders, 3 cocktails, mocktail bar, smoked garnishes, late-night espresso martinis.',
      placeholderEs:
        'Ej.: Bueno: cerveza/vino + 1 cóctel firma. Mejor: barra completa + 2 cócteles firma + menú impreso + montaje/limpieza. Óptimo: 2 bartenders, 3 cócteles, mocktails y estación VIP.',
      errorEn: 'Outline how your Good, Better, and Best tiers should differ.',
      errorEs: 'Describe cómo deben diferenciarse tus niveles Bueno, Mejor y Óptimo.',
    },
    {
      field: 'q4ScopeCreepFences',
      kickerEn: 'Q4 · Scope-Creep Fences (Unpaid Extras to Block)',
      kickerEs: 'P4 · Cercos de Alcance (Extras Sin Pago a Bloquear)',
      questionEn:
        'What unpaid extras or "while you are here..." requests keep sneaking into jobs and killing your margin?',
      questionEs:
        '¿Qué extras sin pago o pedidos de "ya que estás aquí..." se cuelan constantemente en tus trabajos y destruyen tu margen?',
      placeholderEn:
        'e.g., Extending bar service 90 extra minutes last-minute, adding 40 extra guests day-of, pet hair/mold removal on standard details, painting extra closets or trim.',
      placeholderEs:
        'Ej.: Extender el servicio 90 minutos sin aviso, sumar 40 invitados el mismo día, quitar pelo extremo de mascota en lavado básico, pintar clósets extra gratis.',
      errorEn: 'Share the most common unpaid extras you need to fence out.',
      errorEs: 'Comparte los extras sin pago más comunes que necesitas bloquear.',
      highlightBorder: true,
    },
    {
      field: 'q5DecoyAndRecurring',
      kickerEn: 'Q5 · High-Ticket Decoy Anchor & Recurring Offer',
      kickerEs: 'P5 · Ancla Decoy de Alto Valor y Oferta Recurrente',
      questionEn:
        'What could your ultra-premium bespoke anchor offer look like, and what recurring/maintenance plan could turn one-time clients into repeat revenue?',
      questionEs:
        '¿Cómo se vería tu paquete ultra-premium a la medida (ancla de precio) y qué plan recurrente o de mantenimiento convertiría clientes únicos en ingreso repetible?',
      placeholderEn:
        'e.g., Decoy: Full weekend wedding hospitality buyout starting at $6,500. Recurring: Quarterly corporate mixer retainer or $180/mo driveway maintenance wash club.',
      placeholderEs:
        'Ej.: Ancla: Experiencia VIP de fin de semana completo desde $6,500. Recurrente: Retainer trimestral corporativo o club mensual de mantenimiento de $180/mes.',
      errorEn: 'Share an idea for your high-ticket anchor and recurring offer.',
      errorEs: 'Comparte una idea para tu ancla de alto valor y oferta recurrente.',
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 2: Curate',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 2: Experiencia',
    titleEn: 'Continue to 03. Journey',
    titleEs: 'Continuar a 03. Recorrido',
    descEn:
      'Your name, business, and email carry over automatically. Map your 4-stage client journey and "What to Expect" sheet so clients show up prepared and stop chasing updates.',
    descEs:
      'Tu nombre, negocio y correo se transfieren automáticamente. Diseña tu recorrido en 4 etapas y el mapa "Qué Esperar" para que el cliente llegue preparado.',
    ctaEn: 'Continue to 03. Journey',
    ctaEs: 'Ir a 03. Recorrido',
  },
};

export function MenuIntakePage({
  initialParams,
  onReturnHome,
  onContinueToJourney,
}: MenuIntakePageProps) {
  return (
    <BrickIntakeShell
      config={MENU_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToJourney}
    />
  );
}
