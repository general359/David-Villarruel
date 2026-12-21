import {createContext,useContext,useState} from 'react';
import {useLanguage} from '../lib/i18n';
import {SORTED_BUNDLES} from '../config/bundles';
import type {ClientParams} from '../lib/intake';
import {routes,paths,nextSteps,type Stage,type Destination,type Path} from '../lib/servicePath';

type Open=(stage:Destination,params:ClientParams)=>void;
export const OpenModule=createContext<Open|undefined>(undefined);
export function ServicePath({stage,params,fallback}:{stage:Stage;params:ClientParams;fallback?:(p:ClientParams&Required<Pick<ClientParams,'name'|'business'|'email'>>)=>void}){
  const open=useContext(OpenModule);
  const es=useLanguage().lang==='es';
  const t=(en:string,sp:string)=>es?sp:en;
  const [path,select]=useState<Path|undefined>(params.path);
  const choices=nextSteps(stage,path);
  if(!open&&!fallback)return null;
  return <section className="sv-form bg-paper border border-hairline mt-5 p-5 space-y-3">
    <h3 className="font-display font-semibold">{t('Keep this tool or continue','Conserva esta herramienta o continúa')}</h3>
    <p className="text-sm">{t('Save your copy before leaving. Open another worksheet only if it’s part of your plan. This won’t place an order.',
      'Guarda tu copia antes de salir. Abre otra hoja solo si está en tu plan. Esto no genera una compra.')}</p>
    {open&&<label>{t('Follow a bundle or choose a step','Sigue un paquete o elige un paso')}
      <select value={path||''} onChange={e=>select((e.target.value||undefined) as Path|undefined)}>
        <option value="">{t('Choose a step','Elegir paso')}</option>
        {SORTED_BUNDLES.filter(b=>b.id in paths).map(b=><option key={b.id} value={b.id}>{es?b.nameEs:b.name}</option>)}
      </select></label>}
    <div className="flex gap-2 flex-wrap">{(open?choices:choices.slice(0,1)).map((dest,i)=><button type="button" className="sv-border" key={dest}
      onClick={()=>open?open(dest,{...params,path}):fallback?.({...params,name:params.name||'',business:params.business||'',email:params.email||''})}>
      {i===0&&path?t('Next · ','Siguiente · '):''}{routes[dest][es?1:0]} →</button>)}</div>
  </section>;
}
