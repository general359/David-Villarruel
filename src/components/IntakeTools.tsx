import { deliveryTask, type Phase } from '../lib/deliveryTask';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, generateSafeId } from '../lib/firebase';
import { useLanguage } from '../lib/i18n';
import { draftIdentity, readDraft, type ClientParams } from '../lib/intake';
import type { GeneratedDeliverableResult } from '../lib/deliverables';
import { SITE_CONFIG } from '../config/siteConfig';

export const Practice = createContext(false);

export function PracticeNotice() {
  const { lang } = useLanguage();
  return useContext(Practice) ? (
    <p className="border-l-4 border-burnt bg-linen px-4 py-3 text-sm font-medium" role="status">
      {lang === 'es' ? 'Práctica privada. Los datos se descartan al salir. Sin envíos, pagos ni IA.'
        : 'Private practice. Answers disappear when you leave. No submissions, charges or AI calls.'}
    </p>
  ) : null;
}

type Contact = { fullName: string; businessName: string; email: string };

export function useDraft<T extends Contact>(prefix: string, params: ClientParams, initial: () => T) {
  const practice = useContext(Practice);
  const es = useLanguage().lang === 'es';
  const identified = !!(params.email?.trim() || params.caseId);
  // Unaddressed links belong to one history entry in this tab, never a global default.
  const [key] = useState(() => {
    if (practice) return '';
    if (identified) return prefix + 'v2:' + draftIdentity(params);
    const state = history.state;
    if (state?.draftRoute === location.hash && state?.draftKey) return state.draftKey as string;
    const draftKey = prefix + 'session:' + generateSafeId('draft');
    history.replaceState({ ...state, draftKey, draftRoute: location.hash }, '');
    return draftKey;
  });
  const storage = () => identified ? localStorage : sessionStorage;
  const [base] = useState(initial);
  const [form, setForm] = useState(() => {
    if (practice) return base;
    try { return readDraft(storage(), key, prefix, params, base) || base; }
    catch { return base; }
  });
  const [status, setStatus] = useState<'idle' | 'saved' | 'cleared' | 'failed' | 'mismatch'>('idle');
  const last = useRef(base);
  const finished = useRef(false);
  useEffect(() => {
    if (practice || finished.current || last.current === form) return;
    last.current = form;
    if (params.email && form.email.trim().toLowerCase() !== params.email.trim().toLowerCase()) {
      setStatus('mismatch');
      return;
    }
    try {
      storage().setItem(key, JSON.stringify(form));
      setStatus('saved');
    } catch { setStatus('failed'); }
  }, [form, key, practice, params.email]);

  function clearDraft(submitted = false) {
    if (practice) { setForm(base); return; }
    finished.current = submitted;
    last.current = base;
    if (!submitted) setForm(base);
    try {
      if (identified) storage().setItem(key, 'null');
      else storage().removeItem(key);
      setStatus('cleared');
    } catch { setStatus('failed'); }
  }
  const messages = {
    idle: es ? 'El borrador se guarda al editar.' : 'Draft saves as you type.',
    saved: identified ? (es ? 'Guardado en este dispositivo.' : 'Saved on this device.')
      : (es ? 'Guardado en esta pestaña. Mantenla abierta.' : 'Saved in this tab. Keep it open.'),
    cleared: es ? 'Borrador borrado.' : 'Draft cleared.',
    failed: es ? 'No se pudo actualizar el borrador local.' : 'Could not update your local draft.',
    mismatch: es ? 'El correo cambió. Guardado en pausa.' : 'Email changed. Draft saving paused.',
  };
  return { form, setForm, clearDraft, savedNotice: practice ? (es ? 'Solo práctica' : 'Practice only') : messages[status] };
}

export function focusFirstError() {
  requestAnimationFrame(() => {
    const field = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'center' });
  });
}

