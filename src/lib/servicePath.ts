import type {ApprovedServices,ClientParams} from './intake';

export const routes={
  journey:['03 · Journey','03 · Recorrido'],systems:['04 · Systems','04 · Sistemas'],
  'pricing-engine':['05 · Pricing','05 · Precios'],connecting:['06 · Connecting','06 · Conexión'],
  protection:['07 · Protection','07 · Protección'],scorecard:['08 · Scorecard','08 · Tablero'],
  horizon:['Horizon','Horizonte'],
};
export type Destination=keyof typeof routes;
const all=Object.keys(routes) as Destination[];
export const paths={
  'profit-quoting':['systems','pricing-engine','horizon'],
  'business-in-a-box':all,
  'b2b-scaling':['systems','pricing-engine','scorecard','horizon'],
} satisfies Record<string,Destination[]>;
export type Path=keyof typeof paths;
export type Stage='menu'|Destination;
export function nextSteps(stage:Stage,path?:Path):Destination[]{
  const steps:readonly Destination[]=path?paths[path]:all;
  const start=stage==='menu'?-1:all.indexOf(stage);
  return steps.filter(k=>all.indexOf(k)>start);
}

// Offer details are separate from the owner's answers until they choose to
// attach them. Keep consultancy notes, source evidence and buyer contact out.
export function serviceContext(module:string,scope:ApprovedServices,index:number,es:boolean):string[]{
  const o=scope.offers[index];
  if(!o)return [];
  const t=(en:string,sp:string)=>es?sp:en;
  const components=scope.components.filter(c=>o.assets.includes(c.name));
  const service=o.name+' · '+o.benefit;
  const parts=o.assets.join(' · ');
  const changes=[o.limit,o.extras,scope.changes.authority].join(' · ');
  const team=components.map(c=>[c.name,c.delegate,c.role].join(' — ')).join('\n');
  const units=components.map(c=>[c.name,c.unit].join(' — ')).join('\n');
  const values:Record<string,string[]>={
    journey:[service+' · '+scope.entry,o.prep,parts+' · '+o.limit,scope.changes.script,o.benefit+' · '+o.extras],
    systems:[service,o.prep,team,scope.changes.check,changes],
    pricing:[o.name+' · '+parts,units,'',changes,o.extras],
    connecting:[o.idealFor,service+' · '+scope.entry,o.limit,scope.changes.script,o.benefit],
    scorecard:[service,'',units,o.limit,''],
    horizon:[service,'',team,changes,''],
  };
  return (values[module]||[]).map(v=>v?t('Approved Menu','Menú aprobado')+' · '+v:'');
}
export function handoffParams(params:ClientParams,contact:{fullName:string;businessName:string;email:string},practice:boolean):ClientParams{
  return {name:contact.fullName.trim(),business:contact.businessName.trim(),email:contact.email.trim(),
    caseId:params.caseId,practice,approvedServices:params.approvedServices,path:params.path,offerIndex:params.offerIndex};
}
