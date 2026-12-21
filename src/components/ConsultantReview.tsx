import {useEffect,useRef,useState} from 'react';
import {doc,serverTimestamp,updateDoc} from 'firebase/firestore';
import {db,type DeliverableRecord} from '../lib/firebase';
import type {GeneratedDeliverableResult} from '../lib/deliverables';
import {correct,corrections,reviewState,timeSummary} from '../lib/review';
import {saveMenuReview} from '../lib/menuReview';
import {DeliverableViewer} from './DeliverableViewer';
import './positioning.css';

type Props={
  result:GeneratedDeliverableResult;
  record?:DeliverableRecord;
  generated?:boolean;
  meta:{fullName:string;businessName:string;email?:string};
};
export function ConsultantReview({result,record,generated,meta}:Props){
  const [saved,setSaved]=useState(!generated&&record?.status==='released');
  const [review,setReview]=useState(()=>reviewState(record?.deliverable.consultantReview,saved));
  const [original]=useState(result);
  const [changes,setChanges]=useState<Record<string,string>>({});
  const [choice,choose]=useState(0);
  const [message,setMessage]=useState('');
  const [saving,setSaving]=useState(false);
  const [started,start]=useState<number|null>(null);
  const [now,tick]=useState(0);
  const lock=useRef(false);
  const menu=result.kind==='menu'&&'menuBook' in result.deliverable;
  const fields=menu?[]:corrections(original.deliverable);
  const field=fields[choice];
  const current=Object.entries(changes).reduce((draft,[i,value])=>correct(draft,fields[Number(i)].path,value),original);
  const valid=Object.values(changes).every(v=>!!v.trim());
  const activeSeconds=review.activeSeconds+(started===null?0:Math.max(0,now-started)/1000);
  const ready=review.verified&&review.handoff.trim().length>0;
  function pause(){
    if(started===null)return;
    const elapsed=Math.max(0,performance.now()-started)/1000;
    setReview(r=>({...r,activeSeconds:r.activeSeconds+elapsed}));
    start(null);
  }
  useEffect(()=>{
    if(started===null)return;
    const id=window.setInterval(()=>tick(performance.now()),1000);
    const hide=()=>{if(document.hidden)pause();};
    document.addEventListener('visibilitychange',hide);
    return ()=>{window.clearInterval(id);document.removeEventListener('visibilitychange',hide);};
  },[started]);
  function revise(value:string){
    setChanges(old=>({...old,[choice]:value}));
    setReview(old=>({...old,verified:false,ownerApproved:false}));
    setSaved(false);setMessage('');
  }
  async function persist(release:boolean,book?:import('../lib/menu').MenuBook){
    if(lock.current)return;
    if(!record||!valid||release&&(!ready||(!menu&&!review.ownerApproved)))throw Error('Finish review before release');
    lock.current=true;
    setSaving(true);setMessage('');
    const log={...review,ownerApproved:release,
      activeSeconds:review.activeSeconds+(started===null?0:Math.max(0,performance.now()-started)/1000)};
    start(null);setReview(old=>({...old,activeSeconds:log.activeSeconds}));
    try{
      if(book&&current.kind==='menu')await saveMenuReview(record.id,current,book,release,log);
      else await updateDoc(doc(db,'deliverables',record.id),{
        deliverable:{...current.deliverable,consultantReview:log},lang:current.lang,
        status:release?'released':'draft',updatedAt:serverTimestamp(),
      });
      setReview(log);setSaved(release);
      setMessage(release?'Reviewed copy saved. Use the handoff tools below. Nothing was sent.':'Draft saved. No release or email.');
    } catch(error){
      setMessage('Save failed. Keep this page open and retry.');
      if(menu)throw error;
    } finally {lock.current=false;setSaving(false);}
  }
  return <div className="space-y-4">
    <section className="sv-form min-w-0 bg-linen p-5 space-y-3 no-print" aria-label="Private consultant review">
      <h3 className="font-display font-bold">Private consultant review</h3>
      <p className="text-sm">Compare the written answers below with this draft. Ask only about gaps that could change the recommendation. Save before closing. Release marks the reviewed copy ready for handoff. It does not record a business result.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={saving} className="sv-border" onClick={()=>{
          if(started!==null)pause();else{const time=performance.now();tick(time);start(time);}
        }}>{started===null?'Start active work':'Pause for waiting'}</button>
        <span className="font-mono text-xs">{timeSummary(result.kind,activeSeconds)}</span>
      </div>
      <p className="text-xs">Pauses when the tab is hidden or you save. Time, clarification and handoff notes are private.</p>
      <fieldset className="space-y-4" disabled={saving}>
        <label>What needs clarification? Optional
          <textarea maxLength={1500} rows={2} value={review.clarification} onChange={e=>{setReview({...review,clarification:e.target.value,verified:false,ownerApproved:false});setMessage('');}}/>
        </label>
        {menu?<p className="text-sm">Use the Menu whiteboard below to correct the scope. Check the buyer copy separately.</p>:
          field&&<details><summary>Correct the draft</summary>
            <label>Section or field
              <select className="max-w-full" value={choice} onChange={e=>choose(Number(e.target.value))}>{fields.map((f,i)=>
                <option key={i} value={i}>{i+1}. {f.label}{changes[i]!==undefined?' *':''}</option>)}</select>
            </label>
            <label className="mt-3">Client-facing correction
              <textarea rows={4} value={changes[choice]??field.value} aria-invalid={!(changes[choice]??field.value).trim()} onChange={e=>revise(e.target.value)}/>
            </label>
            <button type="button" className="underline text-sm" onClick={()=>revise(field.value)}>Restore original wording</button>
            {!valid&&<p role="alert">Complete all edited fields before saving.</p>}
          </details>}
        <label>Handoff plan · who will use the tool, their first action and how to check it
          <textarea maxLength={1000} rows={2} value={review.handoff} onChange={e=>{setReview({...review,handoff:e.target.value});setMessage('');}}/>
        </label>
        <label><input type="checkbox" checked={review.verified} onChange={e=>{setReview({...review,verified:e.target.checked,ownerApproved:false});setMessage('');}}/> I checked the evidence, numbers, limits and any open questions.</label>
        {!menu&&<label><input type="checkbox" disabled={!ready} checked={review.ownerApproved} onChange={e=>setReview({...review,ownerApproved:e.target.checked})}/> The owner approved this version for handoff.</label>}
        {!menu&&<div className="flex gap-3 flex-wrap">
          <button type="button" className="sv-border" disabled={!record||!valid} onClick={()=>void persist(false)}>{saved?'Return to draft':'Save draft'}</button>
          <button type="button" className="sv-border disabled:opacity-50" disabled={!record||!valid||!ready||!review.ownerApproved} onClick={()=>void persist(true)}>Release reviewed copy</button>
        </div>}
      </fieldset>
      {!record&&<p role="status">Waiting for a saved draft before review can be recorded.</p>}
      <p role="status">{message}</p>
      <p className="text-xs">After handoff, record adoption and measured outcomes separately in private notes. Include the source, dates and baseline. Leave unverified outcomes open.</p>
    </section>
    <DeliverableViewer result={current} meta={meta} operator reviewed={saved} menuReleased={saved} menuEditorKey="menu" onMenuEdit={()=>{
        setReview(old=>({...old,verified:false,ownerApproved:false}));setSaved(false);setMessage('');
      }}
      menuReady={ready&&!saving} onSaveMenu={menu&&record?(book,approved)=>persist(approved,book):undefined}/>
  </div>;
}
