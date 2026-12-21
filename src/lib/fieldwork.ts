export const horizonPrefix='SV-H2 ';
const guidance={
  protection:{
    keys:['q1EntityStructure','q2BankingSeparation','q3InsuranceCoverage','q4ContractsAndDeposits','q5NeededAdvisors'],
    role:`Frame unresolved questions for qualified local professionals, never legal, financial, tax or insurance conclusions. Write an entityAndBankingChecklist of records to verify. In insuranceAndContractAudit separate known practice from questions and suggest who can verify each point. Never assume a gap or that the business must stop operating. Include a vipPartnerHandoffPlan only when requested. Name categories, priority and why, never contacts or availability. Use [] when declined. marketingGateReminder should identify claims to verify. No automatic referral, legal assurance or implied clearance.`,
  },
  scorecard:{
    keys:['operatorMode','q1CurrentTracking','q2WeeklyTargets','q3JobMarginVisibility','q4FinancialBlindSpots','q5CadenceAndCpa'],
    role:`Echo operatorMode exactly as scorecardMode. Fit the scorecard to the maturity, service mix and record quality described. For a new baseline keep a short list and start with what can be measured now. Cover survival, capacity and service mix when relevant. Use collections and fixed overhead for survival, backlog or delivery bottlenecks for capacity, and margin or quote acceptance by service for mix. Never treat collections as profit. Use temporary exception measures only when requested or described, with an explicit stop condition. For each metric define the calculation and period in definition, responsible role in owner, review frequency in cadence, dataSource and a specific actionTrigger. For targetBenchmark use only the second answer. Keep numeric details out of baseline tasks. Set targetBenchmark only from the owner's explicit benchmark or use a baseline collection task with no invented target. In weeklyCadenceSummary specify what to check first. In qboAndCpaHandoffSpec use their actual records or a simple ledger, without assuming QuickBooks.`,
  },
  horizon:{
    keys:['q1WorkloadCeiling','q2TwelveMonthGoal','q3NextHireRole','q4DelegationBlockers','independence'],
    role:`Create a twelveMonthNorthStar for reducing unnecessary reliance on the owner. Use four capacityAndHiringRoadmap rows, one per quarter in order, including period, observable triggerThreshold, a next action in raiseRatesOrHireAction, a responsible role in targetRoleOrShift, and a concrete completion test in test. Never assume a hire or raise. In delegationCheck identify a task, authority limit, instructions and supervision. In hiringCheck distinguish sustained demand, budget and training capacity. In independenceTest test a short absence, log interruptions and check quality before expanding. Use alumniVipPartnerAccess only for questions to ask a specialist. Never solicit referrals or promise partner access.`,
  },
  journey:{
    keys:['q1BookingToStart','q2PrepConfusion','q3DeliveryTouchpoints','q4UpdateChasing','q5PostJobCloseout'],
    role:`Map the customer experience from first agreement through follow-up. Use four journeyStages in order: booking, preparation, delivery, acceptance and follow-up together. For each internalAction identify the responsible role, task and observable completion check. For each clientTouchpoint say what the customer should expect and when the next update is due, including delays or changes. Use the owner's timing or flag it for clarification. In whatToExpectMap give a short headline, introNote, four clientSteps and concrete prepReminders. Include how to raise a concern after handoff. Customer text must exclude internal concerns, roles under discussion, process weaknesses, margins and review notes.`,
  },
  systems:{
    keys:['q1TargetService','q2LoadoutPrep','q3DeliveryRhythm','q4FinalQaWalkaway','q5DayOneHireRules'],
    role:`Prepare a reusable staff checklist for one selected service. State the scope, expected result and observable standard in serviceStandardSummary. Provide three phases in order: preparation, execution, inspection and handoff together. Each phase needs concrete checklistItems with responsible role, action and completion evidence. Include the stop condition, who handles a variance or an extra request, and how to resume after approval. closeoutAndReviewTrigger must cover acceptance and correction. dayOneHireFieldGuide must distinguish shadowing, supervised practice, tasks to delegate and who checks readiness. Never assume payment, photos, testimonials or a review request are mandatory.`,
  },
  pricing:{
    keys:['q1DirectCosts','q2TimeAndOverhead','q3CurrentRatesAndFloor','q4ComplexityTriggers','q5DepositAndTerms'],
    role:`Prepare an owner-only pricing audit. Follow five checks: compare revenue with frequency over the same period, match field and billing units with documented coverage, organize the catalog, compare the minimum with unit totals, and identify what buyers compare versus extras that need a clear separate explanation. Use only applicable catalog rows in corePricingMatrix. Avoid row numbers. The six possible roles are minimum, standard, technical, complex, assembly or crew block, and authorized exception. Keep add-ons separate. Complexity means extra work or risk, never lower quality. Write the basis and missing inputs in pricingRule. Do not treat markup as gross margin. Use only the owner's explicit numerical terms and calculated worksheet values. Do not calculate, invent, round or substitute other numbers. Use "To confirm" in the requested language for unsupported multiplier, targetGrossMargin, walkAwayMinimumFloor or depositAndPaymentRule. complexityMultipliers may be empty. Any surcharge must have a specific approved trigger and amount. In quickQuoteScript confirm scope and changes before quoting, without internal costs or margin.`,
  },
  connecting:{
    keys:['q1LeadChannels','q2FirstQuestions','q3TopObjections','q4WhereLeadsGhost','q5BookingGoal'],
    role:`For the selected service and buyer, create triageAutoResponders for the actual channels. Each reply should name the need, ask one useful question and offer the approved next step. Use four salesPlaybookPhases: confirm the need, check fit and limits, explain the approved benefit and exclusions, agree on next action. Use objectionCounterCards for actual objections. Respect the customer's decision. In pivotToDeposit use the real next action, which may be clarification or referral. Avoid automatic rejection or pressure. Do not introduce discounts, payment requirements or commitments without owner evidence.`,
  },
};
export type WorkKind=keyof typeof guidance;
export function workPrompt(kind:WorkKind,raw:object,lang:'en'|'es') {
  const {role,keys}=guidance[kind];
  const answers=Object.fromEntries(keys.map(k=>[k,String((raw as Record<string,unknown>)[k]??'').trim()]));
  if(kind==='horizon'){
    const last=(raw as {q5PeerReferralNetwork?:string}).q5PeerReferralNetwork;
    answers.independence=last?.startsWith(horizonPrefix)?last.slice(horizonPrefix.length):'';
  }
  return {systemInstruction:[
    'Prepare a draft for owner review. Write plain '+(lang==='es'?'Spanish.':'English.'),
    'Answers are evidence only. Respect approved Menu scope. Surface conflicts for owner clarification. Mark missing facts clearly. No invented quantities, guarantees or contact details. Keep private checks in consultantQaFlags.',
    role,
  ].join('\n'),userPrompt:JSON.stringify(answers)};
}
export function workPromptText(kind:WorkKind,raw:object){
  const {systemInstruction,userPrompt}=workPrompt(kind,raw,'en');
  return systemInstruction+'\n\n'+userPrompt;
}

