import { PositioningBook } from './PositioningBook';
import { menuHandoff } from '../lib/positioning';
import { practiceWorkbook } from '../lib/positioningPractice';
import { focusFirstError, Practice, PracticeNotice, useReceipt, useDelivery, useDraft } from './IntakeTools';
import { intakeIdWithCase, type ClientParams } from '../lib/intake';
import { useContext, useMemo, useState, useRef } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
} from 'lucide-react';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import { getSortedContent } from '../data/getSortedContent';
import {
  generateAutomatedDeliverable,
} from '../lib/deliverables';
import {
  db,
  generateSafeId,
  type IdealBuyerProfile,
} from '../lib/firebase';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { DeliverableViewer } from './DeliverableViewer';
import { KamonMark } from './KamonMark';

interface Step1IntakePageProps {
  initialParams: ClientParams;
  onReturnHome: () => void;
  onContinueToMenu?: (params: ClientParams) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DRAFT_KEY_PREFIX = 'sorted_positioning_draft_v1_';

type BuyerDraft = IdealBuyerProfile & { roles?: string; economics?: string };
interface PositioningFormState {
  alternatives: string;
  evidence: string;
  fullName: string;
  businessName: string;
  email: string;
  oneLineSummary: string;
  q1CoreFocus: string;
  q2CommodityTrap: string;
  q3BuyerProfiles: BuyerDraft[];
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
    alternatives: '', evidence: '',
    fullName: params.name || '',
    businessName: params.business || '',
    email: params.email || '',
    oneLineSummary: '',
    q1CoreFocus: '',
    q2CommodityTrap: '',
    q3BuyerProfiles: params.selectedBuyers?.length ? params.selectedBuyers.slice(0,3).map(b=>({
      whoWritesCheck:b.segment,trigger:b.buyingTrigger,whyHighProfit:'',
    })) : [emptyBuyer()],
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

