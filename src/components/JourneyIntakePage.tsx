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
  introEn:
    'Walk us through how a client currently moves from paying their deposit to job completion. We will turn your raw answers into a 4-stage operational journey blueprint and a plain-spoken "What to Expect" Map you can send right after booking.',
  introEs:
    'Cuéntanos cómo avanza hoy un cliente desde que paga su anticipo hasta que terminas el trabajo. Convertiremos tus respuestas en un plano operativo de 4 etapas y un mapa cliente "Qué Esperar" listo para enviar tras reservar.',
  submitLabelEn: 'Lock In 03. Journey & Build Blueprint',
  submitLabelEs: 'Guardar 03. Recorrido y Generar Plano',
  generatingLabelEn: 'Generating 4-Stage Journey Blueprint & Client "What to Expect" Map...',
  generatingLabelEs: 'Generando Plano de 4 Etapas y Mapa Cliente "Qué Esperar"...',
  lockedBannerEn: '03. Journey Intake Locked In',
  lockedBannerEs: '03. Recorrido Guardado',
  successHeadlineEn: "You're all set—your automated 03. Journey blueprint is ready below.",
  successHeadlineEs: 'Listo—tu plano automatizado de 03. Recorrido está listo abajo.',
  successSubEn:
    'Review your 4-stage operational journey (Booking -> Prep -> Delivery -> Closeout) and your client-facing "What to Expect" Map—ready to text, email, or print.',
  successSubEs:
    'Revisa tu plano operativo en 4 etapas (Reserva -> Preparación -> Entrega -> Cierre) y tu mapa cliente "Qué Esperar"—listo para enviar por mensaje, correo o imprimir.',
  questions: [
    {
      field: 'q1BookingToStart',
      kickerEn: 'Q1 · Right After Deposit Paid (Booking Handoff)',
      kickerEs: 'P1 · Justo Después del Anticipo (Arranque)',
      questionEn:
        'What currently happens in the first 24–48 hours after a client pays their deposit or signs on? What do you send, and what gets missed?',
      questionEs:
        '¿Qué ocurre actualmente en las primeras 24 a 48 horas después de que un cliente paga su anticipo? ¿Qué envías hoy y qué suele olvidarse?',
      placeholderEn:
        'e.g., I text "thanks, got it" and put them on my phone calendar, then usually don’t message again until the week of the event when I realize I still need venue contact info and final guest count.',
      placeholderEs:
        'Ej.: Solo mando un mensaje de "gracias, recibido" y los anoto en mi calendario, pero no vuelvo a escribir hasta días antes cuando me falta información clave del lugar.',
      errorEn: 'Describe what happens right after a client pays their deposit.',
      errorEs: 'Describe qué pasa justo después de que el cliente paga su anticipo.',
    },
    {
      field: 'q2PrepConfusion',
      kickerEn: 'Q2 · Prep Friction & Unprepared Clients',
      kickerEs: 'P2 · Confusión y Falta de Preparación del Cliente',
      questionEn:
        'Where do clients show up unprepared, misunderstand what they need to provide, or slow down your start time on job day?',
      questionEs:
        '¿En qué momento llegan los clientes sin preparación, malinterpretan lo que deben tener listo o retrasan tu inicio el día del trabajo?',
      placeholderEn:
        'e.g., Hosts forget to buy ice/alcohol quantities on time, kitchen counters aren’t cleared before cabinet prep, cars are still packed with personal items, or no gate/parking code is shared.',
      placeholderEs:
        'Ej.: No despejan el área antes de llegar, olvidan comprar insumos acordados, no comparten código de acceso o estacionamiento, o llegan tarde a la cita.',
      errorEn: 'Share where clients most commonly get confused or show up unprepared.',
      errorEs: 'Indica dónde suelen confundirse o llegar sin preparación tus clientes.',
      highlightBorder: true,
    },
    {
      field: 'q3DeliveryTouchpoints',
      kickerEn: 'Q3 · Arrival & Job-Day Expectations',
      kickerEs: 'P3 · Expectativas el Día de Entrega',
      questionEn:
        'What does a smooth arrival, mid-job check-in, and final walk-through look like—and what should clients know ahead of time about noise, timing, or access?',
      questionEs:
        '¿Cómo se ve una llegada fluida, actualización en proceso y recorrido final—y qué debe saber el cliente con anticipación sobre tiempos, ruido o accesos?',
      placeholderEn:
        'e.g., We text 30 min out, arrive 90 min before doors open, need a 10x10 shaded space + 110v outlet, and do a 5-min host check-in right before service starts.',
      placeholderEs:
        'Ej.: Avisamos 30 min antes de llegar, requerimos acceso libre y corriente eléctrica, enviamos foto de avance al mediodía y hacemos recorrido final de 5 minutos.',
      errorEn: 'Outline your key job-day expectations and touchpoints.',
      errorEs: 'Describe tus expectativas y puntos de contacto el día de entrega.',
    },
    {
      field: 'q4UpdateChasing',
      kickerEn: 'Q4 · Eliminating "Just Checking In" Phone Blow-Ups',
      kickerEs: 'P4 · Eliminar Mensajes de "¿Cómo Vamos?"',
      questionEn:
        'At what point in the process do clients blow up your phone asking for updates, timing, or "are we still on for Friday?"',
      questionEs:
        '¿En qué momento del proceso te saturan el celular preguntando por actualizaciones, horarios o confirmando si seguimos en pie?',
      placeholderEn:
        'e.g., 3–5 days before the event asking what time we arrive and what they still owe, or mid-week during multi-day paint jobs asking when they can use their kitchen again.',
      placeholderEs:
        'Ej.: 3 a 5 días antes preguntando hora exacta de llegada y saldo pendiente, o a mitad de semana preguntando cuándo terminaremos y cuándo pueden usar el espacio.',
      errorEn: 'Share when clients typically blow up your phone asking for updates.',
      errorEs: 'Indica en qué momento los clientes suelen escribirte buscando actualizaciones.',
    },
    {
      field: 'q5PostJobCloseout',
      kickerEn: 'Q5 · Post-Job Closeout & Follow-Up',
      kickerEs: 'P5 · Cierre Post-Trabajo y Seguimiento',
      questionEn:
        'What happens right after the job ends today—care instructions, thank-you follow-up, Google review request, or rebooking / referral prompt?',
      questionEs:
        '¿Qué ocurre hoy justo al terminar el trabajo—instrucciones de cuidado, seguimiento de agradecimiento, solicitud de reseña en Google o recordatorio de reserva futura?',
      placeholderEn:
        'e.g., Usually nothing once we pack up—I mean to ask for Google reviews and send care tips or next-season maintenance reminders, but I get buried in the next job.',
      placeholderEs:
        'Ej.: Casi nada después de recoger—quiero pedir reseña en Google y mandar cuidados o recordatorio de mantenimiento, pero el siguiente trabajo me absorbe.',
      errorEn: 'Describe what happens right after job completion today.',
      errorEs: 'Describe qué pasa actualmente justo al terminar un trabajo.',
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
