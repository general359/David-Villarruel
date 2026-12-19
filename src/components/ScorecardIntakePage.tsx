import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface ScorecardIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToHorizon?: (params: { name: string; business: string; email: string }) => void;
}

const SCORECARD_CONFIG: BrickIntakeConfig = {
  kind: 'scorecard',
  collectionName: 'scorecardIntakes',
  idPrefix: 'scr08',
  draftKeyPrefix: 'sorted_scorecard_draft_v1_',
  webhookEvent: 'scorecard_08_intake',
  headerTagEn: '08. Scorecard Intake',
  headerTagEs: '08. Tablero',
  blockKickerEn: 'Block 4: Ownership · Executive Steering Worksheet',
  blockKickerEs: 'Bloque 4: Propiedad · Control Ejecutivo',
  titleEn: '08. Scorecard',
  titleEs: '08. Tablero',
  introEn:
    'Pick your operating model (Solo Operator vs. Multi-Crew Shop) and tell us how you track money today. We will build an adaptive 1-page weekly scorecard—either a 15-Minute Weekly Solo Pulse or a 3-Lens Multi-Crew Financial Scorecard with a QuickBooks Online / CPA Handoff Spec.',
  introEs:
    'Elige tu modelo operativo (Operador Independiente o Taller Multi-Cuadrilla) y cuéntanos cómo llevas tus números hoy. Construiremos un tablero semanal adaptativo de 1 página—Pulso Semanal Solo de 15 Minutos o Tablero de 3 Lentes con Especificación QuickBooks Online / CPA.',
  submitLabelEn: 'Lock In 08. Scorecard & Build Sheet',
  submitLabelEs: 'Guardar 08. Tablero y Generar Hoja',
  generatingLabelEn: 'Generating Adaptive Weekly Executive Scorecard...',
  generatingLabelEs: 'Generando Tablero Ejecutivo Semanal Adaptativo...',
  lockedBannerEn: '08. Scorecard Intake Locked In',
  lockedBannerEs: '08. Tablero Guardado',
  successHeadlineEn: "You're all set—your adaptive 08. Scorecard is ready below.",
  successHeadlineEs: 'Listo—tu tablero adaptativo de 08. Tablero está listo abajo.',
  successSubEn:
    'Your weekly steering metrics, red-zone triggers, and bookkeeping/CPA handoff spec are formatted for a calm 15-minute Friday review.',
  successSubEs:
    'Tus métricas semanales de control, detonantes de alerta y especificación para contabilidad/CPA están listas para una revisión tranquila de 15 minutos cada viernes.',
  modeSelector: {
    field: 'operatorMode',
    kickerEn: 'Adaptive Steering Mode · Required',
    kickerEs: 'Modo de Control Adaptativo · Obligatorio',
    questionEn: 'Which operating model fits your shop right now?',
    questionEs: '¿Qué modelo operativo describe mejor tu negocio hoy?',
    defaultValue: 'Solo Operator',
    options: [
      {
        value: 'Solo Operator',
        labelEn: 'Solo Operator',
        labelEs: 'Operador Independiente (Solo)',
        descEn:
          'Builds a clean 15-Minute Weekly Solo Pulse Scorecard (bookings, gross margin %, cash collected, owner pay & tax set-aside).',
        descEs:
          'Genera un Pulso Semanal de 15 Minutos (reservas, margen bruto %, caja cobrada, pago de dueño y reserva fiscal).',
      },
      {
        value: 'Multi-Crew Shop',
        labelEn: 'Multi-Crew / Trade Shop',
        labelEs: 'Taller Multi-Cuadrilla',
        descEn:
          'Builds a 3-Lens Adaptive Financial Scorecard (Cash, Job Margin, Crew Utilization) + a QuickBooks Online / CPA Handoff Spec.',
        descEs:
          'Genera un Tablero Financiero de 3 Lentes (Caja, Margen por Trabajo, Utilización de Cuadrilla) + Especificación QuickBooks Online / CPA.',
      },
    ],
  },
  questions: [
    {
      field: 'q1CurrentTracking',
      kickerEn: 'Q1 · Current Cash & Profit Tracking',
      kickerEs: 'P1 · Cómo Llevas Hoy Caja y Ganancia',
      questionEn:
        'How do you currently track cash coming in, job costs, and profit—checking your bank balance, a spreadsheet, Square/Jobber, or QuickBooks?',
      questionEs:
        '¿Cómo rastreas hoy el dinero que entra, costos por trabajo y ganancia—revisando saldo bancario, Excel, Square/Jobber o QuickBooks?',
      placeholderEn:
        'e.g., Mostly bank-balance accounting plus Stripe/Square payouts—I have QuickBooks Online open but haven’t categorized transactions or tracked job-level costs in 4 months.',
      placeholderEs:
        'Ej.: Casi todo mirando el saldo del banco y cobros en tarjeta—tengo QuickBooks o Excel pero llevo meses sin clasificar gastos ni ver margen real por trabajo.',
      errorEn: 'Share how you currently track cash and job profit.',
      errorEs: 'Comparte cómo rastreas hoy tu flujo de caja y ganancia por trabajo.',
    },
    {
      field: 'q2WeeklyTargets',
      kickerEn: 'Q2 · Weekly Revenue, Margin & Owner-Pay Targets',
      kickerEs: 'P2 · Metas Semanales de Ingreso, Margen y Pago de Dueño',
      questionEn:
        'What are your realistic weekly revenue, gross margin (50%+), and owner-pay / tax reserve targets right now?',
      questionEs:
        '¿Cuáles son tus metas realistas semanales de ingreso, margen bruto (50%+) y pago de dueño / reserva de impuestos?',
      placeholderEn:
        'e.g., $4,500/wk revenue at 55% gross margin, paying myself $1,500/wk consistently and auto-moving 25% of net profit into a separate tax savings account.',
      placeholderEs:
        'Ej.: $4,500 semanales con 55% de margen bruto, pagarme $1,500/semana fijos y mover 25% de utilidad neta a una cuenta separada de impuestos.',
      errorEn: 'Share your weekly revenue, margin, or owner-pay targets.',
      errorEs: 'Comparte tus metas semanales de ingreso, margen o pago de dueño.',
    },
    {
      field: 'q3JobMarginVisibility',
      kickerEn: 'Q3 · Job Margin & Crew / Capacity Visibility',
      kickerEs: 'P3 · Visibilidad de Margen por Trabajo y Capacidad',
      questionEn:
        'After a job wraps, do you know within 5 minutes how much net cash that job actually made—and how many billable hours your crew or calendar used?',
      questionEs:
        'Al terminar un trabajo, ¿sabes en 5 minutos cuánto dejó realmente limpio—y cuántas horas facturables rindió tu semana o cuadrilla?',
      placeholderEn:
        'e.g., Not really—helper overtime, extra Home Depot/liquor runs, and unbilled touch-ups eat into jobs and I only feel it weeks later when the checking account looks thin.',
      placeholderEs:
        'Ej.: No con claridad—horas extra de ayudantes, vueltas extra por material y retoques sin cobrar se comen la utilidad y solo lo noto semanas después.',
      errorEn: 'Describe your current visibility into per-job profit and crew/time utilization.',
      errorEs: 'Describe qué tanta visibilidad tienes hoy del margen por trabajo y horas usadas.',
    },
    {
      field: 'q4FinancialBlindSpots',
      kickerEn: 'Q4 · Biggest Financial Blind Spots',
      kickerEs: 'P4 · Tus Mayores Puntos Ciegos Financieros',
      questionEn:
        'What financial surprises or blind spots keep causing stress (slow weeks, unpaid invoices, surprise supply bills, payroll crunch, tax bills)?',
      questionEs:
        '¿Qué sorpresas o puntos ciegos financieros te generan más estrés (semanas flojas, saldos pendientes, cuentas de proveedores, nómina o impuestos)?',
      placeholderEn:
        'e.g., Not knowing how much of my bank balance is actually owed for future deposits, materials, payroll, or quarterly IRS taxes.',
      placeholderEs:
        'Ej.: No saber cuánto del saldo en banco realmente me pertenece y cuánto corresponde a anticipos de trabajos futuros, materiales, nómina o impuestos.',
      errorEn: 'Share your biggest financial blind spots.',
      errorEs: 'Comparte tus mayores puntos ciegos financieros.',
      highlightBorder: true,
    },
    {
      field: 'q5CadenceAndCpa',
      kickerEn: 'Q5 · Weekly Review Habit & Bookkeeper / CPA Status',
      kickerEs: 'P5 · Rutina Semanal y Estado con Contador (CPA)',
      questionEn:
        'When can you protect 15 uninterrupted minutes each week to review your scorecard, and do you currently work with a bookkeeper or CPA?',
      questionEs:
        '¿Qué día y hora puedes proteger 15 minutos sin interrupciones cada semana para revisar tu tablero, y trabajas hoy con contador o bookkeeper?',
      placeholderEn:
        'e.g., Friday 4:00 PM before closing out the week. I only see a tax preparer once a year in March with a shoebox of receipts and need a clean monthly CPA handoff.',
      placeholderEs:
        'Ej.: Viernes a las 4:00 PM antes de cerrar la semana. Hoy solo veo a un preparador de impuestos una vez al año y necesito una entrega mensual ordenada.',
      errorEn: 'Share your weekly review slot and current bookkeeper/CPA setup.',
      errorEs: 'Indica tu horario semanal de revisión y situación actual con contador/CPA.',
    },
  ],
  nextBrick: {
    kickerEn: 'Final Ring of the Spiral · 12-Month Graduation Close',
    kickerEs: 'Anillo Final de la Espiral · Cierre de Graduación a 12 Meses',
    titleEn: 'Continue to Horizon',
    titleEs: 'Continuar a Horizonte',
    descEn:
      'Complete the Inside-Out Spiral with your 12-month capacity & hiring trigger roadmap, permanent Sorted Alumni VIP partner access, and peer reciprocity close.',
    descEs:
      'Completa la Espiral con tu hoja de ruta de capacidad y contratación a 12 meses, acceso permanente VIP de exalumnos y cierre de reciprocidad.',
    ctaEn: 'Continue to Horizon',
    ctaEs: 'Ir a Horizonte',
  },
};

export function ScorecardIntakePage({
  initialParams,
  onReturnHome,
  onContinueToHorizon,
}: ScorecardIntakePageProps) {
  return (
    <BrickIntakeShell
      config={SCORECARD_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToHorizon}
    />
  );
}
