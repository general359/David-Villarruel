import { useState } from 'react';
import { getSortedContent } from '../data/getSortedContent';
import type { SpiralBlockId } from '../data/sortedContent';
import { useLanguage } from '../lib/i18n';

type Zone = 'launchpad' | SpiralBlockId | 'horizon';

// Turns are measured clockwise from the right of the Launchpad.
const stops = [
  { id: 'identity', turn: 0.625, side: -1, row: -1,
    en: ['Which jobs are worth taking?', 'Do you rewrite every quote for customers who only ask about price?', 'A clear offer spells out who it suits and what counts as extra.'],
    es: ['¿Qué trabajos te convienen?', '¿Rehaces cada cotización para clientes que solo preguntan por el precio?', 'Una oferta clara indica a quién le sirve y qué se cobra aparte.'] },
  { id: 'curate', turn: 1.875, side: 1, row: -1,
    en: ['Where do mistakes repeat?', 'Does the crew call you to check the same details on every job?', 'A shared checklist defines what to prepare, who checks it and when the job is done.'],
    es: ['¿Dónde se repiten los errores?', '¿Tu equipo te llama para confirmar los mismos detalles en cada trabajo?', 'Una lista común indica qué preparar, quién lo revisa y cuándo termina el trabajo.'] },
  { id: 'cashflow', turn: 2.125, side: 1, row: 1,
    en: ['What goes unbilled?', 'When a job runs long, do the extra hours make it onto the invoice?', 'A pricing sheet shows what the quote covers and which changes need approval.'],
    es: ['¿Qué queda sin cobrar?', 'Cuando un trabajo se alarga, ¿las horas extra aparecen en la factura?', 'Una hoja de precios aclara qué incluye la cotización y qué cambios requieren aprobación.'] },
  { id: 'ownership', turn: 3.375, side: -1, row: 1,
    en: ['What do you keep per job?', 'Can you see which jobs paid off, or just what’s in the bank?', 'A weekly scorecard puts collections and job costs side by side.'],
    es: ['¿Cuánto te queda por trabajo?', '¿Sabes qué trabajos fueron rentables o solo cuánto hay en el banco?', 'Un tablero semanal permite comparar los cobros con el costo de cada trabajo.'] },
] as const;

function point(turn: number) {
  const angle = turn * Math.PI * 2;
  const radius = 40 + turn * 28;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius].map(n => Number(n.toFixed(2)));
}

// Each segment is a separate hit area along the same continuous path.
const segments = stops.map((stop, index) => {
  const from = index ? (stop.turn + stops[index - 1].turn) / 2 : 0;
  const to = index === stops.length - 1 ? 4.25 : (stop.turn + stops[index + 1].turn) / 2;
  const path = Array.from({ length: 145 }, (_, i) => point(from + (to - from) * i / 144).join(','));
  return { ...stop, path: 'M' + path.join(' L'), dot: point(stop.turn) };
});