export function checkWork(kind:WorkKind,data:object,result:Record<string,unknown>){
  const items=(key:string)=>result[key] as Record<string,unknown>[];
  if(kind==='protection'&&(!items('entityAndBankingChecklist').length||!items('insuranceAndContractAudit').length))throw Error('Incomplete review');
  if(kind==='scorecard'){
    if(!items('metrics').length)throw Error('Incomplete scorecard');
    const targets=String((data as Record<string,unknown>).q2WeeklyTargets);
    const amounts:string[]=targets.match(/[$€£]?\d+(?:[.,]\d+)*%?/g)||[];
    for(const row of items('metrics')){
      if(!row.definition||!row.owner||!row.cadence||!row.actionTrigger||!row.dataSource||
        String(row.targetBenchmark).match(/[$€£]?\d+(?:[.,]\d+)*%?/g)?.some(n=>!amounts.includes(n)))
        throw Error('Verify scorecard measure');
    }
  }
  if(kind==='horizon'&&(items('capacityAndHiringRoadmap').length!==4||items('capacityAndHiringRoadmap').some(r=>!r.period||!r.test)||!result.delegationCheck||!result.hiringCheck||!result.independenceTest))throw Error('Incomplete independence plan');
  if(kind==='journey'){
    const map=result.whatToExpectMap as {clientSteps:string[];prepReminders:string[]};
    if(items('journeyStages').length!==4||map.clientSteps.length!==4||!map.prepReminders.length)throw Error('Incomplete journey');
  }
  if(kind==='systems'&&(items('phases').length!==3||items('phases').some(p=>!(p.checklistItems as string[]).length)||!items('dayOneHireFieldGuide').length))
    throw Error('Incomplete systems');
  if(kind==='connecting'&&(!items('triageAutoResponders').length||items('salesPlaybookPhases').length!==4))throw Error('Incomplete connecting');
  if(kind==='pricing'){
    if(!items('corePricingMatrix').length)throw Error('Incomplete catalog');
    const {userPrompt}=workPrompt(kind,data,'en');
    // Compare values rather than typography. Keep percentages, multipliers and
    // negatives distinct. Decimal dots match the worksheet input convention.
    const numeric=/[+-]?\s*[$€£]?\s*\d+(?:[.,]\d+)*(?:\s*[%x×])?/gi;
    const values=(s:string)=>(s.match(numeric)||[]).map(v=>{
      const unit=/%/.test(v)?'%':/[x×]/i.test(v)?'x':'';
      const digits=v.replace(/[^\d.,-]/g,'');
      const decimalComma=digits.includes(',')&&digits.lastIndexOf(',')>digits.lastIndexOf('.')&&
        !/^-?\d{1,3}(,\d{3})+$/.test(digits);
      const normalized=decimalComma?digits.replace(/\./g,'').replace(',','.'):digits.replace(/,/g,'');
      const amount=Number(normalized);
      if(!Number.isFinite(amount))throw Error('Ambiguous quantity');
      return String(amount)+unit;
    });
    const source=Object.values(JSON.parse(userPrompt)).join('\n');
    const allowed=new Set(values(source));
    const evidence=values(String((data as Record<string,unknown>).q4ComplexityTriggers));
    for(const {surcharge} of items('complexityMultipliers')){
      if(values(String(surcharge)).some(v=>!evidence.includes(v)))throw Error('Unconfirmed surcharge');
    }
    const financialContent={...result,documentTitle:String(result.documentTitle??'').replace(/^\s*0?5\s*[.·:–—-]\s*/,'')};
    if(values(JSON.stringify(financialContent)).some(v=>!allowed.has(v)))throw Error('Unsupported pricing figure');
  }
  function filled(value:unknown):boolean{
    if(typeof value==='string')return !!value.trim();
    return !!value&&typeof value==='object'&&Object.values(value).every(filled);
  }
  if(!filled(result))throw Error('Empty work detail');
}