export function useDelivery() {
  const practice = useContext(Practice);
  const es = useLanguage().lang === 'es';
  const [deliverable, setDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const task = useRef<ReturnType<typeof deliveryTask<GeneratedDeliverableResult>> | null>(null);

  async function run(submissionId: string, contact: Contact, generate: () => Promise<GeneratedDeliverableResult>) {
    if (practice || task.current) return;
    const id = generateSafeId('deliv');
    task.current = deliveryTask(generate, result =>
      setDoc(doc(db, 'deliverables', id), {
        submissionId, kind: result.kind, lang: result.lang, status: 'draft',
        businessName: contact.businessName.trim().slice(0, 140),
        fullName: contact.fullName.trim().slice(0, 120), email: contact.email.trim().slice(0, 160),
        deliverable: result.deliverable, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      }), (next, result) => {
        if (result) setDeliverable(result);
        setPhase(next);
      });
    await task.current.run();
  }

  function resetDelivery() {
    task.current?.cancel();
    task.current = null;
    setPhase('idle');
    setDeliverable(null);
  }
  const pending = phase === 'generating' || phase === 'saving';
  const message = {
    idle: '',
    generating: es ? 'Preparando tu vista previa…' : 'Preparing your preview…',
    saving: es ? 'Guardando el borrador para revisión…' : 'Saving the draft for review…',
    saved: es ? 'Borrador guardado para revisión. Puedes descargar una copia.' : 'Draft saved for review. You can download a copy below.',
    generateError: es ? 'Recibimos tus respuestas. No pudimos generar la vista previa. Reintenta sin volver a enviar el formulario.'
      : 'Your answers are on file. The preview is unavailable. Retry without resubmitting your answers.',
    saveError: es ? 'Tus respuestas están guardadas. No pudimos confirmar el guardado del borrador. Descarga una copia o reintenta.'
      : 'Your answers are on file. We couldn’t confirm the draft was saved. Download a copy or retry saving.',
  }[phase];
  const failed = phase === 'saveError' || phase === 'generateError';
  function deliveryStatus() {
    return <div className="no-print bg-paper border-l-4 border-burnt p-5 space-y-3 text-sm" role={failed ? 'alert' : 'status'}>
      <p>{message}</p>
      {failed && <div className="flex items-center flex-wrap gap-4">
        <button type="button" className="px-4 py-3 text-white bg-slate-ink" onClick={() => {
          void task.current?.run();
        }}>{phase === 'saveError' ? (es ? 'Reintentar guardado' : 'Retry save') : (es ? 'Reintentar generación' : 'Retry generation')}</button>
        <a className="underline" href={'mailto:' + SITE_CONFIG.contactEmail}>{es ? 'Pedir ayuda' : 'Contact support'}</a>
      </div>}
    </div>;
  }
  return { run, resetDelivery, pending, deliverable, deliveryStatus };
}


// A reload must not invite a second submission. Remember only a confirmed
// reference in this history entry. Never treat it as an authorization token.
export function useReceipt() {
  const practice = useContext(Practice);
  const es = useLanguage().lang === 'es';
  const route = location.hash;
  const [receipt, setReceipt] = useState<string | null>(() =>
    !practice && history.state?.receiptRoute === location.hash ? history.state.receipt : null);
  const [submittedId, setId] = useState<string | null>(null);
  function setSubmittedId(id: string | null) {
    setId(id);
    if (route !== location.hash || practice) return;
    try {
      history.replaceState({ ...history.state, receiptRoute: location.hash, receipt: id }, '');
    } catch { /* The in-memory confirmation is still valid. */ }
  }
  const notice = receipt && !practice ? (
    <section className="p-6 bg-paper border border-hairline rounded-lg space-y-3 break-words" role="status">
      <h2 className="font-display font-bold text-xl">{es ? 'Respuestas recibidas' : 'Answers received'}</h2>
      <p className="text-sm font-mono">Ref {receipt}</p>
      <p>{es ? 'No es necesario enviarlas otra vez. Para consultar el estado de tu revisión, envíanos la referencia.'
        : 'No need to submit again. For your review status, contact us with the reference above.'}</p>
      <a className="block underline" href={'mailto:' + SITE_CONFIG.contactEmail}>{SITE_CONFIG.contactEmail}</a>
      <button type="button" className="text-sm underline" onClick={() => { setReceipt(null); setSubmittedId(null); }}>
        {es ? 'Iniciar un formulario nuevo' : 'Start a separate intake'}
      </button>
    </section>
  ) : null;
  return { submittedId, setSubmittedId, notice };
}
