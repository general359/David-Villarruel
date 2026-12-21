import { useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ClipboardList, FileText, Phone } from 'lucide-react';
import { SpiralCanvasDiagram } from './SpiralCanvasDiagram';
import { getSortedContent } from '../data/getSortedContent';
import { useLanguage } from '../lib/i18n';

export function BundleCredit() {
  const { lang } = useLanguage();
  return lang === 'es'
    ? 'Si compras un paquete dentro de los 7 días naturales de recibir tu plan, descontamos los $195 completos. El descuento excluye el servicio individual de $250.'
    : 'Buy a bundle within 7 calendar days of receiving your plan and we’ll apply the full $195 toward it. The $250 standalone service is excluded.';
}

export function ServiceSteps() {
  const es = useLanguage().lang === 'es';
  const steps = [
    {
      icon: ClipboardList,
      title: es ? 'Responde 8 preguntas' : 'Answer 8 questions',
      text: es ? 'Cuéntanos cómo cotizas, haces el trabajo y cobras. Enviar tus respuestas no genera un cargo ni reserva una cita.'
        : 'Tell us how you quote, do the work and get paid. Submitting your answers won’t charge you or book a call.',
    },
    {
      icon: FileText,
      title: es ? 'Recibe tu plan en 1–2 días hábiles' : 'Get your plan in 1–2 business days',
      text: es ? 'Después del pago y la reserva, revisamos el borrador preparado con IA. Cada prioridad incluye una cita de tu respuesta y una pregunta para confirmar lo que falta.'
        : 'Next, pay and book your call. We review the AI draft. Each priority quotes your answer and includes a question to check our interpretation.',
    },
    {
      icon: Phone,
      title: es ? 'Revisemos el plan en 30 minutos' : 'Talk it through in 30 minutes',
      text: es ? 'En la llamada repasamos qué cambiar primero y cómo medirlo. Puedes aplicar el plan por tu cuenta o contratarnos para crear herramientas a medida.'
        : 'On the call, we discuss what to change first and how to track it. Use the plan yourself or hire us separately to build the tools.',
    },
  ];
  return (
    <ol className="grid gap-7 md:grid-cols-3 md:gap-10">
      {steps.map(({ icon: Icon, title, text }, i) => (
        <li key={i}>
          <div className="flex gap-3 items-center text-[#99421c] mb-3">
            <Icon size={22} strokeWidth={1.7} aria-hidden />
            <span className="font-mono text-xs">{es ? 'PASO' : 'STEP'} 0{i + 1}</span>
          </div>
          <h3 className="font-display text-lg font-bold tracking-tight">{title}</h3>
          <p className="text-slate-muted text-[15px] mt-2 leading-relaxed">{text}</p>
        </li>
      ))}
    </ol>
  );
}

