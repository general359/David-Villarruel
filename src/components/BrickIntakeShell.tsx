import { useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Check, Loader2, RefreshCw, RotateCcw } from 'lucide-react';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import {
  generateAutomatedDeliverable,
  type ConnectingInputPayload,
  type GeneratedDeliverableResult,
  type HorizonInputPayload,
  type JourneyInputPayload,
  type MenuInputPayload,
  type PricingInputPayload,
  type ProtectionInputPayload,
  type ScorecardInputPayload,
  type SystemsInputPayload,
} from '../lib/deliverables';
import {
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  type ScorecardOperatorMode,
} from '../lib/firebase';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { DeliverableViewer } from './DeliverableViewer';
import { KamonMark } from './KamonMark';

export interface BrickClientParams {
  name?: string;
  business?: string;
  email?: string;
}

export interface BrickQuestionDef {
  field: string;
  kickerEn: string;
  kickerEs: string;
  questionEn: string;
  questionEs: string;
  placeholderEn: string;
  placeholderEs: string;
  errorEn: string;
  errorEs: string;
  highlightBorder?: boolean;
}

export interface BrickModeOption {
  value: ScorecardOperatorMode;
  labelEn: string;
  labelEs: string;
  descEn: string;
  descEs: string;
}

export interface BrickModeSelectorDef {
  field: 'operatorMode';
  kickerEn: string;
  kickerEs: string;
  questionEn: string;
  questionEs: string;
  defaultValue: ScorecardOperatorMode;
  options: [BrickModeOption, BrickModeOption];
}

export interface BrickIntakeConfig {
  kind:
    | 'menu'
    | 'journey'
    | 'systems'
    | 'pricing'
    | 'connecting'
    | 'protection'
    | 'scorecard'
    | 'horizon';
  collectionName:
    | 'menuIntakes'
    | 'journeyIntakes'
    | 'systemsIntakes'
    | 'pricingIntakes'
    | 'connectingIntakes'
    | 'protectionIntakes'
    | 'scorecardIntakes'
    | 'horizonIntakes';
  idPrefix: string;
  draftKeyPrefix: string;
  webhookEvent:
    | 'menu_02_intake'
    | 'journey_03_intake'
    | 'systems_04_intake'
    | 'pricing_05_intake'
    | 'connecting_06_intake'
    | 'protection_07_intake'
    | 'scorecard_08_intake'
    | 'horizon_intake';
  headerTagEn: string;
  headerTagEs: string;
  modeSelector?: BrickModeSelectorDef;
  blockKickerEn: string;
  blockKickerEs: string;
  titleEn: string;
  titleEs: string;
  introEn: string;
  introEs: string;
  submitLabelEn: string;
  submitLabelEs: string;
  generatingLabelEn: string;
  generatingLabelEs: string;
  lockedBannerEn: string;
  lockedBannerEs: string;
  successHeadlineEn: string;
  successHeadlineEs: string;
  successSubEn: string;
  successSubEs: string;
  questions: [
    BrickQuestionDef,
    BrickQuestionDef,
    BrickQuestionDef,
    BrickQuestionDef,
    BrickQuestionDef
  ];
  nextBrick?: {
    kickerEn: string;
    kickerEs: string;
    titleEn: string;
    titleEs: string;
    descEn: string;
    descEs: string;
    ctaEn: string;
    ctaEs: string;
  };
}

interface BrickIntakeShellProps {
  config: BrickIntakeConfig;
  initialParams: BrickClientParams;
  onReturnHome: () => void;
  onContinueNext?: (params: { name: string; business: string; email: string }) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface BrickFormState {
  fullName: string;
  businessName: string;
  email: string;
  selectedMode?: ScorecardOperatorMode;
  answers: Record<string, string>;
}

function createInitialState(
  config: BrickIntakeConfig,
  params: BrickClientParams
): BrickFormState {
  const answers: Record<string, string> = {};
  for (const q of config.questions) {
    answers[q.field] = '';
  }
  return {
    fullName: params.name || '',
    businessName: params.business || '',
    email: params.email || '',
    selectedMode: config.modeSelector?.defaultValue,
    answers,
  };
}

export function BrickIntakeShell({
  config,
  initialParams,
  onReturnHome,
  onContinueNext,
}: BrickIntakeShellProps) {
  const { lang } = useLanguage();
  const isEs = lang === 'es';

  const storageKey = useMemo(() => {
    const emailSlug = (initialParams.email || 'default')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 48);
    return `${config.draftKeyPrefix}${emailSlug}`;
  }, [config.draftKeyPrefix, initialParams.email]);

