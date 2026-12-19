import { useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CreditCard,
  ExternalLink,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { SITE_CONFIG, triggerSubmissionWebhook } from '../config/siteConfig';
import { getSortedContent } from '../data/getSortedContent';
import type { LaunchpadIndustryPreset } from '../data/sortedContent';
import {
  generateAutomatedDeliverable,
  type GeneratedDeliverableResult,
} from '../lib/deliverables';
import {
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  type ReferralSource,
  type RevenueTier,
  type TeamSize,
} from '../lib/firebase';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { DeliverableViewer } from './DeliverableViewer';
import { KamonMark } from './KamonMark';

interface Step0DiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedNote?: string;
  onContinueToPositioning?: (params: { name: string; business: string; email: string }) => void;
}

const REVENUE_TIERS: { value: RevenueTier; en: string; es: string }[] = [
  { value: 'Solo Operator', en: 'Solo', es: 'Solo' },
  { value: '$100k–$500k', en: '$100k–$500k', es: '$100k–$500k' },
  { value: '$500k–$2M+', en: '$500k–$2M+', es: '$500k–$2M+' },
];

const TEAM_SIZES: { value: TeamSize; en: string; es: string }[] = [
  { value: 'Solo', en: 'Solo', es: 'Solo' },
  { value: '1–2 Helpers', en: '1–2 Helpers', es: '1–2 Ayudantes' },
  { value: '2–3+ Crews', en: '2–3+ Crews', es: '2–3+ Cuadrillas' },
];

const REFERRAL_SOURCES: { value: ReferralSource; en: string; es: string }[] = [
  { value: 'Partner Referral', en: 'Partner Referral', es: 'Referido por Aliado' },
  { value: 'Sorted Alumni', en: 'Sorted Alumni', es: 'Ex-cliente de Sorted' },
  { value: 'Social Media', en: 'Social Media', es: 'Redes Sociales' },
  { value: 'Search / Direct', en: 'Search / Direct', es: 'Búsqueda / Directo' },
  { value: 'Other', en: 'Other', es: 'Otro' },
];

