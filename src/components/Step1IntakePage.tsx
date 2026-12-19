import { useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import { getSortedContent } from '../data/getSortedContent';
import {
  generateAutomatedDeliverable,
  type GeneratedDeliverableResult,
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
  initialParams: {
    name?: string;
    business?: string;
    email?: string;
  };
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

  const storageKey = useMemo(() => {
    const emailSlug = (initialParams.email || 'default')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 48);
    return `${DRAFT_KEY_PREFIX}${emailSlug}`;
  }, [initialParams.email]);

  const [form, setForm] = useState<PositioningFormState>(() => {
    const base = createInitialState(initialParams);
    try {
      const saved =
        localStorage.getItem(storageKey) ||
        localStorage.getItem(`sorted_step1_draft_v1_${storageKey.slice(DRAFT_KEY_PREFIX.length)}`);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PositioningFormState>;
        return {
          ...base,
          ...parsed,
          fullName: parsed.fullName || base.fullName,
          businessName: parsed.businessName || base.businessName,
          email: parsed.email || base.email,
          q3BuyerProfiles:
            Array.isArray(parsed.q3BuyerProfiles) && parsed.q3BuyerProfiles.length > 0
              ? parsed.q3BuyerProfiles.slice(0, 3)
              : [emptyBuyer()],
        };
      }
    } catch {
      // Ignore storage read errors
    }
    return base;
  });

  const [savedTime, setSavedTime] = useState<string | null>(null);
  const [draftCleared, setDraftCleared] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [deliverable, setDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingDeliverable, setGeneratingDeliverable] = useState(false);
  const [deliverableError, setDeliverableError] = useState<string | null>(null);

  // Auto-save to localStorage whenever form changes
  useEffect(() => {
    if (submittedId) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(form));
      const time = new Date().toLocaleTimeString(isEs ? 'es-US' : 'en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
      setSavedTime(time);
      setDraftCleared(false);
    } catch {
      // Ignore storage quota errors
    }
  }, [form, storageKey, submittedId, isEs]);

  const savedNotice = draftCleared
    ? isEs
      ? 'Borrador borrado'
      : 'Draft cleared'
    : savedTime
    ? isEs
      ? `Guardado automático · ${savedTime} (puedes cerrar y retomar luego)`
      : `Saved automatically · ${savedTime} (safe to close & resume later)`
    : isEs
    ? 'Guardado automático activo en este dispositivo'
    : 'Save & Resume Later active on this device';

  const updateField = <K extends keyof PositioningFormState>(
    key: K,
    value: PositioningFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const updateBuyer = (index: number, field: keyof IdealBuyerProfile, value: string) => {
    setForm((prev) => {
      const nextBuyers = prev.q3BuyerProfiles.map((b, i) =>
        i === index ? { ...b, [field]: value } : b
      );
      return { ...prev, q3BuyerProfiles: nextBuyers };
    });
    if (errors[`buyer_${index}_${field}`]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`buyer_${index}_${field}`];
        return next;
      });
    }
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
    option: string
  ) => {
    setForm((prev) => {
      const current = prev[field];
      const exists = current.includes(option);
      const updated = exists
        ? current.filter((item) => item !== option)
        : current.length < 10
        ? [...current, option]
        : current;
      return { ...prev, [field]: updated };
    });
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setForm(createInitialState(initialParams));
    setErrors({});
    setDraftCleared(true);
  };

  const validateAll = (): boolean => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = isEs ? 'Ingresa tu nombre completo.' : 'Enter your full name.';
    }
    if (form.businessName.trim().length < 1) {
      next.businessName = isEs ? 'Ingresa el nombre de tu negocio.' : 'Enter your business name.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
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

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const runPositioningGeneration = async (snapshot: PositioningFormState, intakeId: string) => {
    setGeneratingDeliverable(true);
    setDeliverableError(null);
    try {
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
      setDeliverable(result);

      const deliverableId = generateSafeId('deliv');
      const delivPath = `deliverables/${deliverableId}`;
      try {
        await setDoc(doc(db, 'deliverables', deliverableId), {
          submissionId: intakeId,
          kind: 'positioning' as const,
          lang: result.lang,
          businessName: snapshot.businessName.trim().slice(0, 140),
          fullName: snapshot.fullName.trim().slice(0, 120),
          email: snapshot.email.trim().slice(0, 160),
          deliverable: result.deliverable as unknown as Record<string, unknown>,
          status: 'draft' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (persistErr) {
        try {
          handleFirestoreError(persistErr, OperationType.CREATE, delivPath);
        } catch {
          // Non-blocking: deliverable is still displayed to the client
        }
      }
    } catch (err) {
      setDeliverableError(
        err instanceof Error
          ? err.message
          : isEs
          ? 'No pudimos generar tu Carta de Posicionamiento automática ahora mismo.'
          : 'Could not generate your automated Positioning Charter right now.'
      );
    } finally {
      setGeneratingDeliverable(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validateAll()) {
      setSubmitError(
        isEs
          ? 'Revisa los campos resaltados arriba antes de guardar tus respuestas.'
          : 'Please review the highlighted fields above before locking in your answers.'
      );
      return;
    }

    setIsSubmitting(true);
    const intakeId = generateSafeId('pos01');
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
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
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
            <span className="font-display font-extrabold tracking-[0.05em] text-sm whitespace-nowrap">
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
              onClick={onReturnHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A606B] hover:text-[#2B2F36] whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isEs ? 'Sitio Principal' : 'Main Site'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 sm:py-14">
        {submittedId ? (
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
                {isEs
                  ? 'Tus respuestas quedaron registradas—tu Carta de Posicionamiento está lista.'
                  : "You're all set—your automated 01. Positioning Charter is ready below."}
              </h1>
              <p className="text-sm sm:text-base text-[#5A606B] leading-relaxed max-w-2xl">
                {isEs ? (
                  <>
                    Generamos automáticamente tu <strong>Carta de Posicionamiento Estratégico</strong>{' '}
                    y tu <strong>Lista de 5 Banderas Rojas Anti-Avatar</strong> para que la
                    imprimas en PDF, la descargues o la revisemos juntos en tu llamada.
                  </>
                ) : (
                  <>
                    We automatically synthesized your <strong>Strategic Positioning Charter</strong>{' '}
                    and <strong>5-Point Anti-Avatar Red Flag Checklist</strong> below—ready to print
                    to PDF, download, or email directly.
                  </>
                )}
              </p>
              <div className="pt-3 border-t border-[#D4CFC4] flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-xs text-[#5A606B]">
                  {isEs
                    ? `Vinculado a ${form.businessName} (${form.email})`
                    : `Linked to ${form.businessName} (${form.email})`}
                </p>
                <button
                  type="button"
                  onClick={onReturnHome}
                  className="px-5 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126] transition-colors"
                >
                  {isEs ? 'Volver a Sorted Ventures' : 'Return to Sorted Ventures'}
                </button>
              </div>
            </div>

            {generatingDeliverable && (
              <div className="p-6 bg-[#FAF8F4] border border-[#2B2F36] flex items-center gap-3">
                <Loader2 className="w-4 h-4 text-[#C85A28] animate-spin shrink-0" />
                <span className="font-mono text-xs text-[#2B2F36]">
                  {isEs
                    ? 'Generando Carta de Posicionamiento y Lista Anti-Avatar...'
                    : 'Generating Strategic Positioning Charter & Anti-Avatar Checklist...'}
                </span>
              </div>
            )}

            {deliverableError && !generatingDeliverable && (
              <div className="p-5 border border-[#C85A28] bg-[#C85A28]/10 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#2B2F36]">{deliverableError}</p>
                <button
                  type="button"
                  onClick={() => submittedId && void runPositioningGeneration(form, submittedId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2B2F36] text-[#F4F1EA] font-mono text-xs hover:bg-[#1e2126]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isEs ? 'Reintentar Generación' : 'Retry Generation'}
                </button>
              </div>
            )}

            {deliverable && !generatingDeliverable && (
              <DeliverableViewer
                result={deliverable}
                meta={{
                  fullName: form.fullName,
                  businessName: form.businessName,
                  email: form.email,
                }}
              />
            )}

            {onContinueToMenu && (
              <div className="no-print bg-[#2B2F36] text-[#F4F1EA] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs
                      ? 'Motor de Margen y Cotización · Siguiente Pieza (2 de 4)'
                      : 'Profit & Quoting Engine · Next Brick (2 of 4)'}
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
          <form onSubmit={handleSubmit} className="space-y-8">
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
                  ? 'Responde con tus propias palabras—viñetas sencillas funcionan perfecto. Tu borrador se guarda automáticamente en este dispositivo para que puedas pausar entre clientes y continuar cuando quieras.'
                  : 'Answer in plain English—messy bullet points are completely fine. Your draft saves automatically on this device so you can pause between clients and resume anytime.'}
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
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                    {isEs ? 'Nombre Completo *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder={isEs ? 'Carlos Mendoza' : 'Maya Patel'}
                    maxLength={120}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-[#C85A28] mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                    {isEs ? 'Nombre del Negocio *' : 'Business Name *'}
                  </label>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder={isEs ? 'Barra Móvil Cobre' : 'Copper Pour Mobile Bar'}
                    maxLength={140}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.businessName && (
                    <p className="text-xs text-[#C85A28] mt-1">{errors.businessName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                    {isEs ? 'Correo (Vincula a Launchpad) *' : 'Email (Links to Launchpad) *'}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder={isEs ? 'carlos@barramovil.com' : 'maya@copperpour.com'}
                    maxLength={160}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.email && <p className="text-xs text-[#C85A28] mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#2B2F36] mb-1.5">
                  {isEs
                    ? 'Descripción en 1 Frase de Qué Hace tu Negocio *'
                    : '1-Sentence Description of What You Do *'}
                </label>
                <input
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
                  <p className="text-xs text-[#C85A28] mt-1">{errors.oneLineSummary}</p>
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
              <textarea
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
                <p className="text-xs text-[#C85A28]">{errors.q1CoreFocus}</p>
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
              <textarea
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
                <p className="text-xs text-[#C85A28]">{errors.q2CommodityTrap}</p>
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
                      <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                        {isEs ? '¿Quién firma el cheque? *' : 'Who writes the check? *'}
                      </label>
                      <input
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
                        <p className="text-xs text-[#C85A28] mt-1">
                          {errors[`buyer_${idx}_whoWritesCheck`]}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                          {isEs
                            ? '¿Qué los impulsa a contratarte? *'
                            : 'What triggers them to hire you? *'}
                        </label>
                        <textarea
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
                          <p className="text-xs text-[#C85A28] mt-1">
                            {errors[`buyer_${idx}_trigger`]}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                          {isEs
                            ? '¿Por qué son tu cliente más rentable y de menor estrés? *'
                            : 'Why are they your highest-profit, lowest-stress client? *'}
                        </label>
                        <textarea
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
                          <p className="text-xs text-[#C85A28] mt-1">
                            {errors[`buyer_${idx}_whyHighProfit`]}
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
                {positioningPains.map((pain) => {
                  const active = form.q4PainsSelected.includes(pain);
                  return (
                    <button
                      key={pain}
                      type="button"
                      onClick={() => toggleChecklist('q4PainsSelected', pain)}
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
                <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                  {isEs
                    ? 'Otros miedos específicos o malas experiencias en tu ramo (Opcional)'
                    : 'Other specific fears or industry horror stories (Optional)'}
                </label>
                <textarea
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
                <p className="text-xs text-[#C85A28]">{errors.q4PainsSelected}</p>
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
              <textarea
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
                <p className="text-xs text-[#C85A28]">{errors.q5DreamState}</p>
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
              <textarea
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
                <p className="text-xs text-[#C85A28]">{errors.q6SignatureStandard}</p>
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
                {positioningAntiAvatarFlags.map((flag) => {
                  const active = form.q7AntiAvatarSelected.includes(flag);
                  return (
                    <button
                      key={flag}
                      type="button"
                      onClick={() => toggleChecklist('q7AntiAvatarSelected', flag)}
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
                <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                  {isEs
                    ? 'Otras señales de alerta específicas de tu negocio (Opcional)'
                    : 'Any other nightmare client red flags (Optional)'}
                </label>
                <textarea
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
                <p className="text-xs text-[#C85A28]">{errors.q7AntiAvatarSelected}</p>
              )}
            </section>

            {submitError && (
              <div className="p-4 border border-[#C85A28] bg-[#C85A28]/10 text-sm text-[#2B2F36]">
                {submitError}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="font-mono text-xs text-[#5A606B]">{savedNotice}</span>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] disabled:opacity-60 transition-colors whitespace-nowrap"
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
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
