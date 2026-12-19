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
  introEn:
    'Tell us how leads hit your phone and where deals stall. We will turn your raw answers into 15-second Phone/DM/Text triage auto-responders, a 4-phase consultative sales playbook, and zero-discount price objection counter cards.',
  introEs:
    'Cuéntanos cómo llegan tus prospectos y dónde se frenan las ventas. Convertiremos tus respuestas en respuestas de filtro en 15 segundos, un manual consultivo de 4 fases y tarjetas anti-objeciones sin descuentos.',
  submitLabelEn: 'Lock In 06. Connecting & Build Playbook',
  submitLabelEs: 'Guardar 06. Conexión y Generar Manual',
  generatingLabelEn: 'Generating 15-Second Triage Scripts, Sales Playbook & Objection Cards...',
  generatingLabelEs: 'Generando Guiones de Filtro, Manual Consultivo y Tarjetas Anti-Objeciones...',
  lockedBannerEn: '06. Connecting Intake Locked In',
  lockedBannerEs: '06. Conexión Guardado',
  successHeadlineEn: "You're all set—your automated 06. Connecting sales playbook is ready below.",
  successHeadlineEs: 'Listo—tu manual automatizado de ventas de 06. Conexión está listo abajo.',
  successSubEn:
    'Copy your 15-second Phone/DM/Text auto-responders, review the 4-phase consultative deposit close, and print your zero-discount objection counter cards.',
  successSubEs:
    'Copia tus respuestas de filtro en 15 segundos, repasa las 4 fases hacia el anticipo y guarda tus tarjetas anti-objeciones sin descuentos.',
  questions: [
    {
      field: 'q1LeadChannels',
      kickerEn: 'Q1 · Where Inbound Leads Come From',
      kickerEs: 'P1 · De Dónde Llegan tus Prospectos',
      questionEn:
        'Where do most of your inquiries show up today (phone calls while on a job, SMS texts, Instagram DMs, referrals, Thumbtack/Google)?',
      questionEs:
        '¿Por qué canales te llegan la mayoría de los prospectos hoy (llamadas mientras trabajas, mensajes SMS/WhatsApp, DMs de Instagram, referidos, Google)?',
      placeholderEn:
        'e.g., 50% Instagram DMs and word-of-mouth texts, 30% missed calls while I’m on-site, 20% Google Business Profile calls and web form submissions.',
      placeholderEs:
        'Ej.: 50% DMs de Instagram y mensajes de WhatsApp por recomendación, 30% llamadas perdidas mientras trabajo en campo, 20% Google.',
      errorEn: 'List the channels where your leads currently come in.',
      errorEs: 'Indica los canales por donde llegan tus prospectos hoy.',
    },
    {
      field: 'q2FirstQuestions',
      kickerEn: 'Q2 · What Prospects Ask First',
      kickerEs: 'P2 · Qué Preguntan Primero los Prospectos',
      questionEn:
        'What are the exact first 1–2 questions prospects send you—especially the price-shoppers who ask "how much?" with zero context?',
      questionEs:
        '¿Cuáles son las primeras 1 o 2 preguntas exactas que te hacen—especialmente quienes solo preguntan "¿cuánto cobras?" sin dar detalles?',
      placeholderEn:
        'e.g., "How much do you charge for a wedding?" or "Are you available next Saturday and what is your hourly rate?" without sharing guest count, location, or scope.',
      placeholderEs:
        'Ej.: "¿Cuánto cobras por evento?" o "¿Cuánto la hora?" sin compartir fecha, número de personas, ubicación ni alcance.',
      errorEn: 'Share what prospects typically ask in their first message or call.',
      errorEs: 'Comparte qué suelen preguntar los prospectos en su primer contacto.',
    },
    {
      field: 'q3TopObjections',
      kickerEn: 'Q3 · Top 3 Price or Timing Objections',
      kickerEs: 'P3 · Tus 3 Objeciones Más Comunes de Precio o Tiempo',
      questionEn:
        'What are the top 3 pushbacks you hear when you quote your real price ("too expensive," "I need to think about it," "another guy quoted half")?',
      questionEs:
        '¿Cuáles son las 3 objeciones que más escuchas al dar tu precio real ("está muy caro", "déjame pensarlo", "otro me cotizó menos")?',
      placeholderEn:
        'e.g., "That’s more than we budgeted," "Let me talk to my spouse and get back to you," and "Another bartender/painter quoted $400 less—can you match it?"',
      placeholderEs:
        'Ej.: "Se sale de nuestro presupuesto", "Déjame consultarlo con mi pareja y te aviso", y "Otro proveedor me dio un precio más bajo, ¿me lo igualas?"',
      errorEn: 'Share the top 3 price or timing objections you hear.',
      errorEs: 'Comparte las 3 objeciones principales de precio o tiempo que escuchas.',
      highlightBorder: true,
    },
    {
      field: 'q4WhereLeadsGhost',
      kickerEn: 'Q4 · Where Good Leads Currently Ghost',
      kickerEs: 'P4 · Dónde Dejan de Responder Buenos Prospectos',
      questionEn:
        'At what exact step do qualified prospects go silent—after you send a long custom PDF, after giving a ballpark over text, or before paying the deposit?',
      questionEs:
        '¿En qué punto exacto dejan de contestar los buenos prospectos—después de enviar una cotización larga, tras dar un precio por mensaje o antes de pagar el anticipo?',
      placeholderEn:
        'e.g., I spend 45 minutes writing a custom quote and email it over, they say "looks great, we’ll review tonight," and then disappear with no clear deadline.',
      placeholderEs:
        'Ej.: Paso 45 minutos armando una cotización personalizada por correo, dicen "se ve súper, lo reviso hoy" y después desaparecen sin fecha límite.',
      errorEn: 'Describe where qualified leads currently drop off or ghost.',
      errorEs: 'Describe en qué paso suelen desaparecer tus buenos prospectos.',
    },
    {
      field: 'q5BookingGoal',
      kickerEn: 'Q5 · Calm Path to Paid Deposit',
      kickerEs: 'P5 · Cierre Tranquilo Hacia el Anticipo',
      questionEn:
        'What does your ideal booking flow look like from first inquiry to deposit paid—quick 10-minute call, menu tier pick, and instant payment link?',
      questionEs:
        '¿Cómo debería verse tu cierre ideal desde el primer mensaje hasta el anticipo pagado—llamada breve de 10 minutos, elección de paquete y enlace de pago inmediato?',
      placeholderEn:
        'e.g., Quick text triage -> 10-minute phone fit check -> pick Good/Better/Best package on the call -> send 50% deposit invoice valid for 48 hours to lock their date.',
      placeholderEs:
        'Ej.: Filtro breve por mensaje -> llamada consultiva de 10 min -> elegir paquete Bueno/Mejor/Óptimo -> enviar enlace de anticipo del 50% válido 48 horas.',
      errorEn: 'Outline how you want qualified leads to move to a paid deposit.',
      errorEs: 'Describe cómo deseas llevar a los prospectos calificados hacia el anticipo.',
    },
  ],
  nextBrick: {
    kickerEn: 'Next Brick in Spiral · Block 4: Ownership',
    kickerEs: 'Siguiente Pieza de la Espiral · Bloque 4: Propiedad',
    titleEn: 'Continue to 07. Protection',
    titleEs: 'Continuar a 07. Protección',
    descEn:
      'Protect the cashflow you just engineered. Audit your entity, Profit First bank separation, insurance/contract gaps, and VIP local partner handoffs next.',
    descEs:
      'Protege el flujo que acabas de construir. Audita ahora tu entidad legal, separación bancaria Profit First, seguros/contratos y enlaces con aliados locales VIP.',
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
