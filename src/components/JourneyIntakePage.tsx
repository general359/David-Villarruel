import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface JourneyIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToSystems?: (params: { name: string; business: string; email: string }) => void;
}

const JOURNEY_CONFIG: BrickIntakeConfig = {
  kind: 'journey',
  collectionName: 'journeyIntakes',
  idPrefix: 'jrn03',
  draftKeyPrefix: 'sorted_journey_draft_v1_',
  webhookEvent: 'journey_03_intake',
  headerTagEn: '03. Journey Intake',
  headerTagEs: '03. Recorrido',
  blockKickerEn: 'Block 2: Curate · Private Client Worksheet',
  blockKickerEs: 'Bloque 2: Experiencia · Hoja Privada de Cliente',
  titleEn: '03. Journey',
  titleEs: '03. Recorrido',
  introEn: "Walk through one service from the first yes to the last check. You’ll get a team plan and a separate guide for your customer.",
  introEs: "Recorre un servicio desde la confirmación hasta la última revisión. Recibirás un plan para el equipo y una guía aparte para el cliente.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: '03. Journey Intake Locked In',
  lockedBannerEs: '03. Recorrido Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  questions: [
    {
      field: 'q1BookingToStart',
      kickerEn: "Q1 · Booking", kickerEs: "P1 · Reserva",
      questionEn: "Which service did they choose? What confirms the agreement, who responds and what do you tell the customer first?",
      questionEs: "¿Qué servicio eligieron? ¿Cómo se confirma el acuerdo, quién responde y qué se le comunica al cliente primero?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about booking.",
      errorEs: "Escribe una respuesta breve sobre reserva.",
    },
    {
      field: 'q2PrepConfusion',
      kickerEn: "Q2 · Preparation", kickerEs: "P2 · Preparación",
      questionEn: "What must each side have ready? When do you check, and what happens if something is missing?",
      questionEs: "¿Qué debe preparar cada parte? ¿Cuándo lo verificas y qué haces si falta algo?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about preparation.",
      errorEs: "Escribe una respuesta breve sobre preparación.",
    },
    {
      field: 'q3DeliveryTouchpoints',
      kickerEn: "Q3 · Delivery", kickerEs: "P3 · Entrega",
      questionEn: "Who does the work, what will the customer notice and what requires permission to change?",
      questionEs: "¿Quién realiza el trabajo, qué notará el cliente y qué cambios requieren permiso?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about delivery.",
      errorEs: "Escribe una respuesta breve sobre entrega.",
    },
    {
      field: 'q4UpdateChasing',
      kickerEn: "Q4 · Updates", kickerEs: "P4 · Avisos",
      questionEn: "When do customers have to chase you? Who sends the next update, through which channel, including delays?",
      questionEs: "¿Cuándo insisten los clientes para obtener noticias? ¿Quién les avisa, cuándo y por qué medio, incluso si hay retrasos?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about updates.",
      errorEs: "Escribe una respuesta breve sobre avisos.",
    },
    {
      field: 'q5PostJobCloseout',
      kickerEn: "Q5 · Acceptance and follow-up", kickerEs: "P5 · Aceptación y seguimiento",
      questionEn: "How do both sides know it is complete? Who records approval, fixes a concern and follows up?",
      questionEs: "¿Cómo saben ambas partes que se terminó? ¿Quién registra la aceptación, corrige problemas y da seguimiento?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about acceptance and follow-up.",
      errorEs: "Escribe una respuesta breve sobre aceptación y seguimiento.",
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 2: Curate',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 2: Experiencia',
    titleEn: 'Continue to 04. Systems',
    titleEs: 'Continuar a 04. Sistemas',
    descEn:
      'Your name, business, and email carry over automatically. Lock in your 3-phase execution checklist and Day-One hire field guide next.',
    descEs:
      'Tu nombre, negocio y correo se transfieren automáticamente. Documenta ahora tu lista operativa en 3 fases y guía Día Uno.',
    ctaEn: 'Continue to 04. Systems',
    ctaEs: 'Ir a 04. Sistemas',
  },
};

export function JourneyIntakePage({
  initialParams,
  onReturnHome,
  onContinueToSystems,
}: JourneyIntakePageProps) {
  return (
    <BrickIntakeShell
      config={JOURNEY_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToSystems}
    />
  );
}
