import {measures,stages,scoreNotes} from '../lib/scorecard';
import {horizonPrefix} from '../lib/fieldwork';
import {CostWorksheet} from './CostWorksheet';
import {priceAudit} from '../lib/costWorksheet';
import {ServicePath} from './ServicePath';
import {ServiceScope} from './ServiceScope';
import {handoffParams} from '../lib/servicePath';
import {pagesHtml,type Page} from '../lib/positioningDocuments';
import {saveFile,printFile} from '../lib/print';
import { focusFirstError, Practice, PracticeNotice, useReceipt, useDelivery, useDraft } from './IntakeTools';
import { intakeIdWithCase, type ClientParams } from '../lib/intake';
import { useContext, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Check, Loader2, RotateCcw } from 'lucide-react';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import {
  generateAutomatedDeliverable,
  type ConnectingInputPayload,
  type GeneratedDeliverableResult,
  type HorizonInputPayload,
  type JourneyInputPayload,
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

export type BrickClientParams = ClientParams;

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
    | 'journey'
    | 'systems'
    | 'pricing'
    | 'connecting'
    | 'protection'
    | 'scorecard'
    | 'horizon';
  collectionName:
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

  const practice = useContext(Practice);
  const { form, setForm, clearDraft, savedNotice } = useDraft(config.draftKeyPrefix, initialParams,
    () => createInitialState(config, initialParams));
  const [checked,setChecked]=useState(false);
  const locked=useRef(false);
  const isHorizon=config.kind==='horizon';
  const answerKey=(key:string)=>isHorizon&&key==='q5PeerReferralNetwork'?'independence':key;
  const [showErrors, setShowErrors] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { submittedId, setSubmittedId, notice } = useReceipt();
  const delivery = useDelivery();

  const updateMetaField = (key: 'fullName' | 'businessName' | 'email', value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateAnswerField = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      answers: { ...prev.answers, [field]: value },
    }));
  };

  const handleClearDraft = () => {
    clearDraft();
    setShowErrors(false);
    setSubmitError(null);
  };

  const selected=Number(form.answers.menuChoice??initialParams.offerIndex??0);
  const activeIndex=initialParams.approvedServices?.offers[selected]?selected:0;
  const attach=(i:number,values:string[])=>setForm(old=>{
    const answers:Record<string,string>={...old.answers,menuChoice:String(i)};
    config.questions.forEach((q,j)=>{answers['menu_'+q.field]=values[j]||'';});
    return {...old,answers};
  });
  const nextParams=handoffParams({...initialParams,offerIndex:activeIndex},form,practice);
  if(selected<0)delete nextParams.approvedServices;
  const score=config.kind==='scorecard'?scoreNotes(form.answers,isEs):null;
  const audit=config.kind==='pricing'?priceAudit(form.answers,isEs):null;
  const assembled=Object.fromEntries(config.questions.map((q,i)=>[q.field,[
    (answerKey(q.field)!==q.field?horizonPrefix:'')+(form.answers[answerKey(q.field)]?.trim()||''),form.answers['menu_'+q.field]?.trim(),audit?.notes[i],score?.[i],
  ].filter(Boolean).join('\n')]));
  const validateAll = () => {
    const next: Record<string, string> = {};
    if (!practice && (form.fullName.trim().length < 2 || form.fullName.trim().length > 120)) {
      next.fullName = isEs ? 'Ingresa tu nombre completo.' : 'Enter your full name.';
    }
    if (!practice && (form.businessName.trim().length < 1 || form.businessName.trim().length > 140)) {
      next.businessName = isEs ? 'Ingresa el nombre de tu negocio.' : 'Enter your business name.';
    }
    if (!practice && (!EMAIL_REGEX.test(form.email.trim()) || form.email.trim().length > 160)) {
      next.email = !initialParams.caseId ? (isEs ? 'Ingresa un correo válido.' : 'Enter a valid email address.') : isEs
        ? 'Usa el mismo correo de Launchpad para vincular tu expediente.'
        : 'Enter the same email used on Launchpad so we can link your file.';
    }
    for (const q of config.questions) {
      const val = (form.answers[answerKey(q.field)] || '').trim();
      if (assembled[q.field].length>2000){
        next[q.field]=isEs?'Acorta la respuesta, la hoja y las notas a 2,000 caracteres en total.':'Shorten the answer, worksheet and notes to 2,000 characters combined.';
      } else if (val.length < 5) {
        next[q.field] = isEs ? q.errorEs : q.errorEn;
      }
    }
    if(audit)for(const field of audit.invalid)next['audit_'+field]=isEs?'Revisa la cifra.':'Check this number.';
    return next;
  };
  const violations = validateAll();
  const errors: Record<string, string> = showErrors ? violations : {};
  const errorCount = Object.keys(errors).length;
  const complete = config.questions.filter(q => !violations[q.field]).length;

  const runDeliverableGeneration = async (snapshot: BrickFormState, intakeId: string) => {
    await delivery.run(intakeId, snapshot, async () => {
      const baseData = {
        fullName: snapshot.fullName.trim(),
        businessName: snapshot.businessName.trim(),
        email: snapshot.email.trim(),
      };

      let result: GeneratedDeliverableResult;
      if (config.kind === 'journey') {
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

      return result;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (isSubmitting || submittedId || locked.current) return;
    if (Object.keys(violations).length) {
      setShowErrors(true);
      focusFirstError();
      return;
    }

    if (practice) { setChecked(true); return; }
    locked.current=true;
    setIsSubmitting(true);
    const intakeId = intakeIdWithCase(generateSafeId(config.idPrefix), initialParams.caseId);
    const path = `${config.collectionName}/${intakeId}`;

    const answerPayload: Record<string, string> = {};
    for (const q of config.questions) {
      answerPayload[q.field] = assembled[q.field];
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
      clearDraft(true);
      void triggerSubmissionWebhook(config.webhookEvent, {
        intakeId,
        fullName: payload.fullName,
        businessName: payload.businessName,
        email: payload.email,
      });
      setSubmittedId(intakeId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void runDeliverableGeneration({...form,answers:assembled}, intakeId);
    } catch (err) {
      locked.current=false;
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

  const worksheet:Page={
    title:isEs?config.titleEs:config.titleEn,
    intro:isEs?'Práctica privada · Respuestas del dueño pendientes de revisión.':'Private practice · Owner answers awaiting review.',
    tables:[{title:isEs?'Preparación escrita':'Written preparation',columns:[],
      rows:config.questions.map(q=>[isEs?q.kickerEs:q.kickerEn,answerKey(q.field)!==q.field?assembled[q.field].slice(horizonPrefix.length):assembled[q.field]])}],
  };
  const practiceHtml=()=>pagesHtml([worksheet],worksheet.title,isEs,'',true);

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex flex-col">
      {/* Quiet Private Client Intake Header */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4] border-b border-[#2B2F36] no-print">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <KamonMark className="w-6 h-6 text-[#2B2F36] shrink-0" />
            <span className="hidden sm:inline font-display font-extrabold tracking-[0.05em] text-sm whitespace-nowrap">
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
                  {isEs ? config.lockedBannerEs : config.lockedBannerEn} · Ref {submittedId}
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

            {config.kind === 'horizon' && !delivery.pending && (
              <aside className="bg-linen p-5 text-sm">
                {isEs ? 'Acuerda quién decidirá durante tu ausencia y cuándo revisarás el resultado.'
                  : 'Agree who will decide during your absence and when to review the result.'}
              </aside>
            )}
            {!delivery.pending && config.kind!=='horizon' && <ServicePath
              stage={config.kind==='pricing'?'pricing-engine':config.kind} params={nextParams} fallback={onContinueNext}/>}
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="intake-form space-y-6">
            <PracticeNotice />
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

            <div className="space-y-2">
              <div className="flex justify-between gap-3 text-sm font-semibold">
                <span>{isEs ? 'Preguntas respondidas' : 'Questions answered'}</span>
                <span>{complete} / {config.questions.length}</span>
              </div>
              <progress className="block h-2 w-full accent-burnt-hover" aria-label={isEs ? 'Preguntas respondidas' : 'Questions answered'}
                value={complete} max={config.questions.length} />
              <p className="text-xs text-slate-muted">{isEs ? 'Usa cifras reales o marca las estimaciones. Omite datos bancarios y nombres de clientes.'
                : 'Use actual figures or label estimates. Leave out bank details and customer names.'}</p>
            </div>
            {initialParams.approvedServices&&<ServiceScope scope={initialParams.approvedServices} stage={config.kind} es={isEs} index={activeIndex} apply={attach}/>}
            {!practice&&<section className="bg-[#FAF8F4] border border-[#2B2F36] p-6 sm:p-7 space-y-5">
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
                    onChange={(e) => updateMetaField('fullName', e.target.value)}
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
                    onChange={(e) => updateMetaField('businessName', e.target.value)}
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
                    {isEs ? 'Correo (Vincula a Expediente) *' : 'Email (Links to File) *'}
                  </label>
                  <input id="input-email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
                    type="email"
                    value={form.email}
                    onChange={(e) => updateMetaField('email', e.target.value)}
                    placeholder={isEs ? 'carlos@barramovil.com' : 'maya@copperpour.com'}
                    maxLength={160}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                  {errors.email && <p id="email-error" className="text-xs text-burnt-hover mt-1">{errors.email}</p>}
                </div>
              </div>
            </section>}

            {isHorizon&&form.answers.q5PeerReferralNetwork&&<details className="p-4 border">
              <summary>{isEs?'Respuesta anterior sobre referencias. No se enviará.':'Previous referral answer. It will not be sent.'}</summary>
              <p>{form.answers.q5PeerReferralNetwork}</p></details>}
            {audit&&<CostWorksheet es={isEs} values={form.answers} edit={updateAnswerField}/>}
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
                        aria-pressed={isSelected}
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

            {score&&<fieldset className="sv-form p-5 bg-paper space-y-4">
              <legend className="font-semibold">{isEs?'Qué medir ahora · opcional':'What to watch now · optional'}</legend>
              <label>{isEs?'Etapa actual':'Current stage'}
                <select value={form.answers.stage||'0'} onChange={e=>updateAnswerField('stage',e.target.value)}>
                  {stages.map((name,i)=><option key={i} value={i}>{name[isEs?1:0]}</option>)}
                </select>
              </label>
              {measures.map((row,i)=><label key={i}><input type="checkbox" checked={form.answers['measure'+i]==='yes'}
                onChange={e=>updateAnswerField('measure'+i,e.target.checked?'yes':'')}/> {row[isEs?1:0]}</label>)}
            </fieldset>}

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
                  aria-invalid={!!errors[q.field]}
                  aria-describedby={errors[q.field] ? q.field + '-error' : undefined}
                  rows={3}
                  value={form.answers[answerKey(q.field)] || ''}
                  onChange={(e) => updateAnswerField(answerKey(q.field), e.target.value)}
                  placeholder={isEs ? q.placeholderEs : q.placeholderEn}
                  maxLength={2000}
                  className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y leading-relaxed"
                />
                {!!form.answers['menu_'+q.field]&&<label className="sv-form block text-sm">
                  {isEs?'Notas del Menú que se incluirán en esta respuesta':'Menu notes included with this answer'}
                  <textarea rows={3} value={form.answers['menu_'+q.field]} onChange={e=>updateAnswerField('menu_'+q.field,e.target.value)}/>
                </label>}
                {errors[q.field] && <p id={q.field + '-error'} className="text-sm text-burnt-hover">{errors[q.field]}</p>}
              </section>
            ))}

            {errorCount > 0 && (
              <p role="alert" className="text-sm text-burnt-hover">
                {isEs ? `Revisa los campos marcados (${errorCount}).` : `Please check the highlighted fields (${errorCount}).`}
              </p>
            )}
            {submitError && (
              <div className="p-4 border border-[#C85A28] bg-[#C85A28]/10 text-xs text-[#2B2F36]">
                {submitError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="font-mono text-[11px] text-[#5A606B]">{savedNotice}</p>
              {practice ? <button className="px-4 py-3 text-sm bg-slate-ink text-white" type="submit">
                {Object.keys(violations).length ? (isEs ? 'Revisar respuestas' : 'Check answers') :
                  (isEs ? 'Todo listo · Solo práctica' : 'Complete · Practice only')}
              </button> : <button
                type="submit"
                disabled={isSubmitting}
                className="intake-submit inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors disabled:opacity-60"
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
              </button>}
            </div>
            {practice&&checked&&!Object.keys(violations).length&&<section className="sv-book" role="region" aria-label={worksheet.intro}>
              <article><h2>{worksheet.title}</h2><p>{worksheet.intro}</p>
                <dl>{worksheet.tables[0].rows.map(([key,v])=><div key={key}><dt>{key}</dt><dd>{v}</dd></div>)}</dl>
                <div className="sv-actions">
                  <button type="button" onClick={()=>printFile(practiceHtml())}>{isEs?'Imprimir':'Print'}</button>
                  <button type="button" onClick={()=>saveFile(config.kind+'-practice.html',practiceHtml())}>{isEs?'Descargar respuestas':'Download answers'}</button>
                </div>
                {config.kind!=='horizon'&&<ServicePath stage={config.kind==='pricing'?'pricing-engine':config.kind}
                  params={nextParams} fallback={onContinueNext}/>}
              </article>
            </section>}
          </form>
        ))}
      </main>
    </div>
  );
}
