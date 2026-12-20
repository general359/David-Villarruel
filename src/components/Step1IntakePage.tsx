import { focusFirstError, Practice, PracticeNotice, useReceipt, useDelivery, useDraft } from './IntakeTools';
import { intakeIdWithCase, type ClientParams } from '../lib/intake';
import { useContext, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import { getSortedContent } from '../data/getSortedContent';
import {
  generateAutomatedDeliverable,
} from '../lib/deliverables';
import {
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  type IdealBuyerProfile,
} from '../lib/firebase';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { DeliverableViewer } from './DeliverableViewer';
import { KamonMark } from './KamonMark';

interface Step1IntakePageProps {
  initialParams: ClientParams;
  onReturnHome: () => void;
  onContinueToMenu?: (params: { name: string; business: string; email: string }) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DRAFT_KEY_PREFIX = 'sorted_positioning_draft_v1_';

interface PositioningFormState {
  fullName: string;
  businessName: string;
  email: string;
  oneLineSummary: string;
  q1CoreFocus: string;
  q2CommodityTrap: string;
  q3BuyerProfiles: IdealBuyerProfile[];
  q4PainsSelected: string[];
  q4PainsOther: string;
  q5DreamState: string;
  q6SignatureStandard: string;
  q7AntiAvatarSelected: string[];
  q7AntiAvatarOther: string;
}

function emptyBuyer(): IdealBuyerProfile {
  return { whoWritesCheck: '', trigger: '', whyHighProfit: '' };
}

function createInitialState(params: Step1IntakePageProps['initialParams']): PositioningFormState {
  return {
    fullName: params.name || '',
    businessName: params.business || '',
    email: params.email || '',
    oneLineSummary: '',
    q1CoreFocus: '',
    q2CommodityTrap: '',
    q3BuyerProfiles: [emptyBuyer()],
    q4PainsSelected: [],
    q4PainsOther: '',
    q5DreamState: '',
    q6SignatureStandard: '',
    q7AntiAvatarSelected: [],
    q7AntiAvatarOther: '',
  };
}

export function Step1IntakePage({
  initialParams,
  onReturnHome,
  onContinueToMenu,
}: Step1IntakePageProps) {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const { positioningPains, positioningAntiAvatarFlags } = useMemo(
    () => getSortedContent(lang),
    [lang]
  );

  const alternate = useMemo(() => getSortedContent(isEs ? 'en' : 'es'), [isEs]);
  const practice = useContext(Practice);
  const { form, setForm, clearDraft, savedNotice } = useDraft(DRAFT_KEY_PREFIX, initialParams,
    () => createInitialState(initialParams));
  const [showErrors, setShowErrors] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { submittedId, setSubmittedId, notice } = useReceipt();
  const delivery = useDelivery();

  const updateField = <K extends keyof PositioningFormState>(
    key: K,
    value: PositioningFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateBuyer = (index: number, field: keyof IdealBuyerProfile, value: string) => {
    setForm((prev) => {
      const nextBuyers = prev.q3BuyerProfiles.map((b, i) =>
        i === index ? { ...b, [field]: value } : b
      );
      return { ...prev, q3BuyerProfiles: nextBuyers };
    });
  };

  const addBuyer = () => {
    if (form.q3BuyerProfiles.length >= 3) return;
    setForm((prev) => ({
      ...prev,
      q3BuyerProfiles: [...prev.q3BuyerProfiles, emptyBuyer()],
    }));
  };

  const removeBuyer = (index: number) => {
    if (form.q3BuyerProfiles.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      q3BuyerProfiles: prev.q3BuyerProfiles.filter((_, i) => i !== index),
    }));
  };

  const toggleChecklist = (
    field: 'q4PainsSelected' | 'q7AntiAvatarSelected',
    option: string,
    translated: string
  ) => {
    setForm((prev) => {
      const current = prev[field];
      const exists = current.includes(option) || current.includes(translated);
      const updated = exists
        ? current.filter((item) => item !== option && item !== translated)
        : current.length < 10
        ? [...current, option]
        : current;
      return { ...prev, [field]: updated };
    });
  };

  const handleClearDraft = () => {
    clearDraft();
    setShowErrors(false);
    setSubmitError(null);
  };

  const validateAll = () => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2 || form.fullName.trim().length > 120) {
      next.fullName = isEs ? 'Ingresa tu nombre completo.' : 'Enter your full name.';
    }
    if (form.businessName.trim().length < 1 || form.businessName.trim().length > 140) {
      next.businessName = isEs ? 'Ingresa el nombre de tu negocio.' : 'Enter your business name.';
    }
    if (!EMAIL_REGEX.test(form.email.trim()) || form.email.trim().length > 160) {
      next.email = isEs
        ? 'Usa el mismo correo de Launchpad para vincular tu expediente.'
        : 'Enter the same email used on Launchpad so we can link your file.';
    }
    if (form.oneLineSummary.trim().length < 5) {
      next.oneLineSummary = isEs
        ? 'Escribe en una frase clara qué hace tu negocio.'
        : 'Write a plain 1-sentence description of what your business does.';
    }
    if (form.q1CoreFocus.trim().length < 5) {
      next.q1CoreFocus = isEs
        ? 'Comparte tu servicio principal de mayor ganancia y menor estrés.'
        : 'Share your highest-profit, lowest-headache core service.';
    }
    if (form.q2CommodityTrap.trim().length < 5) {
      next.q2CommodityTrap = isEs
        ? 'Describe los trabajos de bajo margen a los que quieres dejar de decir que sí.'
        : 'Describe the low-margin requests you want to stop saying yes to.';
    }

    form.q3BuyerProfiles.forEach((b, idx) => {
      if (b.whoWritesCheck.trim().length < 2) {
        next[`buyer_${idx}_whoWritesCheck`] = isEs
          ? 'Describe quién firma el cheque.'
          : 'Describe who writes the check.';
      }
      if (b.trigger.trim().length < 2) {
        next[`buyer_${idx}_trigger`] = isEs
          ? 'Describe qué los impulsa a contratarte.'
          : 'Describe what triggers them to hire you.';
      }
      if (b.whyHighProfit.trim().length < 2) {
        next[`buyer_${idx}_whyHighProfit`] = isEs
          ? 'Explica por qué son rentables y de bajo estrés.'
          : 'Explain why they are high-profit and low-stress.';
      }
    });

    if (form.q4PainsSelected.length === 0 && form.q4PainsOther.trim().length < 3) {
      next.q4PainsSelected = isEs
        ? 'Selecciona al menos un miedo del cliente o descríbelo abajo.'
        : 'Select at least one customer pain or describe one below.';
    }
    if (form.q5DreamState.trim().length < 5) {
      next.q5DreamState = isEs
        ? 'Describe el resultado 10/10 por el que te recomiendan.'
        : 'Describe the 10/10 outcome that makes clients brag about you.';
    }
    if (form.q6SignatureStandard.trim().length < 5) {
      next.q6SignatureStandard = isEs
        ? 'Comparte el estándar en el que jamás recortas calidad.'
        : 'Share the standard you refuse to cut corners on.';
    }
    if (form.q7AntiAvatarSelected.length === 0 && form.q7AntiAvatarOther.trim().length < 3) {
      next.q7AntiAvatarSelected = isEs
        ? 'Selecciona al menos una bandera roja o describe al cliente pesadilla.'
        : 'Select at least one red flag or describe your nightmare client.';
    }

    return next;
  };
  const violations = validateAll();
  const errors: Record<string, string> = showErrors ? violations : {};
  const errorCount = Object.keys(errors).length;

  const runPositioningGeneration = async (snapshot: PositioningFormState, intakeId: string) => {
    await delivery.run(intakeId, snapshot, async () => {
      const result = await generateAutomatedDeliverable('positioning', lang, {
        fullName: snapshot.fullName.trim(),
        businessName: snapshot.businessName.trim(),
        email: snapshot.email.trim(),
        oneLineSummary: snapshot.oneLineSummary.trim(),
        q1CoreFocus: snapshot.q1CoreFocus.trim(),
        q2CommodityTrap: snapshot.q2CommodityTrap.trim(),
        q3BuyerProfiles: snapshot.q3BuyerProfiles.slice(0, 3),
        q4PainsSelected: snapshot.q4PainsSelected.slice(0, 10),
        q4PainsOther: snapshot.q4PainsOther.trim(),
        q5DreamState: snapshot.q5DreamState.trim(),
        q6SignatureStandard: snapshot.q6SignatureStandard.trim(),
        q7AntiAvatarSelected: snapshot.q7AntiAvatarSelected.slice(0, 10),
        q7AntiAvatarOther: snapshot.q7AntiAvatarOther.trim(),
      });
      return result;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (isSubmitting || submittedId) return;
    if (Object.keys(violations).length) {
      setShowErrors(true);
      focusFirstError();
      return;
    }

    if (practice) return;
    setIsSubmitting(true);
    const intakeId = intakeIdWithCase(generateSafeId('pos01'), initialParams.caseId);
    const path = `step1Intakes/${intakeId}`;

    const sanitizedBuyers = form.q3BuyerProfiles.slice(0, 3).map((b) => ({
      whoWritesCheck: b.whoWritesCheck.trim().slice(0, 300),
      trigger: b.trigger.trim().slice(0, 500),
      whyHighProfit: b.whyHighProfit.trim().slice(0, 500),
    }));

    const payload = {
      fullName: form.fullName.trim().slice(0, 120),
      businessName: form.businessName.trim().slice(0, 140),
      email: form.email.trim().slice(0, 160),
      oneLineSummary: form.oneLineSummary.trim().slice(0, 300),
      q1CoreFocus: form.q1CoreFocus.trim().slice(0, 2000),
      q2CommodityTrap: form.q2CommodityTrap.trim().slice(0, 2000),
      q3BuyerProfiles: sanitizedBuyers,
      q4PainsSelected: form.q4PainsSelected.slice(0, 10),
      q4PainsOther: form.q4PainsOther.trim().slice(0, 1000),
      q5DreamState: form.q5DreamState.trim().slice(0, 2000),
      q6SignatureStandard: form.q6SignatureStandard.trim().slice(0, 2000),
      q7AntiAvatarSelected: form.q7AntiAvatarSelected.slice(0, 10),
      q7AntiAvatarOther: form.q7AntiAvatarOther.trim().slice(0, 1000),
      status: 'New' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'step1Intakes', intakeId), payload);
      clearDraft(true);
      void triggerSubmissionWebhook('positioning_01_intake', {
        intakeId,
        fullName: payload.fullName,
        businessName: payload.businessName,
        email: payload.email,
      });
      setSubmittedId(intakeId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void runPositioningGeneration(form, intakeId);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setSubmitError(
          isEs
            ? 'No pudimos enviar tu cuestionario de 01. Posicionamiento ahora mismo. Intenta de nuevo.'
            : 'Could not submit your 01. Positioning intake right now. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex flex-col">
      {/* Quiet Private Client Intake Header */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4] border-b border-[#2B2F36]">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <KamonMark className="w-6 h-6 text-[#2B2F36] shrink-0" />
            <span className="hidden sm:inline font-display font-extrabold tracking-[0.05em] text-sm whitespace-nowrap">
              SORTED VENTURES
            </span>
            <span className="text-[#D4CFC4] hidden sm:inline">·</span>
            <span className="font-mono text-xs text-[#C85A28] hidden sm:inline truncate">
              {isEs ? '01. Posicionamiento' : '01. Positioning Intake'}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              disabled={isSubmitting} onClick={onReturnHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A606B] hover:text-[#2B2F36] whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {practice ? (isEs ? 'Práctica' : 'Practice') : isEs ? 'Sitio Principal' : 'Main Site'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 sm:py-14">
        {notice || (submittedId ? (
          <div className="space-y-6">
            <div className="bg-[#FAF8F4] border border-[#2B2F36] p-7 sm:p-9 space-y-5 no-print">
              <div className="flex items-center gap-2 font-mono text-xs text-[#C85A28]">
                <Check className="w-4 h-4" />
                <span>
                  {isEs
                    ? `01. Posicionamiento Guardado · Ref ${submittedId}`
                    : `01. Positioning Intake Locked In · Ref ${submittedId}`}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B2F36]">
                {isEs ? 'Recibimos tus respuestas' : 'We received your answers'}
              </h1>
              <p className="text-sm text-slate-muted">
                {isEs ? 'Conserva la referencia para consultas o correcciones.' : 'Keep your reference for questions or corrections.'}
              </p>
              <div className="pt-3 border-t border-[#D4CFC4] flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-xs text-[#5A606B]">
                  {isEs
                    ? `Enviado para ${form.businessName} (${form.email})`
                    : `Submitted for ${form.businessName} (${form.email})`}
                </p>
                <button
                  type="button"
                  disabled={isSubmitting} onClick={onReturnHome}
                  className="px-5 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126] transition-colors"
                >
                  {isEs ? 'Volver a Sorted Ventures' : 'Return to Sorted Ventures'}
                </button>
              </div>
            </div>

            {delivery.deliveryStatus()}

            {delivery.deliverable && (
              <DeliverableViewer
                result={delivery.deliverable}
                meta={{
                  fullName: form.fullName,
                  businessName: form.businessName,
                  email: form.email,
                }}
              />
            )}

            {!delivery.pending && onContinueToMenu && (
              <div className="no-print bg-[#2B2F36] text-[#F4F1EA] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs
                      ? 'Siguiente Pieza de la Espiral · Bloque 1: Identidad'
                      : 'Next Brick in Spiral · Block 1: Identity'}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold">
                    {isEs ? 'Continuar a 02. Menú' : 'Continue to 02. Menu'}
                  </h2>
                  <p className="text-xs text-[#E8E3D8]/85 max-w-xl leading-relaxed">
                    {isEs
                      ? 'Tu nombre, negocio y correo pasan automáticamente. Arma ahora tus paquetes Bueno / Mejor / Óptimo de alcance fijo y cercos contra extras sin pago.'
                      : 'Your name, business, and email carry over automatically. Package your Good / Better / Best fixed-scope menu and scope-creep fences next.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onContinueToMenu({
                      name: form.fullName.trim(),
                      business: form.businessName.trim(),
                      email: form.email.trim(),
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C85A28] text-[#FAF8F4] text-xs font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap shrink-0"
                >
                  {isEs ? 'Ir a 02. Menú' : 'Continue to 02. Menu'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="intake-form space-y-6">
            <PracticeNotice />
            {/* Title Block */}
            <div className="space-y-3 border-b border-[#2B2F36] pb-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-xs text-[#C85A28]">
                  {isEs
                    ? 'Bloque 1: Identidad · Hoja Privada de Cliente'
                    : 'Block 1: Identity · Private Client Worksheet'}
                </p>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[11px] text-[#5A606B] hidden sm:inline">
                    {savedNotice}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearDraft}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5A606B] hover:text-[#2B2F36]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {isEs ? 'Borrar Borrador' : 'Clear Saved Draft'}
                  </button>
                </div>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B2F36]">
                {isEs ? '01. Posicionamiento' : '01. Positioning'}
              </h1>
              <p className="text-sm sm:text-base text-[#5A606B] leading-relaxed max-w-2xl">
                {isEs
                  ? 'Responde con tus propias palabras—viñetas sencillas funcionan perfecto.'
                  : 'Answer in plain English—messy bullet points are completely fine.'}
              </p>
            </div>

            {/* Client Info Block */}
            <section className="bg-[#FAF8F4] border border-[#2B2F36] p-6 sm:p-7 space-y-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs ? 'Vínculo con Expediente' : 'Client File Link'}
                </p>
                <h2 className="font-display text-lg font-bold text-[#2B2F36] mt-0.5">
                  {isEs ? 'Tus Datos' : 'Your Details'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="input-fullName" className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                    {isEs ? 'Nombre Completo *' : 'Full Name *'}
                  </label>
                  <input id="input-fullName" aria-invalid={!!errors.fullName} aria-describedby={errors.fullName ? "fullName-error" : undefined}
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder={isEs ? 'Carlos Mendoza' : 'Maya Patel'}
                    maxLength={120}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.fullName && (
                    <p id="fullName-error" className="text-xs text-burnt-hover mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="input-businessName" className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                    {isEs ? 'Nombre del Negocio *' : 'Business Name *'}
                  </label>
                  <input id="input-businessName" aria-invalid={!!errors.businessName} aria-describedby={errors.businessName ? "businessName-error" : undefined}
                    type="text"
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder={isEs ? 'Barra Móvil Cobre' : 'Copper Pour Mobile Bar'}
                    maxLength={140}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.businessName && (
                    <p id="businessName-error" className="text-xs text-burnt-hover mt-1">{errors.businessName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="input-email" className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                    {isEs ? 'Correo (Vincula a Launchpad) *' : 'Email (Links to Launchpad) *'}
                  </label>
                  <input id="input-email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder={isEs ? 'carlos@barramovil.com' : 'maya@copperpour.com'}
                    maxLength={160}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.email && <p id="email-error" className="text-xs text-burnt-hover mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="input-oneLineSummary" className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                  {isEs
                    ? 'Descripción en 1 Frase de Qué Hace tu Negocio *'
                    : '1-Sentence Description of What You Do *'}
                </label>
                <input id="input-oneLineSummary" aria-invalid={!!errors.oneLineSummary} aria-describedby={errors.oneLineSummary ? "oneLineSummary-error" : undefined}
                  type="text"
                  value={form.oneLineSummary}
                  onChange={(e) => updateField('oneLineSummary', e.target.value)}
                  placeholder={
                    isEs
                      ? 'Ej.: Coctelería móvil artesanal para bodas y eventos corporativos, estudio de pestañas para novias o restauración de gabinetes.'
                      : 'Example: Mobile craft bartending for corporate mixers and weddings, or bridal lash & esthetics studio, or interior cabinet refinishing.'
                  }
                  maxLength={300}
                  className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                />
                {errors.oneLineSummary && (
                  <p id="oneLineSummary-error" className="text-xs text-burnt-hover mt-1">{errors.oneLineSummary}</p>
                )}
              </div>
            </section>

            {/* Q1 — Core Focus */}
            <section className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 sm:p-7 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? 'P1 · Enfoque Principal (Mayor Ganancia, Menor Estrés)'
                  : 'Q1 · Core Focus (Highest Profit, Lowest Headache)'}
              </span>
              <label
                htmlFor="pos-q1"
                className="block font-display text-lg font-bold text-[#2B2F36]"
              >
                {isEs
                  ? 'Si solo pudieras ofrecer un servicio específico por el resto de tu carrera—el que deja mayor ganancia con el menor dolor de cabeza—¿cuál es?'
                  : 'If you could only offer one specific service for the rest of your career—the one that yields the highest profit for the least headache—what is it?'}
              </label>
              <textarea aria-invalid={!!errors.q1CoreFocus} aria-describedby={errors.q1CoreFocus ? "q1CoreFocus-error" : undefined}
                id="pos-q1"
                rows={3}
                value={form.q1CoreFocus}
                onChange={(e) => updateField('q1CoreFocus', e.target.value)}
                placeholder={
                  isEs
                    ? 'Ej.: Restauración de gabinetes, mixología corporativa VIP, paquetes de pestañas y peinado para novias, detallado interior completo, sprints ejecutivos de 90 días.'
                    : 'e.g., Interior cabinet refinishing, VIP corporate mixology, bridal lash/hair packages, full-interior mobile detailing, 90-day executive transition sprints.'
                }
                maxLength={2000}
                className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y leading-relaxed"
              />
              {errors.q1CoreFocus && (
                <p id="q1CoreFocus-error" className="text-xs text-[#C85A28]">{errors.q1CoreFocus}</p>
              )}
            </section>

            {/* Q2 — Commodity Trap */}
            <section className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 sm:p-7 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs ? 'P2 · Trampa de Bajo Margen' : 'Q2 · Commodity Trap'}
              </span>
              <label
                htmlFor="pos-q2"
                className="block font-display text-lg font-bold text-[#2B2F36]"
              >
                {isEs
                  ? '¿A qué trabajos o pedidos de bajo margen y alto desgaste estás diciendo que sí hoy solo para mantener el flujo de dinero?'
                  : 'What low-margin, high-headache jobs or requests are you currently saying yes to just to keep money coming in?'}
              </label>
              <textarea aria-invalid={!!errors.q2CommodityTrap} aria-describedby={errors.q2CommodityTrap ? "q2CommodityTrap-error" : undefined}
                id="pos-q2"
                rows={3}
                value={form.q2CommodityTrap}
                onChange={(e) => updateField('q2CommodityTrap', e.target.value)}
                placeholder={
                  isEs
                    ? 'Ej.: Parches pequeños de drywall, fiestas caseras informales, llamadas sueltas de $50, lavados básicos exprés, pedidos a última hora.'
                    : 'e.g., Small drywall patches, backyard keggers, $50 one-off advice calls, basic wash-and-vacs, last-minute custom requests.'
                }
                maxLength={2000}
                className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y leading-relaxed"
              />
              {errors.q2CommodityTrap && (
                <p id="q2CommodityTrap-error" className="text-xs text-[#C85A28]">{errors.q2CommodityTrap}</p>
              )}
            </section>

            {/* Q3 — Ideal Buyer Profile(s) (1 to 3 Repeatable Cards) */}
            <section className="bg-[#FAF8F4] border border-[#2B2F36] p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs ? 'P3 · Perfil(es) de Cliente Ideal' : 'Q3 · Ideal Buyer Profile(s)'}
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#2B2F36] mt-1">
                    {isEs
                      ? 'Agrega de 1 a 3 tipos de clientes ideales que pagan sin fricción y valoran tu trabajo.'
                      : 'Add 1 to 3 ideal client types who pay cleanly and value your craft.'}
                  </h2>
                </div>
                {form.q3BuyerProfiles.length < 3 && (
                  <button
                    type="button"
                    onClick={addBuyer}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#2B2F36] text-xs font-mono text-[#2B2F36] hover:bg-[#E8E3D8] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {isEs
                      ? `Agregar Cliente (${form.q3BuyerProfiles.length}/3)`
                      : `Add Buyer Type (${form.q3BuyerProfiles.length}/3)`}
                  </button>
                )}
              </div>

              <div className="space-y-5">
                {form.q3BuyerProfiles.map((buyer, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-[#F4F1EA] border border-[#D4CFC4] space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D4CFC4]">
                      <span className="font-mono text-xs font-semibold text-[#2B2F36]">
                        {isEs ? `Cliente Ideal 0${idx + 1}` : `Ideal Buyer Type 0${idx + 1}`}
                      </span>
                      {form.q3BuyerProfiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeBuyer(idx)}
                          className="inline-flex items-center gap-1 text-xs font-mono text-[#5A606B] hover:text-[#C85A28]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isEs ? 'Quitar' : 'Remove'}
                        </button>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`buyer_${idx}_whoWritesCheck`} className="block text-xs font-medium text-[#2B2F36] mb-1">
                        {isEs ? '¿Quién firma el cheque? *' : 'Who writes the check? *'}
                      </label>
                      <input id={`buyer_${idx}_whoWritesCheck`} aria-invalid={!!errors[`buyer_${idx}_whoWritesCheck`]} aria-describedby={errors[`buyer_${idx}_whoWritesCheck`] ? `buyer_${idx}_whoWritesCheck-error` : undefined}
                        type="text"
                        value={buyer.whoWritesCheck}
                        onChange={(e) => updateBuyer(idx, 'whoWritesCheck', e.target.value)}
                        placeholder={
                          isEs
                            ? 'Ej.: Propietarios de casas residenciales, planeadores de bodas, organizadores corporativos, ejecutivos recién promovidos'
                            : 'e.g., Historic homeowners, wedding planners, corporate event hosts, newly promoted executives'
                        }
                        maxLength={300}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                      />
                      {errors[`buyer_${idx}_whoWritesCheck`] && (
                        <p id={`buyer_${idx}_whoWritesCheck-error`} className="text-xs text-[#C85A28] mt-1">{errors[`buyer_${idx}_whoWritesCheck`]}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor={`buyer_${idx}_trigger`} className="block text-xs font-medium text-[#2B2F36] mb-1">
                          {isEs
                            ? '¿Qué los impulsa a contratarte? *'
                            : 'What triggers them to hire you? *'}
                        </label>
                        <textarea id={`buyer_${idx}_trigger`} aria-invalid={!!errors[`buyer_${idx}_trigger`]} aria-describedby={errors[`buyer_${idx}_trigger`] ? `buyer_${idx}_trigger-error` : undefined}
                          rows={2}
                          value={buyer.trigger}
                          onChange={(e) => updateBuyer(idx, 'trigger', e.target.value)}
                          placeholder={
                            isEs
                              ? 'Ej.: Evento importante próximo, mudanza a casa nueva, presentación ante junta en 60 días...'
                              : 'e.g., Upcoming milestone event, moving into a new home, board presentation in 60 days...'
                          }
                          maxLength={500}
                          className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y"
                        />
                        {errors[`buyer_${idx}_trigger`] && (
                          <p id={`buyer_${idx}_trigger-error`} className="text-xs text-[#C85A28] mt-1">{errors[`buyer_${idx}_trigger`]}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor={`buyer_${idx}_whyHighProfit`} className="block text-xs font-medium text-[#2B2F36] mb-1">
                          {isEs
                            ? '¿Por qué son tu cliente más rentable y de menor estrés? *'
                            : 'Why are they your highest-profit, lowest-stress client? *'}
                        </label>
                        <textarea id={`buyer_${idx}_whyHighProfit`} aria-invalid={!!errors[`buyer_${idx}_whyHighProfit`]} aria-describedby={errors[`buyer_${idx}_whyHighProfit`] ? `buyer_${idx}_whyHighProfit-error` : undefined}
                          rows={2}
                          value={buyer.whyHighProfit}
                          onChange={(e) => updateBuyer(idx, 'whyHighProfit', e.target.value)}
                          placeholder={
                            isEs
                              ? 'Ej.: Valora ejecución llave en mano sobre precio barato, paga 50% de anticipo al instante, recomienda a conocidos...'
                              : 'e.g., Values turnkey execution over cheap pricing, pays 50% deposit immediately, refers peers...'
                          }
                          maxLength={500}
                          className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y"
                        />
                        {errors[`buyer_${idx}_whyHighProfit`] && (
                          <p id={`buyer_${idx}_whyHighProfit-error`} className="text-xs text-[#C85A28] mt-1">{errors[`buyer_${idx}_whyHighProfit`]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Q4 — Customer Pains & Fears */}
            <section className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 sm:p-7 space-y-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs ? 'P4 · Miedos y Dolores del Cliente' : 'Q4 · Customer Pains & Fears'}
                </span>
                <h2 className="font-display text-lg font-bold text-[#2B2F36] mt-1">
                  {isEs
                    ? 'Antes, durante y después de contratar a alguien en tu ramo, ¿cuáles son los 3 mayores miedos o malas experiencias que quitan el sueño a tu cliente ideal?'
                    : 'Before, during, and after hiring someone in your field, what are the top 3 headaches, fears, or horror stories keeping your ideal client up at night?'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {positioningPains.map((pain, index) => {
                  const translated = alternate.positioningPains[index];
                  const active = form.q4PainsSelected.includes(pain) || form.q4PainsSelected.includes(translated);
                  return (
                    <button
                      key={pain}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleChecklist('q4PainsSelected', pain, translated)}
                      className={`px-3.5 py-3 text-left text-xs border flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                          : 'bg-[#F4F1EA] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 border flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#C85A28] border-[#C85A28]' : 'border-[#5A606B]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 text-[#FAF8F4]" />}
                      </span>
                      <span>{pain}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="input-q4PainsOther" className="block text-xs font-medium text-[#2B2F36] mb-1">
                  {isEs
                    ? 'Otros miedos específicos o malas experiencias en tu ramo (Opcional)'
                    : 'Other specific fears or industry horror stories (Optional)'}
                </label>
                <textarea id="input-q4PainsOther" aria-invalid={!!errors.q4PainsSelected} aria-describedby={errors.q4PainsSelected ? "q4PainsSelected-error" : undefined}
                  rows={2}
                  value={form.q4PainsOther}
                  onChange={(e) => updateField('q4PainsOther', e.target.value)}
                  placeholder={
                    isEs
                      ? 'Agrega historias reales que te cuentan tus clientes sobre proveedores anteriores...'
                      : 'Add any specific horror stories your clients tell you about past providers...'
                  }
                  maxLength={1000}
                  className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y"
                />
              </div>
              {errors.q4PainsSelected && (
                <p id="q4PainsSelected-error" className="text-xs text-[#C85A28]">{errors.q4PainsSelected}</p>
              )}
            </section>

            {/* Q5 — 10/10 Dream State */}
            <section className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 sm:p-7 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? 'P5 · Resultado 10/10 (Por Qué te Recomiendan)'
                  : 'Q5 · 10/10 Dream State (Why They Brag About You)'}
              </span>
              <label
                htmlFor="pos-q5"
                className="block font-display text-lg font-bold text-[#2B2F36]"
              >
                {isEs
                  ? 'Si el trabajo sale 10 de 10, ¿qué resultado, sensación o alivio concreto hace que este cliente hable maravillas de ti con sus amigos?'
                  : 'If the job goes 10 out of 10, what specific outcome, feeling, or relief makes this client brag about you to their friends?'}
              </label>
              <textarea aria-invalid={!!errors.q5DreamState} aria-describedby={errors.q5DreamState ? "q5DreamState-error" : undefined}
                id="pos-q5"
                rows={3}
                value={form.q5DreamState}
                onChange={(e) => updateField('q5DreamState', e.target.value)}
                placeholder={
                  isEs
                    ? 'Ej.: Cero estrés para el anfitrión, limpieza impecable, cero supervisión necesaria, logro aprobado en 90 días, entrega puntual garantizada.'
                    : 'e.g., Zero host stress, spotless cleanup, zero supervision needed, board-approved 90-day win, guaranteed on-time delivery.'
                }
                maxLength={2000}
                className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y leading-relaxed"
              />
              {errors.q5DreamState && (
                <p id="q5DreamState-error" className="text-xs text-[#C85A28]">{errors.q5DreamState}</p>
              )}
            </section>

            {/* Q6 — Non-Negotiable Signature Standard */}
            <section className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 sm:p-7 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? 'P6 · Estándar Firma Innegociable (Tu Ventaja Real)'
                  : 'Q6 · Non-Negotiable Signature Standard (Differentiation Edge)'}
              </span>
              <label
                htmlFor="pos-q6"
                className="block font-display text-lg font-bold text-[#2B2F36]"
              >
                {isEs
                  ? '¿En qué estándar recortan calidad tus competidores en tu zona que tú convertirás en tu sello innegociable?'
                  : 'What standard do competitors in your area cut corners on that you will make your non-negotiable signature?'}
              </label>
              <textarea aria-invalid={!!errors.q6SignatureStandard} aria-describedby={errors.q6SignatureStandard ? "q6SignatureStandard-error" : undefined}
                id="pos-q6"
                rows={3}
                value={form.q6SignatureStandard}
                onChange={(e) => updateField('q6SignatureStandard', e.target.value)}
                placeholder={
                  isEs
                    ? 'Ej.: Preparación sin polvo HEPA, seguro de licor de $2M, mapa escrito de expectativas en 4 pasos, respuesta garantizada en 24 horas.'
                    : 'e.g., HEPA dustless prep, $2M liquor liability COI, written 4-step expectations map, 24-hour response guarantee.'
                }
                maxLength={2000}
                className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y leading-relaxed"
              />
              {errors.q6SignatureStandard && (
                <p id="q6SignatureStandard-error" className="text-xs text-[#C85A28]">{errors.q6SignatureStandard}</p>
              )}
            </section>

            {/* Q7 — Anti-Avatar (Nightmare Client Filter) */}
            <section className="bg-[#FAF8F4] border border-[#C85A28] p-6 sm:p-7 space-y-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs
                    ? 'P7 · Banderas Rojas Anti-Avatar (Filtro de Clientes Pesadilla)'
                    : 'Q7 · Anti-Avatar Red Flags (Nightmare Client Filter)'}
                </span>
                <h2 className="font-display text-lg font-bold text-[#2B2F36] mt-1">
                  {isEs
                    ? 'Describe exactamente al cliente pesadilla con el que te negarás a trabajar de hoy en adelante.'
                    : 'Describe the exact nightmare customer you will refuse to work with from this day forward.'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {positioningAntiAvatarFlags.map((flag, index) => {
                  const translated = alternate.positioningAntiAvatarFlags[index];
                  const active = form.q7AntiAvatarSelected.includes(flag) || form.q7AntiAvatarSelected.includes(translated);
                  return (
                    <button
                      key={flag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleChecklist('q7AntiAvatarSelected', flag, translated)}
                      className={`px-3.5 py-3 text-left text-xs border flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                          : 'bg-[#F4F1EA] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 border flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#2B2F36] border-[#2B2F36]' : 'border-[#5A606B]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 text-[#FAF8F4]" />}
                      </span>
                      <span>{flag}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="input-q7AntiAvatarOther" className="block text-xs font-medium text-[#2B2F36] mb-1">
                  {isEs
                    ? 'Otras señales de alerta específicas de tu negocio (Opcional)'
                    : 'Any other nightmare client red flags (Optional)'}
                </label>
                <textarea id="input-q7AntiAvatarOther" aria-invalid={!!errors.q7AntiAvatarSelected} aria-describedby={errors.q7AntiAvatarSelected ? "q7AntiAvatarSelected-error" : undefined}
                  rows={2}
                  value={form.q7AntiAvatarOther}
                  onChange={(e) => updateField('q7AntiAvatarOther', e.target.value)}
                  placeholder={
                    isEs
                      ? 'Describe cualquier otra señal para rechazar un proyecto de inmediato...'
                      : 'Describe any other instant walk-away red flags specific to your business...'
                  }
                  maxLength={1000}
                  className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y"
                />
              </div>
              {errors.q7AntiAvatarSelected && (
                <p id="q7AntiAvatarSelected-error" className="text-xs text-[#C85A28]">{errors.q7AntiAvatarSelected}</p>
              )}
            </section>

            {errorCount > 0 && (
              <p role="alert" className="text-sm text-burnt-hover">
                {isEs ? `Revisa los campos marcados (${errorCount}).` : `Please check the highlighted fields (${errorCount}).`}
              </p>
            )}
            {submitError && (
              <div className="p-4 border border-[#C85A28] bg-[#C85A28]/10 text-sm text-[#2B2F36]">
                {submitError}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="font-mono text-xs text-[#5A606B]">{savedNotice}</span>
              {practice ? <button className="px-4 py-3 text-sm bg-slate-ink text-white" type="submit">
                {Object.keys(violations).length ? (isEs ? 'Revisar respuestas' : 'Check answers') :
                  (isEs ? 'Todo listo · Solo práctica' : 'Complete · Practice only')}
              </button> : <button
                type="submit"
                disabled={isSubmitting}
                className="intake-submit inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <span>
                  {isSubmitting
                    ? isEs
                      ? 'Guardando 01. Posicionamiento...'
                      : 'Locking In 01. Positioning...'
                    : isEs
                    ? 'Enviar 01. Posicionamiento'
                    : 'Submit 01. Positioning'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>}
            </div>
          </form>
        ))}
      </main>
    </div>
  );
}
