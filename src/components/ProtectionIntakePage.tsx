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
  introEn:
    'Give us an honest snapshot of your entity, bank accounts, insurance, and written agreements. We will build your Entity & Profit First Banking Checklist, an Insurance & Contract Gap Audit, and a VIP Local Partner Handoff Plan across our 5 vetted local nodes.',
  introEs:
    'Comparte el estado real de tu entidad legal, cuentas bancarias, seguros y contratos. Generaremos tu Lista de Entidad y Separación Profit First, Auditoría de Brechas de Riesgo y tu Plan de Enlace con nuestros 5 aliados locales VIP.',
  submitLabelEn: 'Lock In 07. Protection & Build Audit',
  submitLabelEs: 'Guardar 07. Protección y Generar Auditoría',
  generatingLabelEn: 'Generating Protection Audit & VIP Local Partner Handoff Plan...',
  generatingLabelEs: 'Generando Auditoría de Protección y Plan de Aliados Locales VIP...',
  lockedBannerEn: '07. Protection Intake Locked In',
  lockedBannerEs: '07. Protección Guardado',
  successHeadlineEn: "You're all set—your automated 07. Protection audit & partner plan is ready below.",
  successHeadlineEs: 'Listo—tu auditoría automatizada de 07. Protección y plan de aliados VIP está lista abajo.',
  successSubEn:
    'Review your entity/banking checklist, personal liability gap flags, and prioritized VIP local partner introductions—remembering that Digital Marketing activates only after internal margin is locked.',
  successSubEs:
    'Revisa tu lista de entidad y banca separada, alertas de riesgo patrimonial e introducciones priorizadas con especialistas locales VIP—recordando que el marketing solo se activa tras asegurar tu margen.',
  questions: [
    {
      field: 'q1EntityStructure',
      kickerEn: 'Q1 · Business Entity & Registration',
      kickerEs: 'P1 · Entidad Legal y Registro',
      questionEn:
        'How is your business legally set up right now (sole proprietor under personal SSN, single-member LLC, S-Corp, DBA, or still informal)?',
      questionEs:
        '¿Cómo está constituido legalmente tu negocio hoy (persona física/sole proprietor, LLC, S-Corp, nombre comercial o todavía informal)?',
      placeholderEn:
        'e.g., Operating as a sole proprietor using my personal name and SSN, or formed an LLC two years ago online but never signed an operating agreement or looked at S-Corp election.',
      placeholderEs:
        'Ej.: Opero como persona física sin LLC, o registré una LLC en línea pero no tengo acuerdo operativo ni revisión fiscal de S-Corp.',
      errorEn: 'Share your current business entity setup.',
      errorEs: 'Indica cómo está constituido tu negocio actualmente.',
    },
    {
      field: 'q2BankingSeparation',
      kickerEn: 'Q2 · Banking Separation & Tax Reserves',
      kickerEs: 'P2 · Separación Bancaria y Reserva de Impuestos',
      questionEn:
        'Are personal and business bank accounts / cards 100% separated today, and do you automatically set aside tax and owner-pay reserves?',
      questionEs:
        '¿Están 100% separadas hoy tus cuentas y tarjetas personales de las del negocio, y apartas automáticamente reservas de impuestos y pago de dueño?',
      placeholderEn:
        'e.g., Everything lands in one checking account and I pay groceries and job materials off the same debit card—taxes always sneak up on me in April.',
      placeholderEs:
        'Ej.: Todo entra a la misma cuenta personal y pago materiales y gastos de casa con la misma tarjeta—los impuestos siempre me toman por sorpresa.',
      errorEn: 'Describe how your business and personal banking are currently handled.',
      errorEs: 'Describe cómo manejas hoy tus cuentas bancarias personales y del negocio.',
    },
    {
      field: 'q3InsuranceCoverage',
      kickerEn: 'Q3 · Commercial Insurance Coverage',
      kickerEs: 'P3 · Cobertura de Seguros Comerciales',
      questionEn:
        'What commercial insurance policies do you currently carry (General Liability, Liquor Liability, E&O, Commercial Auto, Workers Comp)—and what venues or clients ask for COIs?',
      questionEs:
        '¿Qué pólizas comerciales tienes hoy (Responsabilidad Civil GL, Licor, Errores y Omisiones, Auto Comercial, Compensación de Trabajadores) y qué clientes te piden certificado COI?',
      placeholderEn:
        'e.g., Only personal auto insurance and a basic $1M GL policy—no Liquor Liability yet, no commercial auto rider for my work van, and wedding venues keep asking for Additional Insured COIs.',
      placeholderEs:
        'Ej.: Solo seguro personal de auto y póliza básica GL—sin cobertura comercial para la camioneta ni certificados COI rápidos para salones o clientes corporativos.',
      errorEn: 'List your current commercial insurance coverage and any known gaps.',
      errorEs: 'Enumera tus seguros actuales y cualquier cobertura que te falte.',
      highlightBorder: true,
    },
    {
      field: 'q4ContractsAndDeposits',
      kickerEn: 'Q4 · Written Contracts, Scope & Deposit Protection',
      kickerEs: 'P4 · Contratos Escritos, Alcance y Anticipos',
      questionEn:
        'Do clients sign a written service agreement before you lock their date—covering non-refundable deposits, scope fences, cancellation terms, and damage/liability waivers?',
      questionEs:
        '¿Firman tus clientes un contrato escrito antes de apartar fecha—cubriendo anticipo no reembolsable, límites de alcance, cancelaciones y deslinde de responsabilidad?',
      placeholderEn:
        'e.g., Handshake deals and Venmo deposits—or a copy-pasted template from Google that has never been reviewed by a local business attorney.',
      placeholderEs:
        'Ej.: Acuerdos verbales por mensaje y anticipos por transferencia, o una plantilla bajada de internet que nunca ha revisado un abogado comercial.',
      errorEn: 'Describe your current written contract and deposit agreement setup.',
      errorEs: 'Describe cómo manejas hoy tus contratos escritos y términos de anticipo.',
    },
    {
      field: 'q5NeededAdvisors',
      kickerEn: 'Q5 · Vetted Local Advisors Still Needed',
      kickerEs: 'P5 · Especialistas Locales Que Aún Necesitas',
      questionEn:
        'Which of our 5 vetted local partner roles do you still need warm introductions to (Business Attorney, Commercial Insurance Broker, CPA/Bookkeeper, Commercial Printer, Digital Marketer)?',
      questionEs:
        '¿Con cuáles de nuestros 5 aliados locales verificados necesitas presentación directa (Abogado de Negocios, Corredor de Seguros Comerciales, Contador/CPA, Imprenta Comercial, Marketing Digital)?',
      placeholderEn:
        'e.g., Need a Business Attorney for a solid client contract + LLC review, a Commercial Insurance Broker for GL/Liquor/Auto, and a CPA who understands service trades. Hold marketing until pricing is live.',
      placeholderEs:
        'Ej.: Necesito Abogado para contrato blindado y LLC, Corredor de Seguros Comerciales y Contador/CPA. Imprenta para tarjetas/uniformes pronto; marketing hasta cerrar precios.',
      errorEn: 'List which vetted local advisors you still need.',
      errorEs: 'Indica qué especialistas locales verificados necesitas todavía.',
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