export function PlanPreview({ onPricing, index, select }: {
  onPricing: () => void;
  index: number;
  select: (index: number) => void;
}) {
  const { lang } = useLanguage();
  const es = lang === 'es';
  const choices = getSortedContent(lang).deliverablePreviews;
  const preview = choices[index];
  return (
    <div className="grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-16">
      <div>
        <h2 className="font-display text-3xl font-bold tracking-tight">
          {es ? 'El plan y las herramientas opcionales' : 'Your plan and optional tools'}
        </h2>
        <p className="my-4 text-slate-muted leading-relaxed">
          {es ? 'La evaluación de $195 incluye el plan de una página y la llamada. Las herramientas se venden por separado.'
            : 'The $195 assessment includes the one-page plan and call. Custom tools are priced separately.'}
        </p>
        <div role="group" aria-label={es ? 'Vistas previas' : 'Sample documents'} className="divide-y divide-hairline border-y border-hairline">
          {choices.map((choice, i) => (
            <button type="button" key={choice.id} aria-pressed={i === index} onClick={() => select(i)}
              className="w-full py-4 text-left flex items-center justify-between gap-3 font-medium hover:text-[#99421c] aria-pressed:text-[#99421c] aria-pressed:font-bold">
              {choice.tabLabel}
              {i === index && <ArrowRight size={18} aria-hidden />}
            </button>
          ))}
        </div>
        <button type="button" onClick={onPricing} className="mt-6 font-semibold underline underline-offset-4">
          {es ? 'Ver precios y paquetes' : 'See pricing and bundles'}
        </button>
      </div>
      <article aria-live="polite" aria-atomic="true" className="border border-hairline bg-paper p-5 sm:p-8 shadow-[5px_5px_0_#e8e3d8]">
        <p className="font-mono text-xs text-[#99421c] uppercase tracking-wide">{preview.brickTag}</p>
        <h3 className="font-display font-bold text-2xl mt-2">{preview.title}</h3>
        <p className="text-sm my-3 text-slate-muted">{preview.caption}</p>
        <p className="text-sm font-semibold mb-4">{es ? 'Ejemplo ilustrativo con datos ficticios.' : 'Illustration only. All figures are hypothetical.'}</p>
        <dl className="text-sm">
          {preview.rows.map(row => (
            <div key={row.label} className="border-t border-hairline py-3 grid sm:grid-cols-[1fr_2fr] gap-1 sm:gap-5">
              <dt className="font-semibold">{row.label}</dt>
              <dd className="text-slate-muted">{row.value}</dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  );
}

export function ServiceHome({ onStart, onPricing, cta }: { onStart: () => void; onPricing: () => void; cta: string }) {
  const es = useLanguage().lang === 'es';
  const preview = useRef<HTMLElement>(null);
  const [index, select] = useState(0);
  return (
    <>
      <section className="w-full mx-auto px-3 sm:px-6 pt-7 lg:pt-9 pb-10 text-center">
        <p className="font-mono text-[11px] sm:text-xs tracking-widest uppercase text-[#99421c]">
          {es ? 'Para profesionales independientes y contratistas' : 'For independent service pros and trade crews'}
        </p>
        <h1 className="mt-3 font-display font-bold tracking-[-0.04em] leading-[1.12] text-balance text-[clamp(1.9rem,3.6vw,3.25rem)]">
          {es ? '¿Cobras por todo el trabajo que haces?' : 'Are you charging for all the work you do?'}
        </h1>
        <p className="mx-auto max-w-[680px] mt-4 text-[15px] sm:text-lg text-slate-muted leading-relaxed text-balance">
          {es ? 'Revisamos cómo cotizas, trabajas y cobras. Por $195, recibes un plan de una página en 1–2 días hábiles y una llamada de 30 minutos para decidir qué cambiar primero.'
            : 'We review how you quote, work and get paid. For $195, get a one-page plan in 1–2 business days and a 30-minute call to decide what to fix first.'}
        </p>
        <div className="mt-4">
          <SpiralCanvasDiagram />
        </div>
        <div className="mt-3 flex items-center justify-center gap-3 flex-wrap">
            <button type="button" onClick={onStart} className="inline-flex items-center gap-3 px-5 py-3 text-white bg-[#ad491e] hover:bg-[#913d19] font-semibold text-sm">
              {cta} <ArrowRight size={18} aria-hidden />
            </button>
            <button type="button" onClick={() => {
              select(0);
              preview.current?.focus({ preventScroll: true });
              preview.current?.scrollIntoView({ block: 'start' });
            }} className="inline-flex items-center gap-2 px-5 py-3 border border-hairline bg-paper font-medium text-sm hover:border-slate-ink">
              {es ? 'Ver un plan de ejemplo' : 'See a sample plan'} <ArrowDown size={16} aria-hidden />
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-muted">
            {es ? 'Clientes nuevos · Comienza con Launchpad. Responde 8 preguntas y luego paga y reserva.' : 'New clients start with Launchpad. Answer 8 questions, then pay and book.'}
          </p>
      </section>
      <section className="bg-paper border-y border-hairline">
        <div className="max-w-7xl mx-auto px-6 py-10 lg:py-12">
          <h2 className="sr-only">{es ? 'Cómo funciona' : 'How it works'}</h2>
          <ServiceSteps />
        </div>
      </section>
      <section ref={preview} tabIndex={-1} aria-label={es ? 'Plan de ejemplo' : 'Sample plan'} className="scroll-mt-16 w-full max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <PlanPreview index={index} select={select} onPricing={onPricing} />
        <div className="mt-10 border-t border-hairline pt-6 flex flex-wrap items-center justify-between gap-5">
          <p className="max-w-2xl text-sm leading-relaxed text-slate-muted"><BundleCredit /></p>
          <button type="button" onClick={onStart} className="inline-flex items-center gap-3 px-5 py-3 text-white bg-[#ad491e] hover:bg-[#913d19] font-semibold text-sm">
            {cta} <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </section>
    </>
  );
}
