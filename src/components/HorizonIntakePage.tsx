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
  introEn: "Decide what you can hand off now, whether you are ready to hire and how to test that the business works without you.",
  introEs: "Decide qué puedes delegar ahora, si estás listo para contratar y cómo comprobar que el negocio funciona sin ti.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: 'Horizon Graduation Intake Locked In',
  lockedBannerEs: 'Horizonte Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  questions: [
    {
      field: 'q1WorkloadCeiling',
      kickerEn: "Q1 · Capacity", kickerEs: "P1 · Capacidad",
      questionEn: "What stops moving when you step away? Which recurring work takes most of your time?",
      questionEs: "¿Qué se detiene cuando te ausentas? ¿Qué tareas repetitivas consumen más tiempo?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about capacity.",
      errorEs: "Escribe una respuesta breve sobre capacidad.",
    },
    {
      field: 'q2TwelveMonthGoal',
      kickerEn: "Q2 · Twelve months", kickerEs: "P2 · Doce meses",
      questionEn: "In a year what should run without you? What would you like to spend your time on, and how would you tell it is working?",
      questionEs: "En un año, ¿qué debería funcionar sin ti? ¿A qué dedicarías tu tiempo y cómo sabrías si funciona?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about twelve months.",
      errorEs: "Escribe una respuesta breve sobre doce meses.",
    },
    {
      field: 'q3NextHireRole',
      kickerEn: "Q3 · Readiness to hire", kickerEs: "P3 · Preparación para contratar",
      questionEn: "What sustained demand, budget and training capacity would support a hire? When would you hold off?",
      questionEs: "¿Qué demanda sostenida, presupuesto y capacidad de capacitación justificarían contratar? ¿Cuándo esperarías?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about readiness to hire.",
      errorEs: "Escribe una respuesta breve sobre preparación para contratar.",
    },
    {
      field: 'q4DelegationBlockers',
      kickerEn: "Q4 · Readiness to delegate", kickerEs: "P4 · Preparación para delegar",
      questionEn: "Which task can someone take over now? Who can decide, what instructions do they have and when must they ask for help?",
      questionEs: "¿Qué tarea puede asumir alguien hoy? ¿Quién puede decidir, qué instrucciones tiene y cuándo debe pedir ayuda?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about readiness to delegate.",
      errorEs: "Escribe una respuesta breve sobre preparación para delegar.",
    },
    {
      field: 'q5PeerReferralNetwork',
      kickerEn: "Q5 · Independence test", kickerEs: "P5 · Prueba de autonomía",
      questionEn: "During a short absence, what should your team finish without calling you? How will you review quality and interruptions afterward?",
      questionEs: "Durante una ausencia breve, ¿qué debe terminar el equipo sin llamarte? ¿Cómo revisarás la calidad y las interrupciones después?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about independence test.",
      errorEs: "Escribe una respuesta breve sobre prueba de autonomía.",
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
