import type {GeneratedDeliverableResult} from './deliverables';
export type ReportKind=GeneratedDeliverableResult['kind'];
export type ReviewLog={
  activeSeconds:number; verified:boolean; ownerApproved:boolean;
  handoff:string; clarification:string;
};
export const timeBudgets:Partial<Record<ReportKind,readonly [number,number]>>={
  launchpad:[45,60],positioning:[45,45],menu:[60,60],
};
export function timeSummary(kind:ReportKind,seconds:number){
  const budget=timeBudgets[kind];
  const elapsed=Math.round(seconds/6)/10;
  if(!budget)return elapsed+' min · No target set';
  const [min,max]=budget;
  const target=(min===max?String(max):min+'–'+max)+' min';
  const over=seconds>max*60;
  const delta=Math.ceil(Math.abs(seconds-max*60)/60);
  return elapsed+' min · Target '+target+' · '+delta+(over?' min over':' min left');
}
export function reviewState(data:unknown,released:boolean):ReviewLog{
  const raw=data as Partial<ReviewLog>|undefined;
  return {activeSeconds:typeof raw?.activeSeconds==='number'&&Number.isFinite(raw.activeSeconds)&&raw.activeSeconds>=0?raw.activeSeconds:0,
    verified:released&&raw?.verified===true,ownerApproved:released&&raw?.ownerApproved===true,
    handoff:typeof raw?.handoff==='string'?raw.handoff:'',clarification:typeof raw?.clarification==='string'?raw.clarification:''};
}
export type Correction={path:string[];label:string;value:string};
// Evidence and the commercial terms on Launchpad are immutable. Preserve their
// IDs, exact source excerpts and any pre-existing operator-only information.
const fixed=new Set(['consultantQaFlags','consultantReview','sources','sourceId','needQuote','quote','needSource','excerpt','questionId',
  'price','bundleName','includedBricks','rationale','parallelProtectionNote','scorecardMode','vision','current','experience','scopeAnswer','screeningAnswer','menuBook','__proto__','constructor','prototype']);
export function corrections(data:unknown,path:string[]=[]):Correction[]{
  if(typeof data==='string'){
    if(!data.trim()||path.at(-1)==='question'&&/^(Q|P)\d+$/.test(data))return [];
    const label=path.map(part=>/^\d+$/.test(part)?String(Number(part)+1):part.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/^./,v=>v.toUpperCase())).join(' · ');
    return [{path,label,value:data}];
  }
  if(!data||typeof data!=='object')return [];
  return Object.entries(data).flatMap(([key,value])=>fixed.has(key)?[]:corrections(value,[...path,key]));
}
export function correct(result:GeneratedDeliverableResult,path:string[],value:string):GeneratedDeliverableResult {
  if(path.some(key=>fixed.has(key)))throw Error('Protected source or commercial term');
  const next=structuredClone(result);
  let field=next.deliverable as unknown as Record<string,unknown>;
  for(const key of path.slice(0,-1))field=field[key] as Record<string,unknown>;
  field[path[path.length-1]]=value;
  return next;
}
