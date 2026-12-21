import { useContext, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, generateSafeId } from '../lib/firebase';
import { generateAutomatedDeliverable } from '../lib/deliverables';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import { intakeIdWithCase, type ClientParams } from '../lib/intake';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { discoveryFromAnswers, menuIssues, menuPackets, models, modelNames, newMenuAnswers } from '../lib/menuIntake';
import { practiceMenu } from '../lib/menu';
import { focusFirstError, Practice, PracticeNotice, useReceipt, useDelivery, useDraft } from './IntakeTools';
import { MenuWorkbook } from './MenuWorkbook';
import './positioning.css';

interface Props {
  initialParams: ClientParams;
  onReturnHome: () => void;
  onContinueToJourney?: (params: ClientParams) => void;
}

export function MenuIntakePage({initialParams,onReturnHome,onContinueToJourney}:Props) {
  const {lang}=useLanguage();
  const es=lang==='es';
  const t=(en:string,sp:string)=>es?sp:en;
  const practice=useContext(Practice);
  const {form,setForm,savedNotice,clearDraft}=useDraft('sorted_menu_draft_v1_',initialParams,()=>({
    fullName:initialParams.name||'',businessName:initialParams.business||'',email:initialParams.email||'',
    answers:newMenuAnswers(initialParams),
  }));
  const {notice,submittedId,setSubmittedId}=useReceipt();
  const delivery=useDelivery();
  const [show,setShow]=useState(false);
  const [preview,setPreview]=useState(false);
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  const locked=useRef(false);
  const a=form.answers;
  const d=discoveryFromAnswers(a);
  const assembled={fullName:form.fullName.trim(),businessName:form.businessName.trim(),email:form.email.trim(),...menuPackets(d)};
  const issues=menuIssues(d,es);
  if(!practice) {
    if(assembled.fullName.length<2||assembled.fullName.length>120)issues.fullName=t('Enter your name.','Escribe tu nombre.');
    if(!assembled.businessName||assembled.businessName.length>140)issues.businessName=t('Enter the business name.','Escribe el nombre del negocio.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(assembled.email)||assembled.email.length>160)issues.email=t('Check the email address.','Revisa tu correo.');
  }
  const update=(key:string,value:string)=>setForm(old=>({...old,answers:{...old.answers,[key]:value,
    ...(/^\d(evidence|buyer|outcome|need)$/.test(key)?{[key[0]+'source']:''}:{}),
  }}));
  const field=(key:string,label:string,rows=2)=>{
    const error=show&&issues[key];
    const contact=key==='fullName'||key==='businessName'||key==='email';
    const attrs={id:'menu-'+key,'aria-invalid':!!error,'aria-describedby':error?'err-'+key:undefined,
      value:contact?form[key]:a[key]||'',
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>{
        const v=e.target.value;
        if(contact)setForm(old=>({...old,[key]:v}));else update(key,v);
      }};
    return <div key={key} className="mt-4"><label>{label}
      {contact?<input type={key==='email'?'email':'text'} maxLength={key==='email'?160:key==='fullName'?120:140} {...attrs}/>:
        <textarea rows={rows} {...attrs}/>}</label>
      {error&&<p className="sv-error" id={'err-'+key}>{error}</p>}</div>;
  };
  async function submit(e:React.FormEvent) {
    e.preventDefault();
    if(locked.current||submittedId)return;
    if(Object.keys(issues).length){setShow(true);focusFirstError();return;}
    if(practice){setPreview(true);window.scrollTo({top:0});return;}
    locked.current=true;setBusy(true);setFailed(false);
    try {
      const intakeId=intakeIdWithCase(generateSafeId('menu02'),initialParams.caseId);
      await setDoc(doc(db,'menuIntakes',intakeId),{...assembled,status:'New',createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
      clearDraft(true);setSubmittedId(intakeId);
      window.scrollTo({top:0});
      void delivery.run(intakeId,assembled,()=>generateAutomatedDeliverable('menu',lang,assembled));
      const {fullName,businessName,email}=assembled;
      void triggerSubmissionWebhook('menu_02_intake',{intakeId,fullName,businessName,email});
    } catch {locked.current=false;setFailed(true);}
    finally {setBusy(false);}
  }
  const result=delivery.deliverable;
  const book=preview?practiceMenu(d,es):result?.kind==='menu'&&'menuBook' in result.deliverable?result.deliverable.menuBook:null;
  const incoming=newMenuAnswers(initialParams);
  const differences=Object.entries(incoming).filter(([k,v])=>v&&k!=='count'&&k!=='model'&&v!==a[k]);
  return <main className="sv-form bg-bone min-h-screen py-8 px-4">
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3"><button className="sv-border" onClick={onReturnHome}>← Sorted Ventures</button><LanguageToggle/></div>
      <PracticeNotice/>
      <header>
        <p className="sv-kicker">{t('02 · Menu','02 · Menú')}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight my-3">{t('What does the customer actually get?','¿Qué recibe el cliente en concreto?')}</h1>
        <p>{t('Describe how you solve a real request. We’ll organize that work into a menu a buyer can understand and a guide your team can use. You decide what stays. Prices come in Step 05.',
          'Describe cómo atiendes una solicitud real. Organizaremos el trabajo en un menú claro para el cliente y una guía para tu equipo. Tú decides qué conservar. Los precios van en el paso 05.')}</p>
      </header>
      {notice||((submittedId||preview)?<>
        {preview?<button className="sv-border" onClick={()=>setPreview(false)}>{t('Edit answers and reset whiteboard','Editar respuestas y reiniciar pizarra')}</button>:
          <><p role="status">{t('Answers received','Respuestas recibidas')} · {submittedId}</p>{delivery.deliveryStatus()}</>}
        {book&&<MenuWorkbook initial={book} es={es} business={assembled.businessName} practice={practice}
          handoff={onContinueToJourney&&{params:{name:assembled.fullName,business:assembled.businessName,email:assembled.email,
            practice,caseId:initialParams.caseId},next:onContinueToJourney}}/>}
      </>:<form className="space-y-5" noValidate onSubmit={submit}>
        {!practice&&<fieldset disabled={busy}><legend className="sv-kicker">{t('Contact','Contacto')}</legend>
          {field('fullName',t('Your name','Tu nombre'))}{field('businessName',t('Business','Negocio'))}{field('email',t('Email','Correo'))}</fieldset>}
        {differences.length>0&&<details className="bg-paper p-5">
          <summary>{t('Compare with Positioning','Comparar con Posicionamiento')}</summary>
          <p>{t('Your draft is intact. Copy any details you want to keep into the fields below.','Conservamos tu borrador. Copia los detalles que quieras mantener en las respuestas.')}</p>
          {initialParams.menuNeeds?.map((n,i)=><p key={i} className="mt-3"><strong>{n.buyer}</strong> · {n.need} → {n.outcome} · {n.source} {n.evidence}</p>)}
          {Object.entries(initialParams.menuDecisions||{}).map(([k,v])=><p key={k} className="mt-3">{v}</p>)}
          <button type="button" className="sv-border mt-3" onClick={()=>setForm(old=>{
            const values={...old.answers};
            for(const [k,v] of differences){
              const idx=k[0];
              const matches=!/^\d/.test(k)||['buyer','need','outcome','evidence'].every(f=>
                !old.answers[idx+f]?.trim()||old.answers[idx+f]===incoming[idx+f]);
              if(matches&&!values[k]?.trim())values[k]=v;
            }
            values.count=String(Math.max(d.buyers.length,Number(incoming.count)));
            return {...old,answers:values};
          })}>{t('Fill empty fields for matching buyers','Completar campos vacíos de clientes coincidentes')}</button>
        </details>}
        <fieldset disabled={busy}>
          <legend className="sv-kicker">{t('01 · Start with the need','01 · Empieza por la necesidad')}</legend>
          <p className="sv-question">{t('Think of the last time someone asked for help.','Piensa en la última vez que alguien te pidió ayuda.')}</p>
          <p className="sv-hint">{t('Use customer types only. Leave out names, contact details and sensitive records. Short notes are enough.',
            'Usa tipos de clientes. Omite nombres, datos de contacto y documentos confidenciales. Bastan notas breves.')}</p>
          {d.buyers.map((b,i)=><section className="sv-buyer" key={i}>
            <h2 className="sv-kicker">{t('Customer','Cliente')} {i+1}</h2>
            {field(i+'buyer',t('Who needs help?','¿Quién necesita ayuda?'),1)}
            {field(i+'need',t('What happened that made them call?','¿Qué pasó para que te llamaran?'))}
            {field(i+'outcome',t('What would a good result look like to them?','¿Qué consideran un buen resultado?'))}
            {field(i+'evidence',t('What did they say or do that confirms this? Optional','¿Qué dijeron o hicieron que lo confirma? Opcional'))}
            {b.source&&<small>{t('From Positioning','De Posicionamiento')} · {b.source}</small>}
            {field(i+'method',t('Walk us through your solution. What skills, materials or tools do you use?','Describe tu solución paso a paso. ¿Qué conocimientos, materiales o herramientas usas?'),4)}
            {field(i+'upkeep',t('What do you leave behind or follow up on? Optional','¿Qué entregas o revisas después? Opcional'))}
          </section>)}
          <div className="flex flex-wrap gap-2 mt-4">
            {d.buyers.length<3&&<button type="button" className="sv-border" onClick={()=>update('count',String(d.buyers.length+1))}>{t('+ Another customer type','+ Otro tipo de cliente')}</button>}
            {d.buyers.length>1&&<button type="button" className="sv-border" onClick={()=>update('count',String(d.buyers.length-1))}>{t('Exclude last type','Excluir último tipo')}</button>}
          </div>
        </fieldset>
        <fieldset disabled={busy}><legend className="sv-kicker">{t('02 · Scope','02 · Alcance')}</legend>
          {field('q1KeepServices',t('Which services can you reliably deliver today?','¿Qué servicios puedes prestar hoy de forma consistente?'))}
          {field('entry',t('How does someone start? What must you check first?','¿Cómo se empieza? ¿Qué debes verificar primero?'))}
          {field('q4ScopeCreepFences',t('Where does the work stop? Include access, revisions and who approves changes.','¿Dónde termina el trabajo? Incluye acceso, revisiones y quién aprueba cambios.'),4)}
        </fieldset>
        <fieldset disabled={busy}><legend className="sv-kicker">{t('03 · Optional details','03 · Detalles opcionales')}</legend>
          {field('resources',t('What can you reuse with another customer tomorrow?','¿Qué puedes reutilizar mañana con otro cliente?'))}
          {field('missing',t('What still needs to be built or taught?','¿Qué falta crear o enseñar?'))}
          {field('q2KillList',t('Which requests deserve a second look? How often do they come up and what happened?','¿Qué solicitudes conviene revisar? ¿Con qué frecuencia llegan y qué ocurrió?'))}
          {field('commercial',t('Do businesses have a distinct need?','¿Tienen otras empresas una necesidad distinta?'))}
          {field('recurring',t('Is there a reason for repeat service?','¿Hay un motivo para repetir el servicio?'))}
          <label className="mt-5">{t('How would you like to sell this?','¿Cómo quieres ofrecerlo?')}
            <select value={d.model} onChange={e=>update('model',e.target.value)}>{models.map((m,i)=><option key={m} value={m}>{modelNames(es)[i]}</option>)}</select>
          </label>
          {['q3TierIdeas','q5DecoyAndRecurring'].map(k=>k in a&&field(k,t('Ideas from your previous draft','Ideas del borrador anterior')))}
        </fieldset>
        {failed&&<p role="alert">{t('Could not save. Your answers are here. Try again.','No se pudo guardar. Tus respuestas siguen aquí. Inténtalo de nuevo.')}</p>}
        {show&&Object.keys(issues).length>0&&<p role="alert">{t('Check the marked fields.','Revisa los campos marcados.')}</p>}
        <div className="flex justify-between flex-wrap items-center gap-3">
          <button type="button" disabled={busy} className="underline" onClick={()=>clearDraft()}>{t('Reset answers','Restablecer respuestas')}</button>
          <span role="status" className="text-sm">{savedNotice}</span>
          <button type="submit" disabled={busy} className="bg-slate-ink text-bone px-5 py-4 font-semibold">{busy?t('Saving…','Guardando…'):practice?t('Open private whiteboard','Abrir pizarra privada'):t('Send for review','Enviar para revisión')} →</button>
        </div>
      </form>)}
    </div>
  </main>;
}
