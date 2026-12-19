import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface HorizonIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
}

const HORIZON_CONFIG: BrickIntakeConfig = {
  kind: 'horizon',
  collectionName: 'horizonIntakes',
  idPrefix: 'hrz09',
  draftKeyPrefix: 'sorted_horizon_draft_v1_',
  webhookEvent: 'horizon_intake',
  headerTagEn: 'Horizon Intake',
  headerTagEs: 'Horizonte',
  blockKickerEn: 'Outer Ring · 12-Month Graduation Close Worksheet',
  blockKickerEs: 'Anillo Exterior · Hoja de Graduación a 12 Meses',
  titleEn: 'Horizon',
  titleEs: 'Horizonte',
  introEn:
    'Lock in your graduation plan. Share your real workload ceiling, 12-month revenue and lifestyle goal, next hire, and peer network—we will generate your 12-Month Capacity & Hiring Trigger Roadmap, permanent Sorted Alumni VIP Partner Access summary, and 3-Referral Reciprocity Loop.',
  introEs:
    'Cierra tu graduación de la Espiral. Comparte tu límite real de carga semanal, meta de ingresos y estilo de vida a 12 meses, próximo rol a contratar y red de colegas—generaremos tu Hoja de Ruta de Capacidad y Contratación a 12 Meses, acceso permanente VIP de Exalumnos y Ciclo de 3 Referidos.',
  submitLabelEn: 'Lock In Horizon & Build Graduation Roadmap',
  submitLabelEs: 'Guardar Horizonte y Generar Hoja de Graduación',
  generatingLabelEn: 'Generating 12-Month Capacity Roadmap & Sorted Alumni Graduation Pack...',
  generatingLabelEs: 'Generando Hoja de Ruta a 12 Meses y Paquete de Graduación...',
  lockedBannerEn: 'Horizon Graduation Intake Locked In',
  lockedBannerEs: 'Horizonte Guardado',
  successHeadlineEn:
    "Inside-Out Spiral complete—your automated Horizon 12-Month Graduation Roadmap is ready below.",
  successHeadlineEs:
    'Espiral completa—tu Hoja de Ruta de Graduación Horizonte a 12 Meses está lista abajo.',
  successSubEn:
    'Review your raise-rates vs. hire capacity triggers, permanent Sorted Alumni VIP partner access, and 3-referral reciprocity template—ready to print, download, or email.',
  successSubEs:
    'Revisa tus detonantes para subir tarifas vs. contratar, tu acceso permanente a aliados locales VIP de exalumnos y tu mensaje de 3 referidos—listo para imprimir, descargar o enviar.',
  questions: [
    {
      field: 'q1WorkloadCeiling',
      kickerEn: 'Q1 · Current Weekly Workload & Burnout Ceiling',
      kickerEs: 'P1 · Carga Semanal Actual y Techo de Desgaste',
      questionEn:
        'How many hours/jobs per week are you running right now, and at what exact weekly capacity do you start burning out or losing quality?',
      questionEs:
        '¿Cuántas horas o trabajos por semana manejas hoy, y en qué punto exacto de carga semanal empiezas a desgastarte o perder calidad?',
      placeholderEn:
        'e.g., Running 55 hours/week across 3 weekend events—anything above 2 flagship events/week solo pushes me into burnout and late-night admin.',
      placeholderEs:
        'Ej.: Trabajo 55 horas a la semana en 3 proyectos—más de 2 proyectos grandes por semana solo me lleva al desgaste y a descuidar administración.',
      errorEn: 'Share your current weekly workload and burnout ceiling.',
      errorEs: 'Comparte tu carga semanal actual y tu límite de capacidad.',
    },
    {
      field: 'q2TwelveMonthGoal',
      kickerEn: 'Q2 · 12-Month Revenue & Lifestyle Goal',
      kickerEs: 'P2 · Meta de Ingresos y Estilo de Vida a 12 Meses',
      questionEn:
        'Twelve months from today, what monthly revenue, take-home pay, and weekly schedule would make this business feel like a true win?',
      questionEs:
        'En 12 meses a partir de hoy, ¿qué ingreso mensual, utilidad libre y horario semanal harían que este negocio se sienta como un triunfo real?',
      placeholderEn:
        'e.g., $25k/month revenue at 55%+ gross margin, $10k/month owner take-home, working 35–40 hours/week with Sundays completely off with family.',
      placeholderEs:
        'Ej.: $25k mensuales con 55%+ de margen bruto, $10k mensuales de utilidad libre para mí, trabajando 35–40 horas por semana con domingos libres.',
      errorEn: 'Share your 12-month revenue and lifestyle target.',
      errorEs: 'Comparte tu meta de ingresos y estilo de vida a 12 meses.',
    },
    {
      field: 'q3NextHireRole',
      kickerEn: 'Q3 · Next Role to Hire or Delegate',
      kickerEs: 'P3 · Próximo Rol a Contratar o Delegar',
      questionEn:
        'What is the very next role you need to hire (or upgrade from part-time to lead)—and what tasks must come off your plate first?',
      questionEs:
        '¿Cuál es el siguiente rol exacto que necesitas contratar (o subir de medio tiempo a líder)—y qué tareas deben salir primero de tus manos?',
      placeholderEn:
        'e.g., A trained Lead Bartender / Crew Lead who can run standard Better-tier jobs using our 04. Systems checklist, plus a 5-hr/week admin assistant for inbox/COIs.',
      placeholderEs:
        'Ej.: Un líder de cuadrilla capacitado que opere trabajos estándar con nuestra lista de 04. Sistemas, más apoyo administrativo parcial para agenda y cobros.',
      errorEn: 'Describe the next role you need to hire or delegate.',
      errorEs: 'Describe el próximo rol que necesitas contratar o delegar.',
      highlightBorder: true,
    },
    {
      field: 'q4DelegationBlockers',
      kickerEn: 'Q4 · What Still Pulls You Back Into Daily Fires',
      kickerEs: 'P4 · Qué Te Sigue Jalando a Apagar Incendios',
      questionEn:
        'What recurring tasks or bottlenecks still pull you back into the weeds when you try to step back and steer the business?',
      questionEs:
        '¿Qué tareas recurrentes o cuellos de botella te siguen jalando al operativo cuando intentas dar un paso atrás para dirigir el negocio?',
      placeholderEn:
        'e.g., Quoting custom edge-case inquiries myself, last-minute supply runs, and personally checking every job site because I haven’t trained a lead on final QA photos.',
      placeholderEs:
        'Ej.: Cotizar pedidos especiales manualmente, vueltas de último minuto por insumos y revisar personalmente cada entrega por falta de un líder entrenado en QA.',
      errorEn: 'Share what still pulls you back into day-to-day fires.',
      errorEs: 'Indica qué tareas te siguen jalando a apagar incendios diarios.',
    },
    {
      field: 'q5PeerReferralNetwork',
      kickerEn: 'Q5 · Fellow Operators & Local Peer Network (Reciprocity)',
      kickerEs: 'P5 · Colegas Independientes y Red Local (Reciprocidad)',
      questionEn:
        'Which 3 fellow independent service providers, trade shop owners, or event/home pros in your circle could benefit from getting their operations sorted?',
      questionEs:
        '¿Qué 3 colegas independientes, dueños de taller o profesionales de servicios en tu círculo podrían beneficiarse de ordenar su operación?',
      placeholderEn:
        'e.g., My wedding florist friend who undercharges, a local mobile detailer drowning in DMs, and an electrical contractor buddy trying to hire his second van.',
      placeholderEs:
        'Ej.: Una amiga florista que cobra por debajo de su valor, un colega de detallado saturado de mensajes y un contratista local queriendo abrir segunda cuadrilla.',
      errorEn: 'Share the types of fellow operators or peers in your network.',
      errorEs: 'Comparte qué tipos de colegas o dueños locales conoces en tu red.',
    },
  ],
};

export function HorizonIntakePage({ initialParams, onReturnHome }: HorizonIntakePageProps) {
  return (
    <BrickIntakeShell
      config={HORIZON_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
    />
  );
}