const CALL_WINDOWS: { value: string; en: string; es: string }[] = [
  {
    value: 'Weekday Mornings (8am–11am)',
    en: 'Weekday Mornings (8am–11am)',
    es: 'Mañanas entre semana (8am–11am)',
  },
  {
    value: 'Weekday Midday (11am–2pm)',
    en: 'Weekday Midday (11am–2pm)',
    es: 'Mediodía entre semana (11am–2pm)',
  },
  {
    value: 'Weekday Late Afternoon (3pm–6pm)',
    en: 'Weekday Late Afternoon (3pm–6pm)',
    es: 'Tarde entre semana (3pm–6pm)',
  },
  {
    value: 'Flexible — Text Me Options',
    en: 'Flexible — Text Me Options',
    es: 'Flexible — Mándame opciones por texto',
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  fullName: string;
  businessName: string;
  industryPreset: LaunchpadIndustryPreset;
  industry: string;
  revenueTier: RevenueTier;
  teamSize: TeamSize;
  webOrSocial: string;
  referralSource: ReferralSource;
  email: string;
  phone: string;
  preferredCallWindow: string;
  q1WhoPays: string;
  q2WhyPickYou: string;
  q3FindAndBook: string;
  q4Communication: string;
  q5HowPaid: string;
  q6ToolsAndWork: string;
  q7HelpAndMoney: string;
  q8Goal: string;
}

const INITIAL_STATE: FormState = {
  fullName: '',
  businessName: '',
  industryPreset: 'mixed',
  industry: '',
  revenueTier: 'Solo Operator',
  teamSize: 'Solo',
  webOrSocial: '',
  referralSource: 'Search / Direct',
  email: '',
  phone: '',
  preferredCallWindow: CALL_WINDOWS[0].value,
  q1WhoPays: '',
  q2WhyPickYou: '',
  q3FindAndBook: '',
  q4Communication: '',
  q5HowPaid: '',
  q6ToolsAndWork: '',
  q7HelpAndMoney: '',
  q8Goal: '',
};

export function Step0DiagnosticModal({
  isOpen,
  onClose,
  preselectedNote,
  onContinueToPositioning,
}: Step0DiagnosticModalProps) {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const { industryPresets, launchpadQuestions } = useMemo(() => getSortedContent(lang), [lang]);

  const [part, setPart] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const [deliverable, setDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingDeliverable, setGeneratingDeliverable] = useState(false);
  const [deliverableError, setDeliverableError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const partQuestions = useMemo(
    () => launchpadQuestions.filter((q) => q.part === part),
    [launchpadQuestions, part]
  );

  if (!isOpen) return null;

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePresetChange = (presetId: LaunchpadIndustryPreset) => {
    const preset = industryPresets.find((p) => p.id === presetId);
    setForm((prev) => ({
      ...prev,
      industryPreset: presetId,
      industry:
        !prev.industry.trim() && preset?.sampleTrade ? preset.sampleTrade : prev.industry,
    }));
  };

  const validatePart = (targetPart: 1 | 2 | 3): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (targetPart === 1) {
      if (form.fullName.trim().length < 2 || form.fullName.trim().length > 120) {
        nextErrors.fullName = isEs
          ? 'Ingresa tu nombre completo (2–120 caracteres).'
          : 'Enter your full name (2–120 characters).';
      }
      if (form.businessName.trim().length < 1 || form.businessName.trim().length > 140) {
        nextErrors.businessName = isEs
          ? 'Ingresa el nombre de tu negocio.'
          : 'Enter your business name.';
      }
      if (form.industry.trim().length < 2 || form.industry.trim().length > 120) {
        nextErrors.industry = isEs
          ? 'Indica tu servicio o giro de oficio.'
          : 'Specify your service or trade industry.';
      }
      if (!EMAIL_REGEX.test(form.email.trim()) || form.email.trim().length > 160) {
        nextErrors.email = isEs
          ? 'Ingresa un correo válido para enviarte tu Hoja de Ruta.'
          : 'Enter a valid email address so we can deliver your Roadmap.';
      }
      if (form.phone.trim().length < 7 || form.phone.trim().length > 40) {
        nextErrors.phone = isEs
          ? 'Ingresa un número de teléfono o texto (mínimo 7 dígitos).'
          : 'Enter a phone or text number (at least 7 digits).';
      }
    }

    const qs = launchpadQuestions.filter((q) => q.part === targetPart);
    for (const q of qs) {
      const val = form[q.key].trim();
      if (val.length < 5) {
        nextErrors[q.key] = isEs
          ? 'Comparte una respuesta breve con tus palabras (mínimo 5 caracteres).'
          : 'Please share a quick plain-English answer (at least 5 characters).';
      } else if (val.length > 2000) {
        nextErrors[q.key] = isEs
          ? 'Mantén esta respuesta debajo de 2,000 caracteres.'
          : 'Keep this answer under 2,000 characters.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validatePart(part)) {
      setPart((prev) => (prev === 1 ? 2 : 3));
    }
  };

  const runDeliverableGeneration = async (snapshotForm: FormState, submissionId: string) => {
    setGeneratingDeliverable(true);
    setDeliverableError(null);
    try {
      const result = await generateAutomatedDeliverable('launchpad', lang, {
        fullName: snapshotForm.fullName.trim(),
        businessName: snapshotForm.businessName.trim(),
        industry: snapshotForm.industry.trim(),
        revenueTier: snapshotForm.revenueTier,
        teamSize: snapshotForm.teamSize,
        webOrSocial: snapshotForm.webOrSocial.trim(),
        email: snapshotForm.email.trim(),
        phone: snapshotForm.phone.trim(),
        q1WhoPays: snapshotForm.q1WhoPays.trim(),
        q2WhyPickYou: snapshotForm.q2WhyPickYou.trim(),
        q3FindAndBook: snapshotForm.q3FindAndBook.trim(),
        q4Communication: snapshotForm.q4Communication.trim(),
        q5HowPaid: snapshotForm.q5HowPaid.trim(),
        q6ToolsAndWork: snapshotForm.q6ToolsAndWork.trim(),
        q7HelpAndMoney: snapshotForm.q7HelpAndMoney.trim(),
        q8Goal: snapshotForm.q8Goal.trim(),
      });
      setDeliverable(result);

      const deliverableId = generateSafeId('deliv');
      const delivPath = `deliverables/${deliverableId}`;
      try {
        await setDoc(doc(db, 'deliverables', deliverableId), {
          submissionId,
          kind: 'launchpad' as const,
          lang: result.lang,
          businessName: snapshotForm.businessName.trim().slice(0, 140),
          fullName: snapshotForm.fullName.trim().slice(0, 120),
          email: snapshotForm.email.trim().slice(0, 160),
          deliverable: result.deliverable as unknown as Record<string, unknown>,
          status: 'draft' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (persistErr) {
        try {
          handleFirestoreError(persistErr, OperationType.CREATE, delivPath);
        } catch {
          // Non-blocking: deliverable is still rendered for the client
        }
      }
    } catch (err) {
      setDeliverableError(
        err instanceof Error
          ? err.message
          : isEs
          ? 'No pudimos generar la Hoja de Ruta automática ahora mismo.'
          : 'Could not generate the automated Roadmap right now.'
      );
    } finally {
      setGeneratingDeliverable(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validatePart(3)) return;

    setIsSubmitting(true);
    const submissionId = generateSafeId('diag');
    const path = `diagnosticSubmissions/${submissionId}`;

    const payload = {
      fullName: form.fullName.trim().slice(0, 120),
      businessName: form.businessName.trim().slice(0, 140),
      industry: form.industry.trim().slice(0, 120),
      revenueTier: form.revenueTier,
      teamSize: form.teamSize,
      webOrSocial: form.webOrSocial.trim().slice(0, 200),
      referralSource: form.referralSource,
      email: form.email.trim().slice(0, 160),
      phone: form.phone.trim().slice(0, 40),
      preferredCallWindow: form.preferredCallWindow.trim().slice(0, 120),
      q1WhoPays: form.q1WhoPays.trim().slice(0, 2000),
      q2WhyPickYou: form.q2WhyPickYou.trim().slice(0, 2000),
      q3FindAndBook: form.q3FindAndBook.trim().slice(0, 2000),
      q4Communication: form.q4Communication.trim().slice(0, 2000),
      q5HowPaid: form.q5HowPaid.trim().slice(0, 2000),
      q6ToolsAndWork: form.q6ToolsAndWork.trim().slice(0, 2000),
      q7HelpAndMoney: form.q7HelpAndMoney.trim().slice(0, 2000),
      q8Goal: form.q8Goal.trim().slice(0, 2000),
      status: 'New' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'diagnosticSubmissions', submissionId), payload);
      void triggerSubmissionWebhook('launchpad_intake', {
        submissionId,
        fullName: payload.fullName,
        businessName: payload.businessName,
        industry: payload.industry,
        email: payload.email,
      });
      setSubmittedId(submissionId);
      void runDeliverableGeneration(form, submissionId);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setSubmitError(
          isEs
            ? 'No pudimos guardar tu diagnóstico Launchpad ahora mismo. Revisa tu conexión e intenta de nuevo.'
            : 'We could not save your Launchpad snapshot right now. Please check your connection and try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedId(null);
    setInvoiceRequested(false);
    setDeliverable(null);
    setDeliverableError(null);
    setGeneratingDeliverable(false);
    setPart(1);
    setForm(INITIAL_STATE);
    setErrors({});
    setSubmitError(null);
    onClose();
  };

  const progressPercent = submittedId ? 100 : part === 1 ? 33 : part === 2 ? 66 : 100;
  const selectedWindowObj = CALL_WINDOWS.find((w) => w.value === form.preferredCallWindow);
  const selectedWindowDisplay = selectedWindowObj
    ? isEs
      ? selectedWindowObj.es
      : selectedWindowObj.en
    : form.preferredCallWindow;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2B2F36]/75 flex items-center justify-center p-0 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="launchpad-modal-title"
    >
      <div className="bg-[#F4F1EA] border border-[#2B2F36] w-full max-w-3xl max-h-full sm:max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#D4CFC4] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <KamonMark className="w-6 h-6 text-[#2B2F36] shrink-0" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C85A28]">
                {isEs
                  ? 'Launchpad · Hoja de Ruta Diagnóstica ($195)'
                  : 'Launchpad · $195 Spiral Diagnostic Roadmap'}
              </p>
              <h2
                id="launchpad-modal-title"
                className="font-display text-base sm:text-lg font-bold tracking-tight text-[#2B2F36] truncate"
              >
                {submittedId
                  ? isEs
                    ? 'Diagnóstico Launchpad Recibido'
                    : 'Launchpad Snapshot Received'
                  : isEs
                  ? 'Cuestionario Inicial Launchpad'
                  : 'Launchpad Intake Questionnaire'}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              onClick={submittedId ? handleResetAndClose : onClose}
              className="w-10 h-10 flex items-center justify-center border border-[#D4CFC4] text-[#2B2F36] hover:border-[#2B2F36] transition-colors shrink-0"
              aria-label={isEs ? 'Cerrar cuestionario Launchpad' : 'Close Launchpad questionnaire'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Architectural Progress Bar */}
        <div className="bg-[#FAF8F4] px-6 py-3 border-b border-[#D4CFC4] shrink-0">
          <div className="flex items-center justify-between gap-4 text-xs mb-2">
            <span className="font-mono text-[#2B2F36]">
              {submittedId
                ? isEs
                  ? 'Registrado · Completa tu Reserva Launchpad de $195'
                  : 'Snapshot Logged · Complete Your $195 Launchpad Booking'
                : isEs
                ? `Parte ${part} de 3 · ${
                    part === 1
                      ? 'Contacto y Clientes (P1–P2)'
                      : part === 2
                      ? 'Ventas, Comunicación y Dinero (P3–P5)'
                      : 'Operación, Equipo y Meta (P6–P8)'
                  }`
                : `Part ${part} of 3 · ${
                    part === 1
                      ? 'Contact & Customers (Q1–Q2)'
                      : part === 2
                      ? 'Sales, Comms & Money (Q3–Q5)'
                      : 'Operations, Team & Goal (Q6–Q8)'
                  }`}
            </span>
            <span className="font-mono text-[#5A606B]">{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#E8E3D8] overflow-hidden">
            <div
              className="h-full bg-[#C85A28] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {!submittedId && (
            <p className="text-xs text-[#5A606B] mt-2">
              {isEs
                ? 'Responde con tus propias palabras—cero tecnicismos necesarios.'
                : 'Answer in your own plain words—no corporate jargon needed.'}
              {preselectedNote
                ? isEs
                  ? ` Paquete de interés: ${preselectedNote}.`
                  : ` Selected bundle interest: ${preselectedNote}.`
                : ''}
            </p>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {submittedId ? (
            <div className="space-y-6">
              <div className="bg-[#FAF8F4] border border-[#2B2F36] p-6 space-y-5">
                <div className="flex items-center gap-2 text-[#C85A28] font-mono text-xs">
                  <Check className="w-4 h-4" />
                  <span>
                    {isEs
                      ? `Guardado en la Cola de Evaluación · Ref ${submittedId}`
                      : `Saved to Sorted Ventures Triage Queue · Ref ${submittedId}`}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#2B2F36] mb-2">
                    {isEs
                      ? 'Tus Respuestas Están Listas — Tu Hoja de Ruta Automatizada'
                      : 'Your Snapshot Is In — Your Automated Launchpad Roadmap'}
                  </h3>
                  <p className="text-sm text-[#5A606B] leading-relaxed">
                    {isEs ? (
                      <>
                        Gracias, <strong className="text-[#2B2F36]">{form.fullName}</strong>.
                        Estamos generando tu Hoja de Ruta Diagnóstica para{' '}
                        <strong className="text-[#2B2F36]">{form.businessName}</strong> directamente
                        desde tus 8 respuestas.
                      </>
                    ) : (
                      <>
                        Thank you, <strong className="text-[#2B2F36]">{form.fullName}</strong>. We
                        are synthesizing your 1-Page Spiral Diagnostic Roadmap for{' '}
                        <strong className="text-[#2B2F36]">{form.businessName}</strong> directly
                        from your 8 answers.
                      </>
                    )}
                  </p>
                </div>

                {/* Live Automated Launchpad Deliverable */}
                {generatingDeliverable && (
                  <div className="p-6 bg-[#F4F1EA] border border-[#D4CFC4] flex items-center gap-3 text-sm text-[#2B2F36]">
                    <Loader2 className="w-4 h-4 text-[#C85A28] animate-spin shrink-0" />
                    <span className="font-mono text-xs">
                      {isEs
                        ? 'Construyendo tu Hoja de Ruta Launchpad de 1 página...'
                        : 'Synthesizing your finished 1-Page Launchpad Roadmap...'}
                    </span>
                  </div>
                )}

                {deliverableError && !generatingDeliverable && (
                  <div className="p-4 border border-[#C85A28] bg-[#C85A28]/10 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#2B2F36]">{deliverableError}</p>
                    <button
                      type="button"
                      onClick={() => submittedId && void runDeliverableGeneration(form, submittedId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2B2F36] text-[#F4F1EA] font-mono text-xs hover:bg-[#1e2126]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {isEs ? 'Reintentar' : 'Retry Generation'}
                    </button>
                  </div>
                )}

                {deliverable && !generatingDeliverable && (
                  <div className="space-y-4">
                    <DeliverableViewer
                      result={deliverable}
                      meta={{
                        fullName: form.fullName,
                        businessName: form.businessName,
                        email: form.email,
                      }}
                    />
                    {onContinueToPositioning && (
                      <div className="p-4 bg-[#E8E3D8] border border-[#2B2F36] flex flex-wrap items-center justify-between gap-3 no-print">
                        <span className="text-xs text-[#2B2F36]">
                          {isEs
                            ? 'Continúa directo a 01. Posicionamiento con tus datos prellenados:'
                            : 'Continue directly to 01. Positioning with your details pre-filled:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const params = {
                              name: form.fullName.trim(),
                              business: form.businessName.trim(),
                              email: form.email.trim(),
                            };
                            handleResetAndClose();
                            onContinueToPositioning(params);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C85A28] text-[#FAF8F4] font-mono text-xs font-semibold hover:bg-[#AF4C1F] whitespace-nowrap"
                        >
                          <span>
                            {isEs ? 'Abrir 01. Posicionamiento' : 'Continue to 01. Positioning'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Cards: Payment & Booking */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="bg-[#F4F1EA] border border-[#2B2F36] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#C85A28] mb-1">
                        {isEs ? '01 · Tarifa Fija' : '01 · Flat Fee'}
                      </p>
                      <h4 className="font-display text-base font-bold text-[#2B2F36]">
                        {isEs ? 'Pago Launchpad ($195)' : '$195 Launchpad Checkout'}
                      </h4>
                      <p className="text-xs text-[#5A606B] mt-1 leading-relaxed">
                        {isEs
                          ? '100% acreditado al total de cualquier paquete modular contratado dentro de 7 días de recibir tu Hoja de Ruta.'
                          : '100% credited in full toward any modular build bundle upgraded within 7 days of Roadmap delivery.'}
                      </p>
                    </div>
                    {SITE_CONFIG.gatewayCheckoutUrl ? (
                      <a
                        href={SITE_CONFIG.gatewayCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C85A28] text-[#FAF8F4] text-xs font-semibold hover:bg-[#AF4C1F] transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        {isEs ? 'Pagar Launchpad ($195)' : 'Pay $195 Launchpad Fee'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!invoiceRequested && submittedId) {
                            void triggerSubmissionWebhook('invoice_requested', {
                              submissionId: submittedId,
                              fullName: form.fullName.trim(),
                              businessName: form.businessName.trim(),
                              email: form.email.trim(),
                              phone: form.phone.trim(),
                            });
                          }
                          setInvoiceRequested(true);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C85A28] text-[#FAF8F4] text-xs font-semibold hover:bg-[#AF4C1F] transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        {invoiceRequested
                          ? isEs
                            ? 'Factura Directa Enviada a tu Correo'
                            : 'Direct Invoice Queued to Email'
                          : isEs
                          ? 'Enviar Factura de $195 a mi Correo'
                          : 'Send $195 Invoice to Email'}
                      </button>
                    )}
                  </div>

                  <div className="bg-[#F4F1EA] border border-[#D4CFC4] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#2B2F36] mb-1">
                        {isEs ? '02 · Revisión en Vivo' : '02 · Live Walkthrough'}
                      </p>
                      <h4 className="font-display text-base font-bold text-[#2B2F36]">
                        {isEs ? 'Llamada de Revisión de 30 Min' : '30-Minute Review Call'}
                      </h4>
                      <p className="text-xs text-[#5A606B] mt-1 leading-relaxed">
                        {isEs ? (
                          <>
                            Horario preferido: <strong>{selectedWindowDisplay}</strong>. Revisaremos
                            tus fugas en Zona Roja en vivo.
                          </>
                        ) : (
                          <>
                            Preferred window logged: <strong>{selectedWindowDisplay}</strong>. We
                            will walk through your Red-Zone leaks live.
                          </>
                        )}
                      </p>
                    </div>
                    {SITE_CONFIG.bookingCalendarUrl ? (
                      <a
                        href={SITE_CONFIG.bookingCalendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126] transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {isEs ? 'Agendar Llamada de 30 Min' : 'Book 30-Min Review Call'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <div className="px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] text-xs font-mono text-[#2B2F36]">
                        {isEs
                          ? `Enviando 2 horarios por texto a ${form.phone}`
                          : `Texting 2 slots to ${form.phone}`}
                      </div>
                    )}
                  </div>
                </div>

                {/* Clear What Happens Next List */}
                <ol className="space-y-2.5 text-xs text-[#5A606B] border-t border-[#D4CFC4] pt-4 leading-relaxed">
                  {isEs ? (
                    <>
                      <li>
                        <strong className="text-[#2B2F36]">Entrega en 1–2 Días Hábiles:</strong>{' '}
                        Mapeamos tus 8 respuestas en Identidad, Experiencia, Flujo de Caja y
                        Propiedad antes de la llamada para no desperdiciar un solo minuto.
                      </li>
                      <li>
                        <strong className="text-[#2B2F36]">Receta Clara:</strong> Sales de la
                        llamada con tu Hoja de Ruta Diagnóstica de 1 página, tus 1–2 fugas de Zona
                        Roja y opciones exactas de paquete—sin presión ni igualas mensuales.
                      </li>
                      <li>
                        <strong className="text-[#2B2F36]">Detalles de Confirmación:</strong>{' '}
                        Enviaremos una copia de los siguientes pasos a {form.email}.
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#2B2F36]">1–2 Business Day Turnaround:</strong> We
                        map your 8 answers across Identity, Curate, Cashflow, and Ownership before
                        our call so zero minutes are wasted.
                      </li>
                      <li>
                        <strong className="text-[#2B2F36]">Clean Prescription:</strong> You leave
                        the call with your 1-Page Spiral Diagnostic Roadmap, your 1–2 Red-Zone
                        leaks, and exact bundle options—zero pressure, zero hourly retainers.
                      </li>
                      <li>
                        <strong className="text-[#2B2F36]">Confirmation Details:</strong> A copy of
                        next steps will be sent to {form.email}.
                      </li>
                    </>
                  )}
                </ol>
              </div>
            </div>
          ) : (
            <form id="launchpad-intake-form" onSubmit={handleSubmit} className="space-y-6">
              {part === 1 && (
                <div className="space-y-5 pb-6 border-b border-[#D4CFC4]">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#2B2F36]">
                      {isEs ? 'Contacto y Panorama del Negocio' : 'Contact & Business Snapshot'}
                    </h3>
                    <p className="text-xs text-[#5A606B] mt-0.5">
                      {isEs
                        ? 'Elige tu categoría de servicio para ver ejemplos adaptados en las preguntas.'
                        : 'Select your service category to see tailored examples across the questions.'}
                    </p>
                  </div>

                  {/* Industry Preset Selector */}
                  <div>
                    <span className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                      {isEs
                        ? 'Categoría de Servicio (Opcional — Adapta los Ejemplos Abajo)'
                        : 'Service Category (Optional — Tailors Examples Below)'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {industryPresets.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handlePresetChange(preset.id)}
                          className={`px-2.5 py-1.5 text-[11px] font-mono border transition-colors whitespace-nowrap ${
                            form.industryPreset === preset.id
                              ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                              : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="lp-fullName"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs ? 'Nombre Completo *' : 'Full Name *'}
                      </label>
                      <input
                        id="lp-fullName"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder={isEs ? 'Carlos Mendoza' : 'Maya Patel'}
                        maxLength={120}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      />
                      {errors.fullName && (
                        <p className="text-xs text-[#C85A28] mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lp-businessName"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs ? 'Nombre del Negocio *' : 'Business Name *'}
                      </label>
                      <input
                        id="lp-businessName"
                        type="text"
                        value={form.businessName}
                        onChange={(e) => updateField('businessName', e.target.value)}
                        placeholder={isEs ? 'Barra Móvil Cobre' : 'Copper Pour Mobile Bar'}
                        maxLength={140}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      />
                      {errors.businessName && (
                        <p className="text-xs text-[#C85A28] mt-1">{errors.businessName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lp-industry"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs ? 'Industria / Tipo de Servicio *' : 'Industry / Service Type *'}
                      </label>
                      <input
                        id="lp-industry"
                        type="text"
                        value={form.industry}
                        onChange={(e) => updateField('industry', e.target.value)}
                        placeholder={
                          isEs
                            ? 'Coctelería Privada, Estudio de Pestañas, Detallado Móvil, Pintura...'
                            : 'Private Bartending, Lash Studio, Mobile Detailing, Painting...'
                        }
                        maxLength={120}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      />
                      {errors.industry && (
                        <p className="text-xs text-[#C85A28] mt-1">{errors.industry}</p>
                      )}
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                        {isEs ? 'Nivel Actual de Ingresos *' : 'Current Revenue Tier *'}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {REVENUE_TIERS.map((tier) => (
                          <button
                            key={tier.value}
                            type="button"
                            onClick={() => updateField('revenueTier', tier.value)}
                            className={`px-2 py-2.5 text-xs font-mono border transition-colors whitespace-nowrap truncate ${
                              form.revenueTier === tier.value
                                ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                                : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                            }`}
                          >
                            {isEs ? tier.es : tier.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                        {isEs ? 'Tamaño de Equipo' : 'Team Size'}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {TEAM_SIZES.map((size) => (
                          <button
                            key={size.value}
                            type="button"
                            onClick={() => updateField('teamSize', size.value)}
                            className={`px-2 py-2.5 text-xs font-mono border transition-colors whitespace-nowrap truncate ${
                              form.teamSize === size.value
                                ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                                : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                            }`}
                          >
                            {isEs ? size.es : size.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="lp-webOrSocial"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs
                          ? 'Sitio Web o Usuario de Instagram (Opcional)'
                          : 'Website or Instagram Handle (Optional)'}
                      </label>
                      <input
                        id="lp-webOrSocial"
                        type="text"
                        value={form.webOrSocial}
                        onChange={(e) => updateField('webOrSocial', e.target.value)}
                        placeholder={isEs ? '@tuusuario o tusitio.com' : '@yourhandle or yoursite.com'}
                        maxLength={200}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="lp-email"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs ? 'Correo Electrónico *' : 'Email Address *'}
                      </label>
                      <input
                        id="lp-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder={isEs ? 'carlos@barramovil.com' : 'maya@copperpour.com'}
                        maxLength={160}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      />
                      {errors.email && (
                        <p className="text-xs text-[#C85A28] mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lp-phone"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs ? 'Teléfono / Mensajes de Texto *' : 'Phone / Text Number *'}
                      </label>
                      <input
                        id="lp-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="(555) 234-5678"
                        maxLength={40}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      />
                      {errors.phone && (
                        <p className="text-xs text-[#C85A28] mt-1">{errors.phone}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="lp-referral"
                        className="block text-xs font-medium text-[#2B2F36] mb-1.5"
                      >
                        {isEs
                          ? '¿Cómo conociste Sorted Ventures?'
                          : 'How did you hear about Sorted Ventures?'}
                      </label>
                      <select
                        id="lp-referral"
                        value={form.referralSource}
                        onChange={(e) =>
                          updateField('referralSource', e.target.value as ReferralSource)
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                      >
                        {REFERRAL_SOURCES.map((src) => (
                          <option key={src.value} value={src.value}>
                            {isEs ? src.es : src.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Current Part Plain-Language Questions */}
              <div className="space-y-5">
                {partQuestions.map((q) => {
                  const activePlaceholder =
                    (form.industryPreset !== 'mixed' && q.byIndustry?.[form.industryPreset]) ||
                    q.placeholder;
                  return (
                    <div key={q.key} className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                          {q.number}
                        </span>
                        <span className="font-mono text-[11px] text-[#5A606B]">
                          {form[q.key].length} / 2000
                        </span>
                      </div>
                      <label
                        htmlFor={`lp-${q.key}`}
                        className="block font-display text-base font-bold text-[#2B2F36] mb-1.5"
                      >
                        {q.title}
                      </label>
                      <p className="text-xs text-[#5A606B] leading-relaxed mb-3">{q.prompt}</p>
                      <textarea
                        id={`lp-${q.key}`}
                        rows={3}
                        value={form[q.key]}
                        onChange={(e) => updateField(q.key, e.target.value)}
                        placeholder={activePlaceholder}
                        maxLength={2000}
                        className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none resize-y leading-relaxed"
                      />
                      {errors[q.key] && (
                        <p className="text-xs text-[#C85A28] mt-1.5">{errors[q.key]}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {part === 3 && (
                <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                  <label
                    htmlFor="lp-window"
                    className="block font-display text-sm font-bold text-[#2B2F36] mb-1"
                  >
                    {isEs
                      ? 'Horario Preferido para la Llamada de Revisión (30 Min)'
                      : 'Preferred 30-Minute Review Call Window'}
                  </label>
                  <p className="text-xs text-[#5A606B] mb-3">
                    {isEs
                      ? 'Te enviaremos un enlace de agenda o dos horarios exactos por texto dentro de esta ventana.'
                      : 'We will send a booking link or text you two exact times inside this window.'}
                  </p>
                  <select
                    id="lp-window"
                    value={form.preferredCallWindow}
                    onChange={(e) => updateField('preferredCallWindow', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm text-[#2B2F36] outline-none"
                  >
                    {CALL_WINDOWS.map((win) => (
                      <option key={win.value} value={win.value}>
                        {isEs ? win.es : win.en}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {submitError && (
                <div className="p-4 border border-[#C85A28] bg-[#C85A28]/10 text-sm text-[#2B2F36]">
                  {submitError}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Sticky Footer Controls */}
        <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#D4CFC4] flex items-center justify-between gap-4 shrink-0">
          {submittedId ? (
            <>
              <span className="font-mono text-xs text-[#5A606B]">
                {isEs
                  ? 'Launchpad $195 · 100% acreditado en 7 días'
                  : '$195 Launchpad · 100% credited within 7 days'}
              </span>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-5 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-sm font-medium hover:bg-[#1e2126] transition-colors whitespace-nowrap"
              >
                {isEs ? 'Volver a Sorted Ventures' : 'Return to Sorted Ventures'}
              </button>
            </>
          ) : (
            <>
              <div>
                {part > 1 ? (
                  <button
                    type="button"
                    onClick={() => setPart((prev) => (prev === 3 ? 2 : 1))}
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#2B2F36] text-sm font-medium text-[#2B2F36] hover:bg-[#E8E3D8] transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {isEs ? 'Atrás' : 'Back'}
                  </button>
                ) : (
                  <span className="font-mono text-[11px] text-[#5A606B] hidden sm:inline">
                    {isEs
                      ? '8 preguntas claras · ~4 minutos'
                      : '8 plain-English questions · ~4 minutes'}
                  </span>
                )}
              </div>

              {part < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap"
                >
                  {isEs ? `Continuar a Parte ${part + 1}` : `Continue to Part ${part + 1}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  form="launchpad-intake-form"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {isSubmitting
                    ? isEs
                      ? 'Guardando Launchpad...'
                      : 'Saving Launchpad...'
                    : isEs
                    ? 'Enviar Launchpad'
                    : 'Submit Launchpad Snapshot'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
