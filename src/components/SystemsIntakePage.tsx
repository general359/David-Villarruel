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
  blockKickerEs: 'Bloque 2: Experiencia · Hoja Privada de Cliente',
  titleEn: '04. Systems',
  titleEs: '04. Sistemas',
  introEn: "Document one repeatable service so another person can prepare, deliver and check it without guessing.",
  introEs: "Documenta un servicio repetible para que otra persona pueda prepararlo, realizarlo y verificarlo sin adivinar.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: '04. Systems Intake Locked In',
  lockedBannerEs: '04. Sistemas Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  questions: [
    {
      field: 'q1TargetService',
      kickerEn: "Q1 · Standard", kickerEs: "P1 · Estándar",
      questionEn: "What service are we documenting? What can someone see or measure to tell that it was done right?",
      questionEs: "¿Qué servicio vamos a documentar? ¿Qué se puede ver o medir para comprobar que quedó bien?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about standard.",
      errorEs: "Escribe una respuesta breve sobre estándar.",
    },
    {
      field: 'q2LoadoutPrep',
      kickerEn: "Q2 · Preparation", kickerEs: "P2 · Preparación",
      questionEn: "What materials, information and access are needed? Who checks them before starting?",
      questionEs: "¿Qué materiales, datos y accesos se requieren? ¿Quién los revisa antes de empezar?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about preparation.",
      errorEs: "Escribe una respuesta breve sobre preparación.",
    },
    {
      field: 'q3DeliveryRhythm',
      kickerEn: "Q3 · Execution", kickerEs: "P3 · Ejecución",
      questionEn: "List the steps in order. Who handles each one? When should someone pause and ask for help?",
      questionEs: "Enumera los pasos en orden. ¿Quién se encarga de cada uno? ¿Cuándo debe detenerse y pedir ayuda?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about execution.",
      errorEs: "Escribe una respuesta breve sobre ejecución.",
    },
    {
      field: 'q4FinalQaWalkaway',
      kickerEn: "Q4 · Final check", kickerEs: "P4 · Revisión final",
      questionEn: "Who checks the finished work against the standard? How do you record defects, correct them and get acceptance?",
      questionEs: "¿Quién compara el resultado con el estándar? ¿Cómo registran y corrigen fallas y obtienen la aceptación?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about final check.",
      errorEs: "Escribe una respuesta breve sobre revisión final.",
    },
    {
      field: 'q5DayOneHireRules',
      kickerEn: "Q5 · Training", kickerEs: "P5 · Capacitación",
      questionEn: "What can a new person do alone, what needs supervision and what proves they are ready?",
      questionEs: "¿Qué puede hacer a solas alguien nuevo, qué requiere supervisión y cómo demuestra que está listo?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about training.",
      errorEs: "Escribe una respuesta breve sobre capacitación.",
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 3: Cashflow',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 3: Flujo',
    titleEn: 'Continue to 05. Pricing',
    titleEs: 'Continuar a 05. Precios',
    descEn:
      'Use a pricing matrix to compare your rates with your margin target and set a minimum price and adjustments for complex work.',
    descEs:
      'Compara tus precios con tu meta de margen y define un precio mínimo y ajustes por complejidad.',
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
