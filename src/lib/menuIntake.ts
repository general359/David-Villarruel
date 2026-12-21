import type { ClientParams } from './intake';
import type { MenuInputPayload } from './deliverables';

export type MenuBuyer = {
  buyer:string; need:string; outcome:string; evidence:string; source:string;
  method:string; upkeep:string;
};
export const buyerFields = ['buyer','need','outcome','evidence','source','method','upkeep'] as const;
export const models = ['choose','tiers','modular','single','custom'] as const;
export const modelNames = (es:boolean)=>es
  ? ['Recomiéndame una estructura','Niveles de servicio','Servicio base y extras','Una oferta','Por proyecto']
  : ['Recommend a structure','Service tiers','Base service and extras','One offer','Custom projects'];
export type MenuDiscovery = {
  buyers: MenuBuyer[]; services:string; entry:string; limits:string; exceptions:string;
  resources:string; missing:string; commercial:string; recurring:string; model:string; previous:string;
};
export const menuKeys = ['q1KeepServices','q2KillList','q3TierIdeas','q4ScopeCreepFences','q5DecoyAndRecurring'] as const;
type Answers = Record<string,string>;
export const blankBuyer = ():MenuBuyer=>({buyer:'',need:'',outcome:'',source:'',evidence:'',method:'',upkeep:''});
export function newMenuAnswers(params:ClientParams):Answers {
  const needs = params.menuNeeds?.slice(0,3) || [];
  const answers:Answers = { count:String(needs.length||1),model:'choose',
    q1KeepServices:params.menuDecisions?.q1KeepServices||'',
    q2KillList:params.menuDecisions?.q2KillList||'',
    q4ScopeCreepFences:params.menuDecisions?.q4ScopeCreepFences||'',
  };
  needs.forEach((n,i)=>buyerFields.forEach(k=>{answers[i+k]=({...blankBuyer(),...n})[k]}));
  return answers;
}

export function discoveryFromAnswers(a:Answers):MenuDiscovery {
  const val=(k:string)=>(a[k]||'').trim();
  return {
    buyers:Array.from({length:['2','3'].includes(a.count)?Number(a.count):1},(_,i)=>{
      const b=blankBuyer();
      for(const k of buyerFields) b[k]=val(i+k);
      return b;
    }),
    services:val('q1KeepServices'), exceptions:val('q2KillList'), limits:val('q4ScopeCreepFences'),
    entry:val('entry'),resources:val('resources'),missing:val('missing'),
    commercial:val('commercial'),recurring:val('recurring'),model:val('model')||'choose',
    previous:[val('q3TierIdeas'),val('q5DecoyAndRecurring')].filter(Boolean).join('\n'),
  };
}

// v2 uses the five bounded text slots that existing Firestore rules allow.
// The first three hold buyer-specific answers. The final two hold common scope
// and resources. Legacy submissions remain identifiable as plain text.
const prefix = 'SV-M2 ';
const packet = (value:unknown)=>prefix+JSON.stringify(value);
export function menuPackets(d:MenuDiscovery) {
  const {buyers,services,entry,limits,...rest}=d;
  return {
    q1KeepServices:packet(buyers[0]),q2KillList:packet(buyers[1]??null),q3TierIdeas:packet(buyers[2]??null),
    q4ScopeCreepFences:packet({services,entry,limits}),q5DecoyAndRecurring:packet(rest),
  };
}
export function menuIssues(d:MenuDiscovery,es:boolean) {
  const issues:Answers={};
  function check(key:string,value:string,min=5){
    if(value.trim().length<min)issues[key]=es?`Escribe al menos ${min} caracteres.`:`Enter at least ${min} characters.`;
  }
  d.buyers.forEach((b,i)=>{
    for(const k of ['buyer','need','outcome','method'] as const) check(i+k,b[k],k==='buyer'?2:5);
  });
  check('q1KeepServices',d.services); check('entry',d.entry); check('q4ScopeCreepFences',d.limits);
  const packed=menuPackets(d);
  menuKeys.forEach((k,i)=>{
    if(packed[k].length>2000){
      const key=i<3?i+'method':i===3?'q4ScopeCreepFences':'q2KillList';
      const over=packed[k].length-2000;
      issues[key]=es?`Acorta esta sección en ${over} caracteres en total. No recortaremos tus respuestas.`:
        `Shorten this section by ${over} characters in total. We won’t cut your answers.`;
    }
  });
  return issues;
}

function strings<K extends string>(value:unknown,fields:readonly K[]) {
  if(!value || typeof value!=='object' || Array.isArray(value))throw Error('Invalid menu packet');
  const record=value as Record<string,unknown>;
  const clean={} as Record<K,string>;
  for(const k of fields) {
    const v=record[k];
    if(typeof v!=='string')throw Error('Missing menu field');
    clean[k]=v.trim();
  }
  return clean;
}

export function readMenu(data:MenuInputPayload,es=false):MenuDiscovery {
  const packets=menuKeys.map(k=>data[k]);
  if(!packets.every(p=>p.startsWith(prefix))) {
    if(packets.some(p=>p.startsWith(prefix)))throw Error('Incomplete menu intake');
    const unknown=es?'Por confirmar':'To confirm';
    return {buyers:[{...blankBuyer(),buyer:unknown,need:unknown,outcome:unknown,method:data.q1KeepServices}],
      services:data.q1KeepServices,exceptions:data.q2KillList,limits:data.q4ScopeCreepFences,
      entry:unknown,resources:'',missing:'',commercial:'',recurring:'',model:'choose',
      previous:[data.q3TierIdeas,data.q5DecoyAndRecurring].join('\n')};
  }
  const parts=packets.map(p=>JSON.parse(p.slice(prefix.length)));
  if(!parts[0] || (parts[1]===null && parts[2]!==null))throw Error('Invalid buyer order');
  const d:MenuDiscovery={
    buyers:parts.slice(0,3).filter(v=>v!==null).map(v=>strings(v,buyerFields)),
    ...strings(parts[3],['services','entry','limits']),
    ...strings(parts[4],['exceptions','resources','missing','commercial','recurring','model','previous']),
  };
  if(!models.some(m=>m===d.model)||Object.keys(menuIssues(d,es)).length)throw Error('Incomplete Menu answers');
  return d;
}

export function menuReviewRows(data:MenuInputPayload) {
  try {
    const d=readMenu(data);
    return [
      ...d.buyers.map((b,i)=>({label:'Buyer '+(i+1),value:[b.buyer,b.need,b.outcome,b.evidence && b.source+' · '+b.evidence,b.method,b.upkeep].filter(Boolean).join('\n')})),
      {label:'Current services',value:d.services},{label:'How to start',value:d.entry},
      {label:'Access, limits and changes',value:d.limits},{label:'Review before offering',value:d.exceptions},
      {label:'Available resources',value:d.resources},{label:'Still to create',value:d.missing},
      {label:'Commercial opportunity',value:d.commercial},{label:'Recurring need',value:d.recurring},
      {label:'Packaging preference',value:modelNames(false)[models.findIndex(m=>m===d.model)]},
      {label:'Earlier ideas to verify',value:d.previous},
    ].filter(row=>row.value);
  } catch {
    return menuKeys.map(k=>({label:'Check intake · '+k,value:data[k]}));
  }
}
