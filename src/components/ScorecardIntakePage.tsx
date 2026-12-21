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
  introEn: "Choose what you need to decide. We’ll build a review sheet with a source, a responsible person and an action for each measure.",
  introEs: "Elige qué necesitas decidir. Prepararemos una hoja de revisión con fuente, responsable y acción para cada indicador.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: '08. Scorecard Intake Locked In',
  lockedBannerEs: '08. Tablero Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  modeSelector: {
    field: 'operatorMode',
    kickerEn:'Who does the work?',kickerEs:'¿Quién hace el trabajo?',
    questionEn:'Who will use this scorecard?',questionEs:'¿Quién usará el tablero?',
    defaultValue:'Solo Operator',
    options:[
      {value:'Solo Operator',labelEn:'I manage it myself',labelEs:'Lo llevo yo',
       descEn:'Keep the review short and start with available records.',descEs:'Revisión breve con los registros disponibles.'},
      {value:'Multi-Crew Shop',labelEn:'I work with a team',labelEs:'Trabajo con un equipo',
       descEn:'Name who owns each figure and how to review exceptions.',descEs:'Indica quién revisa cada cifra y las excepciones.'},
    ],
  },
  questions: [
    {
      field: 'q1CurrentTracking',
      kickerEn: "Q1 · Starting point", kickerEs: "P1 · Punto de partida",
      questionEn: "What do you track today? Are you still establishing a baseline, growing a team or managing several services?",
      questionEs: "¿Qué mides hoy? ¿Estás estableciendo una base, ampliando el equipo o gestionando varios servicios?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about starting point.",
      errorEs: "Escribe una respuesta breve sobre punto de partida.",
    },
    {
      field: 'q2WeeklyTargets',
      kickerEn: "Q2 · Staying afloat", kickerEs: "P2 · Continuidad",
      questionEn: "What do you know about regular expenses and cash collected? Which goals are measured and which still need a baseline?",
      questionEs: "¿Qué sabes sobre gastos habituales y cobros? ¿Qué metas se miden y cuáles aún necesitan una base?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about staying afloat.",
      errorEs: "Escribe una respuesta breve sobre continuidad.",
    },
    {
      field: 'q3JobMarginVisibility',
      kickerEn: "Q3 · Service mix", kickerEs: "P3 · Tipos de servicio",
      questionEn: "Which services or customer groups should you compare? Can you match revenue with the direct costs of each?",
      questionEs: "¿Qué servicios o grupos de clientes conviene comparar? ¿Puedes relacionar ingresos y costos directos de cada uno?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about service mix.",
      errorEs: "Escribe una respuesta breve sobre tipos de servicio.",
    },
    {
      field: 'q4FinancialBlindSpots',
      kickerEn: "Q4 · Capacity and exceptions", kickerEs: "P4 · Capacidad y excepciones",
      questionEn: "Where is capacity tight? Which delays, overruns or unpaid invoices need attention now?",
      questionEs: "¿Dónde falta capacidad? ¿Qué retrasos, excesos de costo o facturas pendientes necesitan atención ahora?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about capacity and exceptions.",
      errorEs: "Escribe una respuesta breve sobre capacidad y excepciones.",
    },
    {
      field: 'q5CadenceAndCpa',
      kickerEn: "Q5 · Review routine", kickerEs: "P5 · Rutina de revisión",
      questionEn: "Which records are reliable? Who can update the figures, how often and what decision should change when a measure moves?",
      questionEs: "¿Qué registros son confiables? ¿Quién puede actualizar las cifras, con qué frecuencia y qué decisión debe cambiar cuando se mueve un indicador?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about review routine.",
      errorEs: "Escribe una respuesta breve sobre rutina de revisión.",
    },
  ],
  nextBrick: {
    kickerEn: 'Final Ring of the Spiral · 12-Month Graduation Close',
    kickerEs: 'Anillo Final de la Espiral · Cierre de Graduación a 12 Meses',
    titleEn: 'Continue to Horizon',
    titleEs: 'Continuar a Horizonte',
    descEn:
      'Complete the Inside-Out Spiral with your 12-month capacity & hiring trigger roadmap, questions for specialists, and peer reciprocity close.',
    descEs:
      'Completa la Espiral con tu hoja de ruta de capacidad y contratación a 12 meses, preguntas para especialistas y cierre de reciprocidad.',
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
