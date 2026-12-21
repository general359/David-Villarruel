import {doc,serverTimestamp,updateDoc} from 'firebase/firestore';
import {db} from './firebase';
import {checkMenuPlan,type MenuBook} from './menu';
import type {GeneratedDeliverableResult} from './deliverables';

// Keep the approved content and release state in one document write.
export async function saveMenuReview(id:string,result:Extract<GeneratedDeliverableResult,{kind:'menu'}>,menuBook:MenuBook,approved:boolean,review?:import('./review').ReviewLog) {
  checkMenuPlan(menuBook.plan,menuBook.input);
  const deliverable={documentTitle:result.deliverable.documentTitle,menuBook,approved,...(review?{consultantReview:review}:{})};
  await updateDoc(doc(db,'deliverables',id),{
    deliverable,lang:result.lang,status:approved?'released':'draft',updatedAt:serverTimestamp(),
  });
  return {...result,deliverable};
}
