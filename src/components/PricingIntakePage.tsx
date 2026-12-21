import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface PricingIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToConnecting?: (params: { name: string; business: string; email: string }) => void;
}

const PRICING_CONFIG: BrickIntakeConfig = {
  kind: 'pricing',
  collectionName: 'pricingIntakes',
  idPrefix: 'prc05',
  draftKeyPrefix: 'sorted_pricing_draft_v1_',
  webhookEvent: 'pricing_05_intake',
  headerTagEn: '05. Pricing Intake',
  headerTagEs: '05. Precios',
  blockKickerEn: 'Block 3: Cashflow · Private Client Worksheet',
  blockKickerEs: 'Bloque 3: Flujo de Caja · Hoja Privada de Cliente',
  titleEn: '05. Pricing',
  titleEs: '05. Precios',
  introEn: "Review one service using your own figures. Separate the cost of the work from what the customer pays. Missing figures stay open.",
  introEs: "Revisa un servicio con tus cifras. Separa el costo del trabajo de lo que paga el cliente. Los datos faltantes quedan por confirmar.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: '05. Pricing Intake Locked In',
  lockedBannerEs: '05. Precios Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  questions: [
    {
      field: 'q1DirectCosts',
      kickerEn: "Q1 · Cost and frequency", kickerEs: "P1 · Costo y frecuencia",
      questionEn: "Which services and extras do you sell? Give direct costs, sales and how often each was quoted or sold over the same period, if available.",
      questionEs: "¿Qué servicios y extras vendes? Indica costos directos, ventas y cuántas veces cotizaste o vendiste cada uno en el mismo período, si tienes datos.",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about cost and frequency.",
      errorEs: "Escribe una respuesta breve sobre costo y frecuencia.",
    },
    {
      field: 'q2TimeAndOverhead',
      kickerEn: "Q2 · Units and effort", kickerEs: "P2 · Unidades y esfuerzo",
      questionEn: "What do you measure on site and what do you bill? Include coverage, labor, preparation, travel and overhead.",
      questionEs: "¿Qué mides en el lugar y qué cobras? Incluye rendimiento, mano de obra, preparación, traslados y gastos generales.",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about units and effort.",
      errorEs: "Escribe una respuesta breve sobre unidades y esfuerzo.",
    },
    {
      field: 'q3CurrentRatesAndFloor',
      kickerEn: "Q3 · Rates and minimums", kickerEs: "P3 · Tarifas y mínimos",
      questionEn: "What rates and minimums apply now? Identify any markup on cost or margin on sales. Which prices do buyers compare?",
      questionEs: "¿Qué tarifas y mínimos usas? Distingue recargo sobre costo de margen sobre ventas. ¿Qué precios comparan los clientes?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about rates and minimums.",
      errorEs: "Escribe una respuesta breve sobre tarifas y mínimos.",
    },
    {
      field: 'q4ComplexityTriggers',
      kickerEn: "Q4 · Complexity and exceptions", kickerEs: "P4 · Complejidad y excepciones",
      questionEn: "What changes the effort or risk for the same quality of work? Describe approved adjustments, add-ons and who can quote exceptions.",
      questionEs: "¿Qué cambia el esfuerzo o el riesgo para la misma calidad? Describe ajustes aprobados, extras y quién puede cotizar excepciones.",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about complexity and exceptions.",
      errorEs: "Escribe una respuesta breve sobre complejidad y excepciones.",
    },
    {
      field: 'q5DepositAndTerms',
      kickerEn: "Q5 · Payment and changes", kickerEs: "P5 · Pagos y cambios",
      questionEn: "When is payment due? What do you confirm in writing before charging for extra work?",
      questionEs: "¿Cuándo se cobra? ¿Qué confirmas por escrito antes de cobrar trabajos adicionales?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about payment and changes.",
      errorEs: "Escribe una respuesta breve sobre pagos y cambios.",
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 3: Cashflow (External Sales)',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 3: Flujo (Ventas Externas)',
    titleEn: 'Continue to 06. Connecting',
    titleEs: 'Continuar a 06. Conexión',
    descEn:
      'Use your quoting rules to draft first replies, a four-stage sales guide and answers to price objections.',
    descEs:
      'Usa tus reglas de cotización para preparar respuestas iniciales, una guía de ventas en cuatro fases y respuestas a objeciones de precio.',
    ctaEn: 'Continue to 06. Connecting',
    ctaEs: 'Ir a 06. Conexión',
  },
};

export function PricingIntakePage({
  initialParams,
  onReturnHome,
  onContinueToConnecting,
}: PricingIntakePageProps) {
  return (
    <BrickIntakeShell
      config={PRICING_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToConnecting}
    />
  );
}