export function SpiralCanvasDiagram() {
  const { lang } = useLanguage();
  const es = lang === 'es';
  const { spiralBlocks, spiralOuter } = getSortedContent(lang);
  const [active, select] = useState<Zone>('launchpad');
  const current = segments.find(stop => stop.id === active);
  const [, question, outcome] = current ? current[lang] : active === 'horizon'
    ? es
      ? ['', '¿Las decisiones se acumulan cuando te ausentas?', 'El plan de capacidad distingue qué puedes delegar ahora y cuándo evaluar una contratación.']
      : ['', 'Do decisions pile up when you take a day off?', 'A capacity plan separates what you can delegate now from when to consider hiring.']
    : es
      ? ['', '¿Tu agenda está llena y aún no sabes qué trabajos te convienen?', 'Elige un área de la espiral para ver qué vale la pena revisar.']
      : ['', 'Booked solid but unsure which jobs are worth repeating?', 'Choose an area of the Spiral to see what to look for.'];
  const accent = '#ad491e';
  const ink = '#30363b';

  return (
    <div role="group" aria-label={es ? 'Espiral interactiva de Sorted Ventures' : 'Sorted Ventures interactive Spiral'} className="w-full text-center">
      <div className="relative mx-auto w-full max-w-[420px] aspect-[420/370]">
        <svg viewBox="-210 -180 420 370" aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible select-none" fill="none">
          <path d="M-180 0H180 M0 -177V165" stroke="#c5bfb2" strokeDasharray="2 5" />
          {Array.from({ length: 72 }, (_, i) => (
            <path key={i} transform={'rotate(' + i * 5 + ')'} d={i % 3 ? 'M0 -166v3' : 'M0 -169v6'} stroke="#afa99c" />
          ))}
          <circle r="159" stroke={active === 'horizon' ? accent : '#817f77'} strokeWidth={active === 'horizon' ? 2.5 : 1.2} strokeDasharray="5 4" />
          <circle r="159" stroke="transparent" strokeWidth="20" className="cursor-pointer" onClick={() => select('horizon')} />
          {segments.map(({ id, path }) => (
            <g key={id} className="cursor-pointer" onClick={() => select(id)}>
              {active === id && <path d={path} stroke="#e9dac9" strokeWidth="15" strokeLinecap="round" />}
              <path d={path} stroke={active === id ? accent : ink} strokeWidth={active === id ? 3 : 1.7} />
              <path d={path} stroke="transparent" strokeWidth="26" />
            </g>
          ))}
          {segments.map(({ id, dot: [x, y], side, row }) => {
            const leader = 'M' + x + ',' + y + ' L' + 125 * side + ',' + 108 * row + ' H' + 193 * side;
            return (
              <g key={id} onClick={() => select(id)} className="cursor-pointer">
                <path d={leader} stroke="#f4f1ea" strokeWidth="6" />
                <path d={leader} stroke={active === id ? accent : '#928779'} strokeWidth={active === id ? 2 : 1.3} />
                <circle cx={x} cy={y} r={active === id ? 10 : 7} fill={active === id ? ink : accent} stroke="#f4f1ea" strokeWidth="3" />
                <circle cx={x} cy={y} r="14" fill="transparent" />
              </g>
            );
          })}
        </svg>

        <button type="button" onClick={() => select('launchpad')} aria-pressed={active === 'launchpad'}
          className="absolute top-[48.65%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full aspect-square w-[21%] bg-slate-ink text-white flex flex-col items-center justify-center aria-pressed:bg-[#ad491e] aria-pressed:ring-1 ring-offset-2 ring-offset-bone ring-[#ad491e]">
          <span className="font-mono text-[9px] min-[390px]:text-[11px] uppercase tracking-wide">Launchpad</span>
          <span className="font-display font-bold text-base sm:text-xl">$195</span>
        </button>
        {segments.map(stop => {
          const block = spiralBlocks.find(b => b.id === stop.id)!;
          return (
            <button key={stop.id} type="button" aria-pressed={active === stop.id} onClick={() => select(stop.id)}
              className={'absolute -translate-y-1/2 min-h-11 p-1 md:p-2 md:w-44 lg:w-64 group ' +
                (stop.row < 0 ? 'top-[19.46%] ' : 'top-[77.84%] ') +
                (stop.side < 0 ? 'left-0 md:left-auto md:right-[96%] md:text-right' : 'right-0 md:right-auto md:left-[96%] md:text-left')}>
              <span className="bg-bone px-1 py-1 text-sm sm:text-base font-display font-bold group-hover:underline underline-offset-4 group-aria-pressed:underline group-aria-pressed:text-[#99421c]">
                <span className="hidden md:inline font-mono font-medium text-xs text-[#99421c]">0{block.ringNumber} / </span>
                {block.name}
              </span>
              <span className="hidden md:block px-1 text-sm text-slate-muted mt-1">{stop[lang][0]}</span>
            </button>
          );
        })}
        <button type="button" aria-pressed={active === 'horizon'} onClick={() => select('horizon')}
          className="absolute top-[91.6%] left-1/2 -translate-y-1/2 -translate-x-1/2 min-h-11 px-2 font-display text-sm font-bold hover:underline aria-pressed:underline underline-offset-4 aria-pressed:text-[#99421c]">
          <span className="bg-bone px-3 py-1">{spiralOuter.name}</span>
        </button>
      </div>
      <p aria-live="polite" className="min-h-14 mx-auto max-w-2xl text-sm leading-relaxed text-slate-muted text-balance">
        <strong className="block text-base text-slate-ink">{question}</strong>
        <span className="block mt-1">{outcome}</span>
      </p>
    </div>
  );
}
