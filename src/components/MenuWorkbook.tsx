import {ServicePath} from './ServicePath';
import {useEffect,useState} from 'react';
import {checkMenuPlan,practiceMenu,type MenuBook,type OfferPlan} from '../lib/menu';
import {buyerPage,menuEmail,menuHtml,menuPages} from '../lib/menuDocuments';
import {saveFile,printFile} from '../lib/print';
import type {ClientParams} from '../lib/intake';
import './positioning.css';

export type SaveMenu=(book:MenuBook,approved:boolean)=>Promise<void>;
type Props={
  initial:MenuBook; business:string; es:boolean; practice?:boolean; operator?:boolean;
  ready?:boolean; onEdit?:()=>void; released?:boolean; onSave?:SaveMenu; handoff?:{params:ClientParams;next:(params:ClientParams)=>void};
};
export function MenuWorkbook({initial,business,es,practice,operator,ready=true,onEdit,released,onSave,handoff}:Props) {
  const t=(en:string,sp:string)=>es?sp:en;
  const [book,setBook]=useState(initial);
  const [language,setLanguage]=useState(es);
  useEffect(()=>{
    if(!practice||language===es)return;
    setBook(current=>{
      const from=practiceMenu(current.input,language).plan;
      const to=practiceMenu(current.input,es).plan;
      const next=structuredClone(current);
      const plan=next.plan;
      if(plan.structure===from.structure)plan.structure=to.structure;
      for(const k of ['check','authority','script'] as const)if(plan.changes[k]===from.changes[k])plan.changes[k]=to.changes[k];
      plan.assets.forEach((a,i)=>{
        if(a.name===from.assets[i].name){
          plan.offers.forEach(o=>o.assets=o.assets.map(n=>n===a.name?to.assets[i].name:n));
          a.name=to.assets[i].name;
        }
        for(const k of ['unit','delegate'] as const)if(a[k]===from.assets[i][k])a[k]=to.assets[i][k];
      });
      plan.offers.forEach(o=>{
        const idx=from.offers.findIndex(f=>f.name===o.name);
        if(idx>=0)o.name=to.offers[idx].name;
        for(const k of ['prep','extras'] as const)if(o[k]===from.offers[0][k])o[k]=to.offers[0][k];
      });
      return next;
    });
    setLanguage(es);
  },[practice,language,es]);
  const [active,setActive]=useState(0);
  const [approved,approve]=useState(!!released);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState('');
  const {input,plan:p}=book;
  const pages=menuPages(book,es);
  const current=pages[active];
  const [confirmed,setConfirmed]=useState(!!released);
  const draft=!!practice||!approved||!!operator&&!confirmed;
  const file=(only?:number)=>menuHtml(book,es,practice?t('Private practice','Práctica privada'):business,draft,only);
  function download(only?:number){
    const {filename,html}=file(only);
    saveFile(filename,html);
  }
  const valid=(()=>{
    try {checkMenuPlan(structuredClone(p),input);return true;}catch{return false;}
  })();
  function edit(change:(plan:OfferPlan)=>void) {
    const next=structuredClone(p);
    change(next);
    setBook({input,plan:next});
    onEdit?.();
    approve(false);setConfirmed(false);setMessage('');
  }
  async function save(){
    if(!onSave||saving)return;
    setSaving(true);setMessage('');
    try {
      await onSave(book,approved);
      setConfirmed(approved);
      setMessage(approved?t('Released.','Entregado.'):t('Draft saved.','Borrador guardado.'));
    } catch {setMessage(t('Could not save. Keep this page open and retry.','No se pudo guardar. Mantén la página abierta e intenta de nuevo.'));}
    finally {setSaving(false);}
  }
  const field=(label:string,value:string,change:(plan:OfferPlan,value:string)=>void,max=550)=>
    <label key={label} className="mt-3">{label}
      <textarea rows={value.length>85?3:1} value={value} aria-invalid={!value.trim()||value.length>max}
        onChange={e=>edit(next=>change(next,e.target.value))}/>
      {value.length>max&&<span className="sv-error">{value.length} / {max}</span>}
    </label>;
  const offerFields={
    name:t('Offer name','Nombre de la oferta'),idealFor:t('For whom','Para quién'),benefit:t('Desired result','Resultado deseado'),
    prep:t('Customer preparation','Preparación del cliente'),limit:t('Access and limits','Acceso y límites'),extras:t('Changes and extras','Cambios y extras'),
  };
  const nav=t('Workbook sections','Secciones de la guía');
  return <section className="sv-book">
    <header>
      <div className="sv-kicker">02 · {practice?t('Private practice','Práctica privada'):business}</div>
      <h2>{t('Your service workbook','Tu guía de servicios')}</h2>
      <p role="status">{draft?t('Draft for review','Borrador para revisión'):t('Scope approved by owner','Alcance aprobado por el dueño')}</p>
      <p>{t('Share only the service menu with customers. The full workbook contains private business information.',
        'Comparte solo el menú de servicios con los clientes. La guía completa contiene datos privados.')}</p>
    </header>
    <nav aria-label={nav}>{pages.map((page,i)=><button type="button" key={i} aria-pressed={i===active} onClick={()=>setActive(i)}>
      <span>0{i+1}</span> {page.title}</button>)}</nav>
    <article>
      <div className="sv-kicker">{active===buyerPage?t('For customers','Para clientes'):active===3||active===4?t('Team','Equipo'):t('Owner only','Solo para el dueño')}</div>
      <h3 aria-live="polite">{current.title}</h3>
      <p>{current.intro}</p>
      <div className="sv-actions">
        <button type="button" onClick={()=>download(active)}>{t('Download section','Descargar sección')}</button>
        <button type="button" onClick={()=>printFile(file(active).html)}>{t('Print section','Imprimir sección')}</button>
      </div>
      {current.tables.map((tb,i)=><div key={i}>
        <h4>{tb.title}</h4>
        {tb.columns.length?<div className="overflow-x-auto" role="region" tabIndex={0} aria-label={tb.title}>
          <table><thead><tr>{tb.columns.map(col=><th scope="col" key={col}>{col}</th>)}</tr></thead>
            <tbody>{tb.rows.map((row,j)=><tr key={j}>{row.map((v,k)=><td key={k}>{v}</td>)}</tr>)}</tbody>
          </table>
        </div>:<dl>{tb.rows.map(([label,value],j)=><div key={j}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      </div>)}
      {active===5&&<button type="button" className="mt-4" onClick={()=>saveFile('menu.csv','\ufeff'+current.tables.map(tb=>
        [tb.title,tb.columns.join(','),...tb.rows.map(row=>row.join(','))].join('\r\n')).join('\r\n\r\n'),'text/csv')}>
        {t('Download empty tracker','Descargar registro en blanco')}</button>}
    </article>
    <footer className="sv-form">
      <details>
        <summary>{t('Whiteboard · edit the service and group the work','Pizarra · ajustar el servicio y agrupar el trabajo')}</summary>
        <p>{t('Check each source with the owner. Include only work you can deliver. Use different options only when the scope changes. Edits reset approval.',
          'Confirma cada fuente con el dueño. Incluye solo trabajo que puedes realizar. Crea opciones cuando cambie el alcance. Cada edición anula la aprobación.')}</p>
        <fieldset disabled={saving}>
          {field(t('First step for customers','Primer paso del cliente'),p.entry,(q,v)=>q.entry=v,160)}
          {field(t('Why this structure','Por qué esta estructura'),p.structure,(q,v)=>q.structure=v)}
          {p.assets.map((a,i)=><section key={i} className="sv-buyer">
            <strong>{input.buyers[Number(a.buyerId)-1]?.buyer} · “{a.quote}”</strong>
            {field(t('Customer-facing name','Nombre para el cliente'),a.name,(q,v)=>{
              q.assets[i].name=v;
              q.offers.forEach(o=>o.assets=o.assets.map(n=>n===a.name?v:n));
            },65)}
            {field(t('Purpose','Propósito'),a.role,(q,v)=>q.assets[i].role=v)}
            {field(t('Who can do it?','¿Quién lo puede hacer?'),a.delegate,(q,v)=>q.assets[i].delegate=v)}
            {field(t('Unit or complexity driver','Unidad o factor de complejidad'),a.unit,(q,v)=>q.assets[i].unit=v)}
          </section>)}
          {p.offers.map((o,i)=><section key={i} className="sv-buyer">
            <strong>{t('Offer','Oferta')} {i+1}</strong>
            {(Object.keys(offerFields) as (keyof typeof offerFields)[]).map(k=>field(offerFields[k],o[k],(q,v)=>q.offers[i][k]=v,k==='name'?65:150))}
            <h4>{t('Included work','Trabajo incluido')}</h4>
            {p.assets.map((a,j)=><label key={j} className="py-1">
              <input type="checkbox" checked={o.assets.includes(a.name)} onChange={()=>edit(q=>{
                q.offers[i].assets=o.assets.includes(a.name)?o.assets.filter(n=>n!==a.name):[...o.assets,a.name];
              })}/> {a.name}</label>)}
            {p.offers.length>1&&<button type="button" onClick={()=>edit(q=>q.offers.splice(i,1))}>{t('Remove this option','Quitar esta opción')}</button>}
          </section>)}
          {p.offers.length<4&&input.model!=='single'&&<button type="button" className="mt-3" onClick={()=>edit(q=>q.offers.push({
            name:'',benefit:'',idealFor:'',limit:'',prep:'',extras:'',assets:[],
          }))}>{t('+ Another option','+ Otra opción')}</button>}
          {field(t('Before agreeing to a change','Antes de aceptar un cambio'),p.changes.check,(q,v)=>q.changes.check=v)}
          {field(t('Decision authority','Quién decide'),p.changes.authority,(q,v)=>q.changes.authority=v)}
          {field(t('Customer script','Guion para el cliente'),p.changes.script,(q,v)=>q.changes.script=v)}
          {p.review.map((r,i)=><section className="sv-buyer" key={i}>
            <strong>“{r.request}”</strong>
            {field(t('Proposed decision','Decisión propuesta'),r.action,(q,v)=>q.review[i].action=v)}
            {field(t('Reason','Motivo'),r.reason,(q,v)=>q.review[i].reason=v)}
            {field(t('Evidence to check','Evidencia que revisar'),r.verify,(q,v)=>q.review[i].verify=v)}
            <button type="button" onClick={()=>edit(q=>q.review.splice(i,1))}>{t('Discard suggestion','Descartar sugerencia')}</button>
          </section>)}
          {(['commercial','recurring'] as const).map(k=>input[k]&&<label key={k} className="mt-3">
            {k==='commercial'?t('Commercial option','Opción comercial'):t('Recurring option','Opción recurrente')}
            <textarea value={p[k]} onChange={e=>edit(q=>q[k]=e.target.value)}/></label>)}
        </fieldset>
      </details>
      {!valid&&<p className="sv-error" role="alert">{t('Check field lengths, distinct names, at least one component per offer and any price or percentage. Resolve these before approving.',
        'Revisa longitudes, nombres únicos, al menos un componente por oferta y cualquier precio o porcentaje antes de aprobar.')}</p>}
      {operator&&!ready&&<p className="mt-4">Complete the handoff plan and evidence check above before release.</p>}
      <label className="mt-5"><input type="checkbox" id="approve-services"  disabled={!valid||saving||!!operator&&!ready&&!approved} checked={approved} onChange={e=>{approve(e.target.checked);setConfirmed(false);setMessage('');}}/> {practice?t('Rehearse approval','Practicar aprobación'):
        operator?t('The owner approved these offers and limits after review.','El dueño aprobó estas ofertas y límites tras revisarlos.'):
        t('I reviewed the evidence and approve these offers and limits for my own use.','Revisé la evidencia y apruebo estas ofertas y límites para mi uso.')}</label>
      {!operator&&<p className="sv-hint">{t('Edits stay on this screen. Download a copy before leaving.','Los cambios solo están en esta pantalla. Descarga una copia antes de salir.')}</p>}
      <div className="sv-actions">
        {onSave&&<button type="button" disabled={!valid||saving||approved&&!ready} onClick={save}>{approved?t('Save and release','Guardar y entregar'):t('Save corrected draft','Guardar borrador corregido')}</button>}
        <button type="button" onClick={()=>download(buyerPage)}>{t('Customer menu only','Solo menú para clientes')}</button>
        <button type="button" onClick={()=>download()}>{t('Private workbook','Guía privada')}</button>
        <button type="button" onClick={()=>printFile(file().html)}>{t('Print private workbook','Imprimir guía privada')}</button>
      </div>
      <p role="status">{message}</p>
      <details><summary>{t('Customer email text','Texto para el cliente')}</summary>
        <textarea readOnly rows={8} aria-label={t('Customer email','Correo del cliente')} value={menuEmail(book,es,!draft,true)}/></details>
      <details><summary>{t('Private owner email text','Texto privado para el dueño')}</summary>
        <textarea readOnly rows={8} aria-label={t('Private owner email','Correo privado del dueño')} value={menuEmail(book,es,!draft)}/></details>
      {handoff&&approved&&valid&&<ServicePath stage="menu" fallback={handoff.next} params={{...handoff.params,
        approvedServices:{entry:p.entry,offers:p.offers,components:p.assets.map(({name,role,unit,delegate})=>({name,role,unit,delegate})),changes:p.changes}}}/>}
    </footer>
  </section>;
}
