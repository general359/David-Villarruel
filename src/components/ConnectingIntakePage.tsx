import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface ConnectingIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToProtection?: (params: { name: string; business: string; email: string }) => void;
}

const CONNECTING_CONFIG: BrickIntakeConfig = {
  kind: 'connecting',
  collectionName: 'connectingIntakes',
  idPrefix: 'con06',
  draftKeyPrefix: 'sorted_connecting_draft_v1_',
  webhookEvent: 'connecting_06_intake',
  headerTagEn: '06. Connecting Intake',
  headerTagEs: '06. Conexión',
  blockKickerEn: 'Block 3: Cashflow · External Sales Worksheet',
  blockKickerEs: 'Bloque 3: Flujo de Caja · Ventas Externas',
  titleEn: '06. Connecting',
  titleEs: '06. Conexión',
  introEn: "Turn real questions into first replies and a conversation guide based on what you actually offer.",
  introEs: "Convierte consultas reales en primeras respuestas y una guía de conversación basada en lo que ofreces.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: '06. Connecting Intake Locked In',
  lockedBannerEs: '06. Conexión Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  questions: [
    {
      field: 'q1LeadChannels',
      kickerEn: "Q1 · Channels", kickerEs: "P1 · Canales",
      questionEn: "Where do inquiries arrive, who responds and which customers are you trying to reach?",
      questionEs: "¿Por dónde llegan consultas, quién responde y a qué clientes quieres llegar?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about channels.",
      errorEs: "Escribe una respuesta breve sobre canales.",
    },
    {
      field: 'q2FirstQuestions',
      kickerEn: "Q2 · First conversation", kickerEs: "P2 · Primera conversación",
      questionEn: "What do buyers ask first? How do you check whether your service addresses the problem they describe?",
      questionEs: "¿Qué preguntan primero? ¿Cómo compruebas si el servicio resuelve su problema?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about first conversation.",
      errorEs: "Escribe una respuesta breve sobre primera conversación.",
    },
    {
      field: 'q3TopObjections',
      kickerEn: "Q3 · Concerns", kickerEs: "P3 · Dudas",
      questionEn: "What has made someone hesitate? What evidence can you share about the benefit without promising a result?",
      questionEs: "¿Qué los hace dudar? ¿Qué evidencia del beneficio puedes mostrar sin prometer resultados?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about concerns.",
      errorEs: "Escribe una respuesta breve sobre dudas.",
    },
    {
      field: 'q4WhereLeadsGhost',
      kickerEn: "Q4 · Follow-up", kickerEs: "P4 · Seguimiento",
      questionEn: "Where does the conversation stall? When is a follow-up useful, and when should your team stop?",
      questionEs: "¿Dónde se frena la conversación? ¿Cuándo conviene dar seguimiento y cuándo debe parar el equipo?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about follow-up.",
      errorEs: "Escribe una respuesta breve sobre seguimiento.",
    },
    {
      field: 'q5BookingGoal',
      kickerEn: "Q5 · Next action", kickerEs: "P5 · Siguiente acción",
      questionEn: "What is a good next step for each buyer? When should the team clarify limits or suggest another provider?",
      questionEs: "¿Cuál es el siguiente paso para cada cliente? ¿Cuándo conviene aclarar límites o sugerir otro proveedor?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about next action.",
      errorEs: "Escribe una respuesta breve sobre siguiente acción.",
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 4: Ownership',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 4: Propiedad',
    titleEn: 'Continue to 07. Protection',
    titleEs: 'Continuar a 07. Protección',
    descEn:
      'Prepare a checklist of banking, insurance and contract questions to discuss with specialists.',
    descEs:
      'Prepara una lista de preguntas sobre cuentas bancarias, seguros y contratos para tus asesores.',
    ctaEn: 'Continue to 07. Protection',
    ctaEs: 'Ir a 07. Protección',
  },
};

export function ConnectingIntakePage({
  initialParams,
  onReturnHome,
  onContinueToProtection,
}: ConnectingIntakePageProps) {
  return (
    <BrickIntakeShell
      config={CONNECTING_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToProtection}
    />
  );
}
