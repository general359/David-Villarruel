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
  introEn:
    'Share your real direct costs, time, and toughest job conditions in plain numbers. We will engineer a 1-page Flat-Rate Pricing & Complexity Quoting Engine targeting 50%+ gross margin.',
  introEs:
    'Comparte tus costos directos reales, tiempos y condiciones más difíciles en números simples. Construiremos un Motor de Precios y Cotización de 1 página con meta de 50%+ de margen bruto.',
  submitLabelEn: 'Lock In 05. Pricing & Build Engine',
  submitLabelEs: 'Guardar 05. Precios y Generar Motor',
  generatingLabelEn: 'Generating Flat-Rate Pricing Matrix & Complexity Multipliers...',
  generatingLabelEs: 'Generando Matriz de Tarifa Fija y Multiplicadores de Complejidad...',
  lockedBannerEn: '05. Pricing Intake Locked In',
  lockedBannerEs: '05. Precios Guardado',
  successHeadlineEn:
    "Profit & Quoting Engine complete—your automated 05. Pricing sheet is ready below.",
  successHeadlineEs:
    'Motor de Margen y Cotización completo—tu hoja automatizada de 05. Precios está lista abajo.',
  successSubEn:
    'Your walk-away minimum floor, flat-rate matrix, complexity multipliers (+50% / +75% / +100%), and quick-quote script are ready to print, download, or email.',
  successSubEs:
    'Tu piso mínimo de salida, matriz de tarifa fija, multiplicadores de complejidad (+50% / +75% / +100%) y guion de cotización rápida están listos para imprimir, descargar o enviar.',
  questions: [
    {
      field: 'q1DirectCosts',
      kickerEn: 'Q1 · Direct Costs Per Job',
      kickerEs: 'P1 · Costos Directos Por Trabajo',
      questionEn:
        'What are your real direct out-of-pocket costs per typical job (materials, consumables, permits/COI, or helper/crew day rates)?',
      questionEs:
        '¿Cuáles son tus costos directos reales por trabajo típico (materiales, consumibles, permisos/seguro COI o pago por día de ayudantes/cuadrilla)?',
      placeholderEn:
        'e.g., Mixers/ice/garnishes $180, cups/napkins $55, helper bartender $280/event, fuel $35. Or 2K cabinet primer/paint $650 + sandpaper/masking $140 + 2 painters $1,400.',
      placeholderEs:
        'Ej.: Insumos/hielo/guarniciones $180, desechables $55, bartender ayudante $280/evento, gasolina $35. O pintura 2K $650 + consumibles $140 + 2 pintores $1,400.',
      errorEn: 'Share your direct job costs (materials, consumables, or helpers).',
      errorEs: 'Comparte tus costos directos por trabajo (materiales, consumibles o ayudantes).',
    },
    {
      field: 'q2TimeAndOverhead',
      kickerEn: 'Q2 · Total Time & Hidden Overhead',
      kickerEs: 'P2 · Tiempo Total y Gastos Ocultos',
      questionEn:
        'How many total hours does a typical job actually take from start to finish—including prep, shopping, travel, delivery, and cleanup?',
      questionEs:
        '¿Cuántas horas totales toma realmente un trabajo de principio a fin—incluyendo preparación, compras, traslados, ejecución y limpieza?',
      placeholderEn:
        'e.g., 2 hrs shopping & batch prep, 1.5 hrs drive/load-in, 4 hrs service, 1.5 hrs teardown & washing glassware = 9 real hours (not just 4 service hours).',
      placeholderEs:
        'Ej.: 2 hrs compras y preparación, 1.5 hrs traslado/montaje, 4 hrs servicio, 1.5 hrs desmontaje y limpieza = 9 horas reales (no solo 4 horas de evento).',
      errorEn: 'Estimate the true total hours including prep, travel, and cleanup.',
      errorEs: 'Estima las horas reales totales incluyendo preparación, traslado y limpieza.',
    },
    {
      field: 'q3CurrentRatesAndFloor',
      kickerEn: 'Q3 · Current Rates, 50%+ Margin & Walk-Away Floor',
      kickerEs: 'P3 · Tarifas Actuales, Margen 50%+ y Piso Mínimo',
      questionEn:
        'What are you charging right now, what gross margin (50%+) are we targeting, and what should your absolute walk-away minimum job price be?',
      questionEs:
        '¿Cuánto cobras hoy, qué margen bruto (50%+) buscamos asegurar y cuál debe ser tu precio mínimo absoluto para aceptar un trabajo?',
      placeholderEn:
        'e.g., Currently charging $1,100–$1,800 for weddings; want 55% gross margin and a strict $1,250 walk-away minimum so small gigs never block a Saturday.',
      placeholderEs:
        'Ej.: Hoy cobro $1,100–$1,800 por boda; busco 55% de margen bruto y un piso mínimo estricto de $1,250 para no bloquear un sábado con trabajos pequeños.',
      errorEn: 'Share your current pricing and desired walk-away minimum floor.',
      errorEs: 'Comparte tus precios actuales y el piso mínimo deseado.',
    },
    {
      field: 'q4ComplexityTriggers',
      kickerEn: 'Q4 · Complexity Multipliers (+50% / +75% / +100%)',
      kickerEs: 'P4 · Detonantes de Complejidad (+50% / +75% / +100%)',
      questionEn:
        'What job conditions make a project dramatically harder—such as rush booking (<72h), heavy prep/restoration, after-hours/holidays, or difficult site access?',
      questionEs:
        '¿Qué condiciones vuelven un trabajo mucho más difícil—como urgencias (<72h), preparación pesada/restauración, horario nocturno/festivos o acceso complicado?',
      placeholderEn:
        'e.g., Rush events booked under 72 hrs (+50%), heavy pet hair/grease/damaged wood restoration (+75%), holidays, stairs-only load-in with no elevator, or past midnight (+100%).',
      placeholderEs:
        'Ej.: Reservas urgentes con menos de 72h (+50%), suciedad extrema o restauración pesada (+75%), días festivos, carga por escaleras sin elevador o después de medianoche (+100%).',
      errorEn: 'List the rush, heavy-prep, or difficult-site triggers that warrant surcharges.',
      errorEs: 'Enumera los detonantes de urgencia, preparación pesada o acceso difícil.',
      highlightBorder: true,
    },
    {
      field: 'q5DepositAndTerms',
      kickerEn: 'Q5 · Deposit % & Final Balance Rules',
      kickerEs: 'P5 · Porcentaje de Anticipo y Reglas de Saldo Final',
      questionEn:
        'What deposit % locks a date on your calendar, and when must the final balance clear so you never chase Net-30 invoices?',
      questionEs:
        '¿Qué porcentaje de anticipo bloquea la fecha en tu calendario y cuándo debe liquidarse el saldo final para jamás perseguir pagos?',
      placeholderEn:
        'e.g., 50% non-refundable deposit to lock the date, remaining 50% auto-charged 7 days before event (or on-site before keys/walkaway). Card or ACH only.',
      placeholderEs:
        'Ej.: 50% de anticipo no reembolsable para apartar fecha, 50% restante pagado 7 días antes del evento (o en sitio al entregar). Tarjeta o transferencia únicamente.',
      errorEn: 'Specify your deposit percentage and final balance collection rule.',
      errorEs: 'Indica tu porcentaje de anticipo y regla de cobro del saldo final.',
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 3: Cashflow (External Sales)',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 3: Flujo (Ventas Externas)',
    titleEn: 'Continue to 06. Connecting',
    titleEs: 'Continuar a 06. Conexión',
    descEn:
      'Now that your internal margins and quoting rules are locked, build your 15-second lead triage scripts, 4-phase consultative playbook, and zero-discount objection cards.',
    descEs:
      'Ahora que tu margen y cotización están firmes, construye tus respuestas de filtro en 15 segundos, manual consultivo en 4 fases y tarjetas anti-objeciones sin descuentos.',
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