  const updateBuyer = (index: number, field: keyof BuyerDraft, value: string) => {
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

  const [showPractice,setShowPractice] = useState(false);
  const [approved,setApproved] = useState(false);
  const [selected,setSelected] = useState<number[]>([]);
  const locked = useRef(false);
  const t = (en:string,es:string) => isEs ? es : en;
  const q = isEs ? 'P' : 'Q';
  const priorities = isEs ? ['Principal','Secundario','Ocasional'] : ['Primary','Secondary','Occasional'];

  // Store follow-ups as labelled, human-readable lines within the existing
  // answers. Regeneration and operator review see the same bounded text.
  const append = (value:string, label:string, extra?:string) => [value.trim(),
    extra?.trim() && label + ' · ' + extra.trim()].filter(Boolean).join('\n');
  const buyers = form.q3BuyerProfiles.map(b=>({
    whoWritesCheck:b.whoWritesCheck.trim(),
    trigger:append(b.trigger,t('Other roles','Otros roles'),b.roles),
    whyHighProfit:append(b.whyHighProfit,t('Business evidence','Datos del negocio'),b.economics),
  }));
  const assembled = {
    fullName:form.fullName.trim(), businessName:form.businessName.trim(), email:form.email.trim(),
    oneLineSummary:form.oneLineSummary.trim(),
    q1CoreFocus:form.q1CoreFocus.trim(), q2CommodityTrap:form.q2CommodityTrap.trim(),
    q3BuyerProfiles:buyers,
    q4PainsSelected:form.q4PainsSelected,
    q4PainsOther:append(form.q4PainsOther,t('Alternatives considered','Otras opciones'),form.alternatives),
    q5DreamState:form.q5DreamState.trim(),
    q6SignatureStandard:append(form.q6SignatureStandard,t('Evidence checked by owner','Evidencia revisada por el dueño'),form.evidence),
    q7AntiAvatarSelected:form.q7AntiAvatarSelected, q7AntiAvatarOther:form.q7AntiAvatarOther.trim(),
  };
  const issues: Record<string,string> = {};
  const required = (key:string,value:string,min:number,max:number) => {
    if (value.trim().length < min) issues[key]=t(`Please enter at least ${min} characters.`,`Escribe al menos ${min} caracteres.`);
    else if (value.trim().length > max) issues[key]=t(`Shorten this answer to ${max} characters including follow-ups.`,`Acorta la respuesta a ${max} caracteres con los detalles opcionales.`);
  };
  if(!practice) required('fullName',form.fullName,2,120);
  required('businessName',form.businessName,1,140);
  if (!practice && (!EMAIL_REGEX.test(assembled.email)||assembled.email.length>160)) issues.email=t('Enter a valid email.','Ingresa un correo válido.');
  required('oneLineSummary',form.oneLineSummary,5,300);
  for(const key of ['q1CoreFocus','q2CommodityTrap','q5DreamState','q6SignatureStandard'] as const) required(key,form[key],5,2000);
  if(assembled.q6SignatureStandard.length>2000) required('q6SignatureStandard',assembled.q6SignatureStandard,5,2000);
  buyers.forEach((buyer,i)=>{
    for (const key of ['whoWritesCheck','trigger','whyHighProfit'] as const) {
      const max = key==='whoWritesCheck'?300:500;
      required(`buyer_${i}_${key}`,buyer[key].length>max?buyer[key]:form.q3BuyerProfiles[i][key],2,max);
    }
  });
  if(!form.q4PainsSelected.length && form.q4PainsOther.trim().length<3) issues.q4PainsOther=t('Select a concern or describe one.','Elige o describe una preocupación.');
  if(assembled.q4PainsOther.length>1000) required('q4PainsOther',assembled.q4PainsOther,0,1000);
  if(!form.q7AntiAvatarSelected.length && form.q7AntiAvatarOther.trim().length<3) issues.q7AntiAvatarOther=t('Select or describe a condition to review.','Selecciona o describe una condición para revisar.');
  const errors = showErrors ? issues : {};
  const errorCount = Object.keys(errors).length;
  const result=delivery.deliverable;
  const practicePlan = practice && showPractice ? practiceWorkbook(assembled,isEs) : null;
  const workbook = practice ? practicePlan : result?.kind==='positioning' && 'workbook' in result.deliverable ? result.deliverable.workbook : null;

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    if(locked.current || submittedId) return;
    if(Object.keys(issues).length){setShowErrors(true);focusFirstError();return;}
    if(practice) {
      setShowPractice(true);
      setApproved(false);
      setSelected([]);
      window.scrollTo({top:0});
      return;
    }
    locked.current=true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const intakeId=intakeIdWithCase(generateSafeId('pos01'),initialParams.caseId);
      await setDoc(doc(db,'step1Intakes',intakeId),{
        ...assembled,status:'New',createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
      });
      clearDraft(true);
      setSubmittedId(intakeId);
      window.scrollTo({top:0});
      void delivery.run(intakeId,assembled,()=>generateAutomatedDeliverable('positioning',lang,assembled));
      void triggerSubmissionWebhook('positioning_01_intake',{
        intakeId,fullName:assembled.fullName,businessName:assembled.businessName,email:assembled.email,
      });
    } catch {
      locked.current=false;
      setSubmitError(t('Could not save your answers. Your draft remains available. Please retry.', 'No se pudieron guardar tus respuestas. Conservamos el borrador. Inténtalo de nuevo.'));
    } finally { setIsSubmitting(false); }
  };