  const [form, setForm] = useState<BrickFormState>(() => {
    const base = createInitialState(config, initialParams);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BrickFormState>;
        return {
          fullName: parsed.fullName || base.fullName,
          businessName: parsed.businessName || base.businessName,
          email: parsed.email || base.email,
          selectedMode: parsed.selectedMode || base.selectedMode,
          answers: {
            ...base.answers,
            ...(parsed.answers || {}),
          },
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

  // Auto-save draft to localStorage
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

  const updateMetaField = (key: 'fullName' | 'businessName' | 'email', value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const updateAnswerField = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      answers: { ...prev.answers, [field]: value },
    }));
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
    setForm(createInitialState(config, initialParams));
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
    for (const q of config.questions) {
      const val = (form.answers[q.field] || '').trim();
      if (val.length < 5) {
        next[q.field] = isEs ? q.errorEs : q.errorEn;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const runDeliverableGeneration = async (snapshot: BrickFormState, intakeId: string) => {
    setGeneratingDeliverable(true);
    setDeliverableError(null);
    try {
      const baseData = {
        fullName: snapshot.fullName.trim(),
        businessName: snapshot.businessName.trim(),
        email: snapshot.email.trim(),
      };

      let result: GeneratedDeliverableResult;
      if (config.kind === 'menu') {
        const payload: MenuInputPayload = {
          ...baseData,
          q1KeepServices: (snapshot.answers.q1KeepServices || '').trim(),
          q2KillList: (snapshot.answers.q2KillList || '').trim(),
          q3TierIdeas: (snapshot.answers.q3TierIdeas || '').trim(),
          q4ScopeCreepFences: (snapshot.answers.q4ScopeCreepFences || '').trim(),
          q5DecoyAndRecurring: (snapshot.answers.q5DecoyAndRecurring || '').trim(),
        };
        result = await generateAutomatedDeliverable('menu', lang, payload);
      } else if (config.kind === 'journey') {
        const payload: JourneyInputPayload = {
          ...baseData,
          q1BookingToStart: (snapshot.answers.q1BookingToStart || '').trim(),
          q2PrepConfusion: (snapshot.answers.q2PrepConfusion || '').trim(),
          q3DeliveryTouchpoints: (snapshot.answers.q3DeliveryTouchpoints || '').trim(),
          q4UpdateChasing: (snapshot.answers.q4UpdateChasing || '').trim(),
          q5PostJobCloseout: (snapshot.answers.q5PostJobCloseout || '').trim(),
        };
        result = await generateAutomatedDeliverable('journey', lang, payload);
      } else if (config.kind === 'systems') {
        const payload: SystemsInputPayload = {
          ...baseData,
          q1TargetService: (snapshot.answers.q1TargetService || '').trim(),
          q2LoadoutPrep: (snapshot.answers.q2LoadoutPrep || '').trim(),
          q3DeliveryRhythm: (snapshot.answers.q3DeliveryRhythm || '').trim(),
          q4FinalQaWalkaway: (snapshot.answers.q4FinalQaWalkaway || '').trim(),
          q5DayOneHireRules: (snapshot.answers.q5DayOneHireRules || '').trim(),
        };
        result = await generateAutomatedDeliverable('systems', lang, payload);
      } else if (config.kind === 'pricing') {
        const payload: PricingInputPayload = {
          ...baseData,
          q1DirectCosts: (snapshot.answers.q1DirectCosts || '').trim(),
          q2TimeAndOverhead: (snapshot.answers.q2TimeAndOverhead || '').trim(),
          q3CurrentRatesAndFloor: (snapshot.answers.q3CurrentRatesAndFloor || '').trim(),
          q4ComplexityTriggers: (snapshot.answers.q4ComplexityTriggers || '').trim(),
          q5DepositAndTerms: (snapshot.answers.q5DepositAndTerms || '').trim(),
        };
        result = await generateAutomatedDeliverable('pricing', lang, payload);
      } else if (config.kind === 'connecting') {
        const payload: ConnectingInputPayload = {
          ...baseData,
          q1LeadChannels: (snapshot.answers.q1LeadChannels || '').trim(),
          q2FirstQuestions: (snapshot.answers.q2FirstQuestions || '').trim(),
          q3TopObjections: (snapshot.answers.q3TopObjections || '').trim(),
          q4WhereLeadsGhost: (snapshot.answers.q4WhereLeadsGhost || '').trim(),
          q5BookingGoal: (snapshot.answers.q5BookingGoal || '').trim(),
        };
        result = await generateAutomatedDeliverable('connecting', lang, payload);
      } else if (config.kind === 'protection') {
        const payload: ProtectionInputPayload = {
          ...baseData,
          q1EntityStructure: (snapshot.answers.q1EntityStructure || '').trim(),
          q2BankingSeparation: (snapshot.answers.q2BankingSeparation || '').trim(),
          q3InsuranceCoverage: (snapshot.answers.q3InsuranceCoverage || '').trim(),
          q4ContractsAndDeposits: (snapshot.answers.q4ContractsAndDeposits || '').trim(),
          q5NeededAdvisors: (snapshot.answers.q5NeededAdvisors || '').trim(),
        };
        result = await generateAutomatedDeliverable('protection', lang, payload);
      } else if (config.kind === 'scorecard') {
        const payload: ScorecardInputPayload = {
          ...baseData,
          operatorMode:
            snapshot.selectedMode === 'Multi-Crew Shop' ? 'Multi-Crew Shop' : 'Solo Operator',
          q1CurrentTracking: (snapshot.answers.q1CurrentTracking || '').trim(),
          q2WeeklyTargets: (snapshot.answers.q2WeeklyTargets || '').trim(),
          q3JobMarginVisibility: (snapshot.answers.q3JobMarginVisibility || '').trim(),
          q4FinancialBlindSpots: (snapshot.answers.q4FinancialBlindSpots || '').trim(),
          q5CadenceAndCpa: (snapshot.answers.q5CadenceAndCpa || '').trim(),
        };
        result = await generateAutomatedDeliverable('scorecard', lang, payload);
      } else {
        const payload: HorizonInputPayload = {
          ...baseData,
          q1WorkloadCeiling: (snapshot.answers.q1WorkloadCeiling || '').trim(),
          q2TwelveMonthGoal: (snapshot.answers.q2TwelveMonthGoal || '').trim(),
          q3NextHireRole: (snapshot.answers.q3NextHireRole || '').trim(),
          q4DelegationBlockers: (snapshot.answers.q4DelegationBlockers || '').trim(),
          q5PeerReferralNetwork: (snapshot.answers.q5PeerReferralNetwork || '').trim(),
        };
        result = await generateAutomatedDeliverable('horizon', lang, payload);
      }

      setDeliverable(result);

      const deliverableId = generateSafeId('deliv');
      const delivPath = `deliverables/${deliverableId}`;
      try {
        await setDoc(doc(db, 'deliverables', deliverableId), {
          submissionId: intakeId,
          kind: config.kind,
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
          // Non-blocking: deliverable is still shown to the client
        }
      }
    } catch (err) {
      setDeliverableError(
        err instanceof Error
          ? err.message
          : isEs
          ? 'No pudimos generar tu entregable automático ahora mismo.'
          : 'Could not generate your automated deliverable right now.'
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
    const intakeId = generateSafeId(config.idPrefix);
    const path = `${config.collectionName}/${intakeId}`;

    const answerPayload: Record<string, string> = {};
    for (const q of config.questions) {
      answerPayload[q.field] = (form.answers[q.field] || '').trim().slice(0, 2000);
    }

    const payload: Record<string, unknown> = {
      fullName: form.fullName.trim().slice(0, 120),
      businessName: form.businessName.trim().slice(0, 140),
      email: form.email.trim().slice(0, 160),
      ...answerPayload,
      status: 'New' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (config.modeSelector) {
      payload[config.modeSelector.field] =
        form.selectedMode || config.modeSelector.defaultValue;
    }

    try {
      await setDoc(doc(db, config.collectionName, intakeId), payload);
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
      void triggerSubmissionWebhook(config.webhookEvent, {
        intakeId,
        fullName: payload.fullName,
        businessName: payload.businessName,
        email: payload.email,
      });
      setSubmittedId(intakeId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void runDeliverableGeneration(form, intakeId);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setSubmitError(
          isEs
            ? 'No pudimos enviar tus respuestas ahora mismo. Intenta de nuevo.'
            : 'Could not submit your intake right now. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex flex-col">
      {/* Quiet Private Client Intake Header */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4] border-b border-[#2B2F36] no-print">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <KamonMark className="w-6 h-6 text-[#2B2F36] shrink-0" />
            <span className="font-display font-extrabold tracking-[0.05em] text-sm whitespace-nowrap">
              SORTED VENTURES
            </span>
            <span className="text-[#D4CFC4] hidden sm:inline">·</span>
            <span className="font-mono text-xs text-[#C85A28] hidden sm:inline truncate">
              {isEs ? config.headerTagEs : config.headerTagEn}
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
                  {isEs ? config.lockedBannerEs : config.lockedBannerEn} · Ref {submittedId}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B2F36]">
                {isEs ? config.successHeadlineEs : config.successHeadlineEn}
              </h1>
              <p className="text-sm sm:text-base text-[#5A606B] leading-relaxed max-w-2xl">
                {isEs ? config.successSubEs : config.successSubEn}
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
                  {isEs ? config.generatingLabelEs : config.generatingLabelEn}
                </span>
              </div>
            )}

            {deliverableError && !generatingDeliverable && (
              <div className="p-5 border border-[#C85A28] bg-[#C85A28]/10 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#2B2F36]">{deliverableError}</p>
                <button
                  type="button"
                  onClick={() => submittedId && void runDeliverableGeneration(form, submittedId)}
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

            {/* Continue to Next Brick Handoff Bar */}
            {config.nextBrick && onContinueNext && (
              <div className="no-print bg-[#2B2F36] text-[#F4F1EA] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs ? config.nextBrick.kickerEs : config.nextBrick.kickerEn}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold">
                    {isEs ? config.nextBrick.titleEs : config.nextBrick.titleEn}
                  </h2>
                  <p className="text-xs text-[#E8E3D8]/85 max-w-xl leading-relaxed">
                    {isEs ? config.nextBrick.descEs : config.nextBrick.descEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onContinueNext({
                      name: form.fullName.trim(),
                      business: form.businessName.trim(),
                      email: form.email.trim(),
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C85A28] text-[#FAF8F4] text-xs font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap shrink-0"
                >
                  {isEs ? config.nextBrick.ctaEs : config.nextBrick.ctaEn}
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
                  {isEs ? config.blockKickerEs : config.blockKickerEn}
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
                {isEs ? config.titleEs : config.titleEn}
              </h1>
              <p className="text-sm sm:text-base text-[#5A606B] leading-relaxed max-w-2xl">
                {isEs ? config.introEs : config.introEn}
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
                    onChange={(e) => updateMetaField('fullName', e.target.value)}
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
                    onChange={(e) => updateMetaField('businessName', e.target.value)}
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
                    {isEs ? 'Correo (Vincula a Expediente) *' : 'Email (Links to File) *'}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateMetaField('email', e.target.value)}
                    placeholder={isEs ? 'carlos@barramovil.com' : 'maya@copperpour.com'}
                    maxLength={160}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.email && <p className="text-xs text-[#C85A28] mt-1">{errors.email}</p>}
                </div>
              </div>
            </section>

            {/* Optional Adaptive Mode Selector (e.g., 08. Scorecard Solo vs. Multi-Crew) */}
            {config.modeSelector && (
              <section className="bg-[#FAF8F4] border border-[#2B2F36] p-6 sm:p-7 space-y-4">
                <div className="space-y-1">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs ? config.modeSelector.kickerEs : config.modeSelector.kickerEn}
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#2B2F36]">
                    {isEs ? config.modeSelector.questionEs : config.modeSelector.questionEn}
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {config.modeSelector.options.map((opt) => {
                    const isSelected =
                      (form.selectedMode || config.modeSelector?.defaultValue) === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, selectedMode: opt.value }))}
                        className={`text-left p-4 border transition-colors space-y-1.5 ${
                          isSelected
                            ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                            : 'bg-[#F4F1EA] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold">
                            {isEs ? opt.labelEs : opt.labelEn}
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase ${
                              isSelected ? 'text-[#C85A28]' : 'text-[#5A606B]'
                            }`}
                          >
                            {isSelected
                              ? isEs
                                ? 'Seleccionado'
                                : 'Selected'
                              : isEs
                              ? 'Elegir'
                              : 'Select'}
                          </span>
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            isSelected ? 'text-[#E8E3D8]/90' : 'text-[#5A606B]'
                          }`}
                        >
                          {isEs ? opt.descEs : opt.descEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 5 Domain Questions */}
            {config.questions.map((q) => (
              <section
                key={q.field}
                className={`bg-[#FAF8F4] border p-6 sm:p-7 space-y-3 ${
                  q.highlightBorder ? 'border-[#C85A28]' : 'border-[#D4CFC4]'
                }`}
              >
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs ? q.kickerEs : q.kickerEn}
                </span>
                <label
                  htmlFor={`${config.kind}-${q.field}`}
                  className="block font-display text-lg font-bold text-[#2B2F36]"
                >
                  {isEs ? q.questionEs : q.questionEn}
                </label>
                <textarea
                  id={`${config.kind}-${q.field}`}
                  rows={3}
                  value={form.answers[q.field] || ''}
                  onChange={(e) => updateAnswerField(q.field, e.target.value)}
                  placeholder={isEs ? q.placeholderEs : q.placeholderEn}
                  maxLength={2000}
                  className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y leading-relaxed"
                />
                {errors[q.field] && <p className="text-xs text-[#C85A28]">{errors[q.field]}</p>}
              </section>
            ))}

            {submitError && (
              <div className="p-4 border border-[#C85A28] bg-[#C85A28]/10 text-xs text-[#2B2F36]">
                {submitError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="font-mono text-[11px] text-[#5A606B]">{savedNotice}</p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {isEs ? 'Guardando...' : 'Locking In...'}
                  </>
                ) : (
                  <>
                    {isEs ? config.submitLabelEs : config.submitLabelEn}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
