import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface SystemsIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToPricing?: (params: { name: string; business: string; email: string }) => void;
}

const SYSTEMS_CONFIG: BrickIntakeConfig = {
  kind: 'systems',
  collectionName: 'systemsIntakes',
  idPrefix: 'sys04',
  draftKeyPrefix: 'sorted_systems_draft_v1_',
  webhookEvent: 'systems_04_intake',
  headerTagEn: '04. Systems Intake',
  headerTagEs: '04. Sistemas',
  blockKickerEn: 'Block 2: Curate · Private Client Worksheet',
  blockKickerEs: 'Bloque 2: Curar · Hoja Privada de Cliente',
  titleEn: '04. Systems',
  titleEs: '04. Sistemas',
  introEn:
    'Get the exact 10/10 delivery rhythm out of your head and onto a field-ready checklist. Messy notes are welcome—we turn them into a 3-phase SOP and Day-One hire field guide.',
  introEs:
    'Saca de tu cabeza el ritmo exacto de entrega 10/10 y pásalo a una lista lista para campo. Notas sencillas funcionan perfecto—las convertimos en una lista de 3 fases y guía Día Uno.',
  submitLabelEn: 'Lock In 04. Systems & Build Checklist',
  submitLabelEs: 'Guardar 04. Sistemas y Generar Lista',
  generatingLabelEn: 'Generating 3-Phase Operating Checklist & Day-One Field Guide...',
  generatingLabelEs: 'Generando Lista Operativa en 3 Fases y Guía Día Uno...',
  lockedBannerEn: '04. Systems Intake Locked In',
  lockedBannerEs: '04. Sistemas Guardado',
  successHeadlineEn: "You're all set—your automated 04. Systems checklist is ready below.",
  successHeadlineEs: 'Listo—tu lista operativa automatizada de 04. Sistemas está lista abajo.',
  successSubEn:
    'Your 3-phase execution checklist, payment/review closeout trigger, and Day-One hire field guide are formatted for lamination, PDF printing, or crew onboarding.',
  successSubEs:
    'Tu lista de ejecución en 3 fases, protocolo de cierre/reseña y guía de campo Día Uno están listas para imprimir, plastificar o capacitar equipo.',
  questions: [
    {
      field: 'q1TargetService',
      kickerEn: 'Q1 · Core Service to Systematize',
      kickerEs: 'P1 · Servicio Principal a Sistematizar',
      questionEn:
        'Which single flagship service are we building this checklist around, and what does "10/10 done right" look like?',
      questionEs:
        '¿Alrededor de qué servicio principal estamos creando esta lista operativa y cómo se ve un trabajo "10/10 bien hecho"?',
      placeholderEn:
        'e.g., 150-guest wedding craft bar setup (zero line wait, ice stocked all night, spotless venue load-out) or 5-day kitchen cabinet refinishing with zero dust.',
      placeholderEs:
        'Ej.: Barra artesanal para boda de 150 invitados (cero filas, hielo toda la noche, salón impecable al salir) o restauración de gabinetes en 5 días sin polvo.',
      errorEn: 'Specify the core service to systematize.',
      errorEs: 'Indica el servicio principal que deseas sistematizar.',
    },
    {
      field: 'q2LoadoutPrep',
      kickerEn: 'Q2 · Phase 1 — Loadout & Prep',
      kickerEs: 'P2 · Fase 1 — Carga y Preparación',
      questionEn:
        'What tools, consumables, backup supplies, or station/van prep items get forgotten most often and cause costly mid-job scrambles?',
      questionEs:
        '¿Qué herramientas, consumibles, respaldos o preparación de estación/camioneta se olvidan con más frecuencia y causan retrasos costosos?',
      placeholderEn:
        'e.g., Extra ice scoops, backup CO2/mixers, venue COI printout, painter tape + HEPA filter bags, deionized water tank topped off, extra microfiber towels.',
      placeholderEs:
        'Ej.: Pinzas extra para hielo, insumos de respaldo, copia del seguro COI, cinta + bolsas HEPA, tanque de agua purificada lleno, microfibras limpias.',
      errorEn: 'List the loadout and prep items that must be checked before starting.',
      errorEs: 'Enumera los insumos y preparación que deben verificarse antes de salir.',
    },
    {
      field: 'q3DeliveryRhythm',
      kickerEn: 'Q3 · Phase 2 — Arrival, Protection & Battle Rhythm',
      kickerEs: 'P3 · Fase 2 — Llegada, Protección y Ritmo de Entrega',
      questionEn:
        'Walk through your exact step-by-step sequence once you arrive: greeting, site protection, setup, and core execution order.',
      questionEs:
        'Describe paso a paso tu secuencia exacta al llegar: saludo, protección del espacio, montaje y orden de ejecución principal.',
      placeholderEn:
        'e.g., Arrive 90 min early, greet venue captain, lay floor mat, batch syrups & ice wells before doors open, pre-pour welcome drinks 15 min prior, reset bar every 30 min.',
      placeholderEs:
        'Ej.: Llegar 90 min antes, saludar al coordinador, colocar tapete protector, preparar estaciones y hielo antes de abrir puertas, ordenar barra cada 30 min.',
      errorEn: 'Outline your arrival, protection, and execution rhythm.',
      errorEs: 'Describe tu secuencia de llegada, protección y ejecución.',
    },
    {
      field: 'q4FinalQaWalkaway',
      kickerEn: 'Q4 · Phase 3 — Final QA, Photo Proof & Closeout',
      kickerEs: 'P4 · Fase 3 — Control Final, Evidencia Fotográfica y Cierre',
      questionEn:
        'What happens in the final 20 minutes: inspection checkpoints, cleanup, before/after photo proof, final balance collection, and Google review ask?',
      questionEs:
        '¿Qué ocurre en los últimos 20 minutos: puntos de inspección, limpieza, fotos de evidencia, cobro del saldo final y solicitud de reseña en Google?',
      placeholderEn:
        'e.g., Wipe bar footprint + sweep floor, snap 4 clean-site photos, walk host through leftover bottles, confirm final invoice/tip settled, text direct Google review link next morning.',
      placeholderEs:
        'Ej.: Limpiar área de trabajo y piso, tomar 4 fotos finales, recorrer entrega con el cliente, confirmar saldo cobrado y enviar enlace directo de reseña en Google.',
      errorEn: 'Describe your final inspection, cleanup, and payment/review closeout.',
      errorEs: 'Describe tu inspección final, limpieza y cierre de pago y reseña.',
    },
    {
      field: 'q5DayOneHireRules',
      kickerEn: 'Q5 · Non-Negotiable Day-One Hire Standards',
      kickerEs: 'P5 · Estándares Innegociables Para Nuevo Personal (Día Uno)',
      questionEn:
        'If a brand-new helper or crew member shadows you tomorrow, what 4–5 non-negotiable rules must they follow from Day One without excuses?',
      questionEs:
        'Si un ayudante o miembro nuevo se integra mañana, ¿qué 4 o 5 reglas innegociables debe cumplir desde el Día Uno sin excepciones?',
      placeholderEn:
        'e.g., Black uniform pressed & 15 min early, zero phone scrolling on client property, never quote price changes to clients directly, wipe tools before packing, smile and greet every guest.',
      placeholderEs:
        'Ej.: Uniforme limpio y llegar 15 min antes, cero uso del celular frente al cliente, nunca cotizar extras por su cuenta, limpiar herramienta antes de guardar.',
      errorEn: 'List the non-negotiable standards a new hire must follow on Day One.',
      errorEs: 'Enumera las reglas innegociables para cualquier persona nueva desde el Día Uno.',
      highlightBorder: true,
    },
  ],
  nextBrick: {
    kickerEn: 'Profit & Quoting Engine · Final Brick (4 of 4)',
    kickerEs: 'Motor de Margen y Cotización · Última Pieza (4 de 4)',
    titleEn: 'Continue to 05. Pricing',
    titleEs: 'Continuar a 05. Precios',
    descEn:
      'Complete the Profit & Quoting Engine by locking in your 50%+ gross margin matrix, walk-away minimum floor, and automatic complexity multipliers.',
    descEs:
      'Completa el Motor de Margen y Cotización definiendo tu matriz con 50%+ de margen bruto, piso mínimo y multiplicadores automáticos de complejidad.',
    ctaEn: 'Continue to 05. Pricing',
    ctaEs: 'Ir a 05. Precios',
  },
};

export function SystemsIntakePage({
  initialParams,
  onReturnHome,
  onContinueToPricing,
}: SystemsIntakePageProps) {
  return (
    <BrickIntakeShell
      config={SYSTEMS_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToPricing}
    />
  );
}