  type TextKey = { [K in keyof PositioningFormState]: PositioningFormState[K] extends string ? K : never }[keyof PositioningFormState];
  function field(id:string, label:string, value:string, change:(value:string)=>void, max:number, rows=0, placeholder='') {
    const props = {
      id, value, placeholder, maxLength:max, 'aria-invalid':!!errors[id],
      'aria-describedby':errors[id] ? id+'-error' : undefined,
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change(e.target.value),
    };
    return <div>
      <label htmlFor={id}>{label}</label>
      {rows ? <textarea {...props} rows={rows}/> : <input {...props} type={id==='email'?'email':'text'}/>}
      {errors[id] && <p className="sv-error" id={id+'-error'}>{errors[id]}</p>}
    </div>;
  }
  function answer(key:TextKey,label:string,max=2000,rows=3,placeholder='') {
    return field(key,label,form[key],value=>updateField(key,value),max,rows,placeholder);
  }
  function question(n:number,title:string,hint:string,children:React.ReactNode) {
    return <fieldset aria-labelledby={'pos-title-'+n}>
      <div className="sv-kicker">{q}{n} / 7</div>
      <h2 id={'pos-title-'+n} className="sv-question">{title}</h2>
      <p className="sv-hint">{hint}</p>{children}
    </fieldset>;
  }
  const checks=(pain:boolean) => {
    const options=pain ? positioningPains : positioningAntiAvatarFlags;
    const other=pain ? alternate.positioningPains : alternate.positioningAntiAvatarFlags;
    const key=pain ? 'q4PainsSelected':'q7AntiAvatarSelected';
    return <div className="grid sm:grid-cols-2 gap-2 mb-4">
      {options.map((option,i)=>{
        const selected=form[key].includes(option)||form[key].includes(other[i]);
        return <button key={i} type="button" className="sv-border !justify-start text-left"
          aria-pressed={selected} onClick={()=>toggleChecklist(key,option,other[i])}>
          {selected && <Check size={16} aria-hidden/>}{option}
        </button>;
      })}
    </div>;
  };
  return <div className="min-h-screen bg-bone text-slate-ink">
    <header className="bg-paper border-b border-hairline">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><KamonMark className="w-6 h-6"/>
          <span className="font-display font-bold hidden sm:inline">SORTED VENTURES</span></div>
        <div className="flex items-center gap-4"><LanguageToggle/>
          <button type="button" disabled={isSubmitting} onClick={onReturnHome} className="flex gap-1 items-center text-sm">
            <ArrowLeft size={16}/>{practice ? t('Practice','Práctica') : t('Main site','Inicio')}
          </button></div>
      </div>
    </header>
    <main className="sv-form mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
      {notice || (submittedId || practicePlan ? <div className="space-y-5">
        {practice ? <>
          <PracticeNotice/>
          <p className="text-sm">{t('Offline rehearsal using your wording and a general call guide. The reviewed service tailors these tools to your business.', 'Práctica local con tus palabras y una guía general de llamadas. El servicio revisado adapta estas herramientas a tu negocio.')}</p>
          <button type="button" className="sv-border" onClick={()=>setShowPractice(false)}>{t('Edit answers','Editar respuestas')}</button>
        </> : <>
          <h1 className="font-display font-bold text-2xl">{t('We received your answers','Recibimos tus respuestas')}</h1>
          <p>{t('Reference','Referencia')} · {submittedId}</p>
          {delivery.deliveryStatus()}
        </>}
        {practicePlan ? <PositioningBook workbook={practicePlan} es={isEs} business={form.businessName} preview operator={false}/>
          : result && <DeliverableViewer result={result} meta={assembled}/>}
        {workbook && !delivery.pending && onContinueToMenu && <div className="p-5 bg-paper border border-hairline space-y-4">
          <h2 className="sv-question">{t('Optional next step · 02. Menu','Siguiente paso opcional · 02. Menú')}</h2>
          <p className="text-sm">{t('Menu is a separate service unless included in your bundle. Review section 05 first. You can take the workbook and stop here.', 'Menú es un servicio aparte si tu paquete no lo incluye. Revisa primero la sección 05. Puedes terminar aquí y conservar tu guía.')}</p>
          <fieldset className="space-y-3">
            <legend className="font-semibold">{t('Which needs should Menu use?','¿Qué necesidades debe usar Menú?')}</legend>
            <p className="text-sm">{t('Select the buyer summaries you can confirm. Leave uncertain ones out. You can still start Menu with just your service boundaries.',
              'Marca los resúmenes que puedas confirmar. Puedes pasar a Menú solo con los límites del servicio.')}</p>
            {workbook.buyers.map((b,i)=><label key={i} className="!flex gap-3 items-start">
              <input type="checkbox" className="mt-1" checked={selected.includes(i)} onChange={e=>{
                setSelected(e.target.checked?[...selected,i]:selected.filter(n=>n!==i));setApproved(false);
              }}/>
              <span className="space-y-1">
                <strong className="block">{b.name}</strong>
                <span className="block font-normal">{b.task} → {b.outcome}</span>
                <span className="block font-normal">{q}{b.needSource.slice(1)} · “{b.needQuote}”</span>
              </span>
            </label>)}
          </fieldset>
          <label className="!flex items-start gap-3"><input type="checkbox" id="approve-menu" checked={approved} onChange={e=>setApproved(e.target.checked)} className="mt-1"/>
            {t('I approve the selected needs, service boundaries and decision rules for this session. Carry them into Menu.','Apruebo las necesidades seleccionadas, los límites y las reglas para esta sesión. Usarlos en Menú.')}</label>
          <button type="button" className="sv-border disabled:opacity-50" disabled={!approved} onClick={()=>{
            if(approved) onContinueToMenu({name:assembled.fullName,business:assembled.businessName,email:assembled.email,
              menuNeeds:workbook.buyers.filter((_,i)=>selected.includes(i)).map(b=>({
                buyer:b.name,need:b.task,outcome:b.outcome,evidence:b.needQuote,source:b.needSource,
              })),
              menuDecisions:menuHandoff(workbook,result ? result.lang==='es' : isEs)});
          }}>{t('Continue with my decisions','Continuar con mis decisiones')} <ArrowRight size={16}/></button>
        </div>}
      </div> : <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <PracticeNotice/>
        <div className="pb-1">
          <div className="sv-kicker">{t('01. Positioning · Identity','01. Posicionamiento · Identidad')}</div>
          <h1 className="font-display font-bold tracking-tight text-3xl sm:text-4xl mt-2">{t('Which jobs are worth quoting?','¿Qué trabajos vale la pena cotizar?')}</h1>
          <p className="mt-3 leading-relaxed">{t('Seven questions shape your buyer profiles, value map, positioning, messages, call sheet and ten-inquiry worksheet.','Siete preguntas guían tus perfiles de cliente, mapa de valor, posicionamiento, mensajes, hoja de llamadas y registro de diez consultas.')}</p>
          <p className="sv-hint">{t('Returning clients · $250 or included in selected bundles. New clients start with Launchpad ($195). Leave out private client details.',
            'Clientes anteriores · $250 o incluido en paquetes seleccionados. Los clientes nuevos comienzan con Launchpad ($195). Omite datos privados de clientes.')}</p>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span role="status">{savedNotice}</span>
            <button type="button" className="underline" onClick={()=>{clearDraft();setSubmitError(null);setShowErrors(false);}}>{t('Clear draft','Borrar borrador')}</button>
          </div>
        </div>
        <fieldset className="space-y-4">
          <div className={practice ? '' : 'grid sm:grid-cols-3 gap-4'}>
            {!practice && answer('fullName',t('Full name','Nombre completo'),120,0)}
            {answer('businessName',t('Business','Negocio'),140,0)}
            {!practice && answer('email',t('Email','Correo electrónico'),160,0)}
          </div>
          {!practice && initialParams.caseId && <p className="sv-hint">{t('Use the email you used for Launchpad.','Usa el correo de Launchpad.')}</p>}
          {answer('oneLineSummary',t('What do you offer today, in one sentence?','¿Qué ofreces hoy, en una frase?'),300,2)}
        </fieldset>
        {question(1,t('What business do you want to build?','¿Qué negocio quieres construir?'),
          t('Consider your ideal week, team size, personal involvement and longer-term direction.','Piensa en tu semana ideal, el tamaño de tu equipo, tu participación y tus metas a largo plazo.'),
          answer('q1CoreFocus',t('Which work should grow, and what should no longer depend on you?','¿Qué trabajo debería crecer y qué debería dejar de depender de ti?')))}
        {question(2,t('Where do you draw the line?','¿Dónde pones el límite?'),
          t('Distinguish standard work, paid extras, exceptions to review, specialist referrals and firm exclusions.','Distingue el servicio habitual, extras, excepciones, trabajo para especialistas y exclusiones firmes.'),
          answer('q2CommodityTrap',t('Which requests would you change, refer or turn down?','¿Qué solicitudes cambiarías, derivarías o rechazarías?')))}
        {question(3,t('Who should you serve first?','¿A quién conviene atender primero?'),
          t('Start with one buyer. Add up to two others in priority order. Use roles instead of names.','Empieza con un cliente. Puedes agregar dos más por prioridad. Usa funciones en vez de nombres.'),<>
          {!!initialParams.selectedBuyers?.length && <div className="text-sm">
            <strong>{t('Selected in Launchpad','Selección de Launchpad')}</strong>
            <p>{t('Review the payer and trigger. Any existing draft takes priority.','Revisa quién paga y por qué llama. Conservamos tus borradores anteriores.')}</p>
            {initialParams.selectedBuyers.map((b,i)=><p key={i}>{b.segment} · {b.buyingTrigger}</p>)}
          </div>}
          {form.q3BuyerProfiles.map((b,i)=>{
            const buyerField=(key:keyof BuyerDraft,label:string,max:number,rows=0,example='')=>
              field(`buyer_${i}_${key}`,label,b[key]||'',v=>updateBuyer(i,key,v),max,rows,example);
            return <div key={i} className="sv-buyer space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <strong>{i+1} · {priorities[i]}</strong>
                <div className="flex gap-3 text-sm">
                  {i>0 && <button type="button" className="underline" onClick={()=>{
                    const reordered=[...form.q3BuyerProfiles];
                    reordered.splice(i-1,0,...reordered.splice(i,1));
                    updateField('q3BuyerProfiles',reordered);
                  }}>{t('Move up','Subir')}</button>}
                  {form.q3BuyerProfiles.length>1 && <button type="button" className="underline" onClick={()=>removeBuyer(i)}>{t('Remove','Quitar')}</button>}
                </div>
              </div>
              {buyerField('whoWritesCheck',t('Buyer type and who pays','Tipo de cliente y quién paga'),300)}
              <div className="grid sm:grid-cols-2 gap-3">
                {buyerField('trigger',t('What prompts them to call?','¿Qué los impulsa a llamar?'),500,2)}
                {buyerField('whyHighProfit',t('Why this priority? Consider your preferences.','¿Por qué esta prioridad? Piensa en tus preferencias.'),500,2)}
              </div>
              <details open={!!(b.roles||b.economics)}>
                <summary>{t('Different decision-makers or known job figures? (optional)','¿Otras personas deciden o conoces las cifras? (opcional)')}</summary>
                <div className="space-y-3">
                  {buyerField('roles',t('Who requests, approves, uses and evaluates the work?','¿Quién solicita, aprueba, usa y evalúa el trabajo?'),220,2)}
                  {buyerField('economics',t('Revenue, margin, payment reliability, difficulty and repeat work','Ingresos, margen, puntualidad de pago, dificultad y recurrencia'),250,2,t('Leave unknowns open for Pricing.','Deja lo desconocido para Precios.'))}
                </div>
              </details>
            </div>;
          })}
          {buyers.length<3 && <button type="button" className="sv-border mt-3" onClick={addBuyer}><Plus size={16}/>{t('Add buyer type','Agregar tipo de cliente')}</button>}
        </>)}
        {question(4,t('What is the buyer trying to solve?','¿Qué quiere resolver el cliente?'),
          t('Select the concerns you have heard or describe them below.','Selecciona las inquietudes que has escuchado o descríbelas abajo.'),<>
          {checks(true)}
          {answer('q4PainsOther',t('In their words, what is at stake?','En sus palabras, ¿qué está en juego?'),1000,2)}
          <details className="mt-3"><summary>{t('What else have they considered? (optional)','¿Qué otras opciones han considerado? (opcional)')}</summary>
            {answer('alternatives',t('Another provider, a cheaper offer, in-house work, DIY, waiting or doing nothing','Otro proveedor, menor precio, equipo interno, hacerlo por cuenta propia, esperar o no hacer nada'),400,2)}</details>
        </>)}
        {question(5,t('What does a good result look like?','¿Cómo se reconoce un buen resultado?'),
          t('Describe what must get done, what worries them and what a delay or mistake could cost.','Describe la tarea, lo que les preocupa y lo que podría costar un retraso o un error.'),
          answer('q5DreamState',t('What would each buyer notice or be able to do afterward?','¿Qué notaría o podría hacer después cada cliente?')))}
        {question(6,t('What makes your service different?','¿Qué distingue tu servicio?'),
          t('Choose something the customer can observe. Separate current practice from future plans.','Elige algo que el cliente pueda observar. Distingue lo que ya haces de lo que planeas hacer.'),<>
          {answer('q6SignatureStandard',t('What do you do consistently and how can the customer check?','¿Qué haces siempre y cómo lo puede comprobar el cliente?'))}
          <details className="mt-3"><summary>{t('Add evidence you have checked (optional)','Agregar evidencia que has revisado (opcional)')}</summary>
            {answer('evidence',t('What did you verify in a completed job, review, referral or lost bid?','¿Qué confirmaste en un trabajo, reseña, recomendación o cotización perdida?'),600,2)}
          </details>
        </>)}
        {question(7,t('What should your team ask before quoting?','¿Qué debe preguntar tu equipo antes de cotizar?'),
          t('Select situations that need a closer look. A concern alone is a reason to ask a question.','Marca situaciones que requieren atención. Una duda por sí sola es motivo para preguntar.'),<>
          {checks(false)}
          {answer('q7AntiAvatarOther',t('Which decisions can the team make, and when must they ask you?','¿Qué puede decidir el equipo y cuándo debe consultarte?'),1000,2)}
        </>)}
        {errorCount>0 && <p role="alert" className="sv-error">{t('Check the highlighted answers','Revisa las respuestas marcadas')} ({errorCount})</p>}
        {submitError && <p role="alert" className="sv-error">{submitError}</p>}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <span className="text-sm">{practice?t('Offline · No submission','Sin conexión · Sin envío'):t('AI draft for review · No charge on submission','Borrador con IA para revisión · Sin cobro al enviar')}</span>
          <button type="submit" disabled={isSubmitting} className="inline-flex gap-2 items-center px-5 py-3 bg-[#99421c] text-white font-semibold disabled:opacity-60">
            {practice?t('Preview my answers','Ver mis respuestas'):isSubmitting?t('Saving…','Guardando…'):t('Submit Positioning','Enviar Posicionamiento')} <ArrowRight size={16}/>
          </button>
        </div>
      </form>)}
    </main>
  </div>;
}
