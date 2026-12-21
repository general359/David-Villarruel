import {useState} from 'react';
import type {ApprovedServices} from '../lib/intake';
import {serviceContext} from '../lib/servicePath';
import './positioning.css';

export function ServiceScope({scope,stage,es,index,apply}:{scope:ApprovedServices;stage:string;es:boolean;index:number;apply:(i:number,values:string[])=>void}) {
  const t=(en:string,sp:string)=>es?sp:en;
  const [selected,select]=useState(index);
  const offer=scope.offers[selected];
  const values=serviceContext(stage,scope,selected,es);
  if(!offer||!values.length)return null;
  return <section className="sv-form space-y-3 p-5 border-l-4 border-burnt bg-paper">
    <h2 className="font-display text-xl font-semibold">{t('Bring in an approved service','Usa un servicio aprobado')}</h2>
    <label>{t('Which offer are you working on?','¿En qué oferta estás trabajando?')}
      <select value={selected} onChange={e=>select(Number(e.target.value))}>
        {scope.offers.map((o,i)=><option key={i} value={i}>{o.name}</option>)}
      </select></label>
    <p>{offer.idealFor} · {offer.benefit}</p>
    <p className="text-sm">{t('Your answers stay intact. Review the separate Menu notes below each question. Applying replaces only those notes.',
      'Tus respuestas se conservan. Revisa las notas del Menú en cada pregunta. Al aplicar se reemplazan solo esas notas.')}</p>
    <button type="button" className="sv-border" onClick={()=>apply(selected,values)}>{t('Use this scope','Aplicar este alcance')}</button>
    <button type="button" className="underline text-sm ml-3" onClick={()=>apply(-1,[])}>{t('Clear Menu notes','Quitar notas del Menú')}</button>
  </section>;
}
