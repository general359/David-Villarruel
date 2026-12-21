import { BrickIntakeShell, type BrickClientParams, type BrickIntakeConfig } from './BrickIntakeShell';

interface ProtectionIntakePageProps {
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueToScorecard?: (params: { name: string; business: string; email: string }) => void;
}

const PROTECTION_CONFIG: BrickIntakeConfig = {
  kind: 'protection',
  collectionName: 'protectionIntakes',
  idPrefix: 'pro07',
  draftKeyPrefix: 'sorted_protection_draft_v1_',
  webhookEvent: 'protection_07_intake',
  headerTagEn: '07. Protection Intake',
  headerTagEs: '07. Protección',
  blockKickerEn: 'Block 4: Ownership · Parallel Protection Worksheet',
  blockKickerEs: 'Bloque 4: Propiedad · Protección en Paralelo',
  titleEn: '07. Protection',
  titleEs: '07. Protección',
  introEn: "Identify questions for a qualified specialist. This worksheet cannot certify compliance or coverage. No introductions or document sharing happen here.",
  introEs: "Define preguntas para un especialista. Esta hoja no certifica el cumplimiento ni la cobertura. Aquí no se hacen presentaciones ni se comparten documentos.",
  submitLabelEn: 'Send for review',
  submitLabelEs: 'Enviar para revisión',
  generatingLabelEn: 'Preparing a draft…',
  generatingLabelEs: 'Preparando un borrador…',
  lockedBannerEn: '07. Protection Intake Locked In',
  lockedBannerEs: '07. Protección Guardado',
  successHeadlineEn: 'Draft for review',
  successHeadlineEs: 'Borrador para revisión',
  successSubEn: 'Confirm the details with the owner before sharing.',
  successSubEs: 'Confirma los detalles con el dueño antes de compartir.',
  questions: [
    {
      field: 'q1EntityStructure',
      kickerEn: "Q1 · Business structure", kickerEs: "P1 · Estructura del negocio",
      questionEn: "How is the business set up? What is still unclear about who can sign or make commitments?",
      questionEs: "¿Cómo está organizado el negocio? ¿Qué dudas hay sobre quién puede firmar o asumir compromisos?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about business structure.",
      errorEs: "Escribe una respuesta breve sobre estructura del negocio.",
    },
    {
      field: 'q2BankingSeparation',
      kickerEn: "Q2 · Money and records", kickerEs: "P2 · Dinero y registros",
      questionEn: "How do you separate business spending and keep records? Leave out account numbers.",
      questionEs: "¿Cómo separas gastos y guardas registros? Omite números de cuenta.",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about money and records.",
      errorEs: "Escribe una respuesta breve sobre dinero y registros.",
    },
    {
      field: 'q3InsuranceCoverage',
      kickerEn: "Q3 · Coverage questions", kickerEs: "P3 · Preguntas de cobertura",
      questionEn: "What work do you need to confirm is covered? Mention changes in services or staffing without policy numbers.",
      questionEs: "¿Qué trabajo necesitas confirmar que esté cubierto? Menciona cambios de servicios o personal sin números de póliza.",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about coverage questions.",
      errorEs: "Escribe una respuesta breve sobre preguntas de cobertura.",
    },
    {
      field: 'q4ContractsAndDeposits',
      kickerEn: "Q4 · Written agreements", kickerEs: "P4 · Acuerdos escritos",
      questionEn: "Where do scope, changes, payment or cancellations cause confusion? What is already in writing?",
      questionEs: "¿Dónde hay dudas sobre alcance, cambios, pagos o cancelaciones? ¿Qué está por escrito?",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about written agreements.",
      errorEs: "Escribe una respuesta breve sobre acuerdos escritos.",
    },
    {
      field: 'q5NeededAdvisors',
      kickerEn: "Q5 · Specialist questions", kickerEs: "P5 · Preguntas para especialistas",
      questionEn: "What should a professional clarify first? State if you already have an advisor or need no introduction.",
      questionEs: "¿Qué debe aclarar un profesional primero? Indica si ya tienes asesor o no necesitas presentación.",
      placeholderEn: 'Short notes are fine. Mark what needs confirmation.',
      placeholderEs: 'Bastan notas breves. Marca lo que falta confirmar.',
      errorEn: "Add a short answer about specialist questions.",
      errorEs: "Escribe una respuesta breve sobre preguntas para especialistas.",
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 4: Ownership',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 4: Propiedad',
    titleEn: 'Continue to 08. Scorecard',
    titleEs: 'Continuar a 08. Tablero',
    descEn:
      'Turn bank-balance guesswork into a calm 15-minute weekly executive habit—adapted specifically for Solo Operators or Multi-Crew Shops.',
    descEs:
      'Convierte la intuición bancaria en una rutina ejecutiva de 15 minutos por semana—adaptada para Operador Independiente o Taller Multi-Cuadrilla.',
    ctaEn: 'Continue to 08. Scorecard',
    ctaEs: 'Ir a 08. Tablero',
  },
};

export function ProtectionIntakePage({
  initialParams,
  onReturnHome,
  onContinueToScorecard,
}: ProtectionIntakePageProps) {
  return (
    <BrickIntakeShell
      config={PROTECTION_CONFIG}
      initialParams={initialParams}
      onReturnHome={onReturnHome}
      onContinueNext={onContinueToScorecard}
    />
  );
}
