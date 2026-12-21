import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { caseFromId, clientLink, draftIdentity, intakeIdWithCase, linkedCase, readDraft } from '../src/lib/intake';
import { parseLaunchpad } from '../src/lib/launchpadEvidence';
import { deliveryTask } from '../src/lib/deliveryTask';
import { publicFields, completeInput } from '../src/lib/deliveryPolicy';
import { buildStandaloneDeliverableHtml, buildClientDeliveryEmail, type GeneratedDeliverableResult } from '../src/lib/deliverables';

test('identity separates punctuation, long addresses, cases and practice', () => {
  const long = 'x'.repeat(49);
  const emails = ['a.b@invalid','a+b@invalid',long + '1@invalid',long + '2@invalid'];
  assert.equal(new Set(emails.map(email => draftIdentity({ email }))).size, 4);
  assert.notEqual(draftIdentity({caseId:'diag_a'}), draftIdentity({caseId:'diag_b'}));
  assert.notEqual(draftIdentity({practice:true}), draftIdentity({}));
});

test('legacy drafts require a matching owner and cannot override a clear', () => {
  const store = new Map<string, string>();
  const storage = {getItem: (key:string) => store.get(key) ?? null} as Storage;
  const prefix = 'sorted_positioning_draft_v1_';
  const base = { email:'a.b@invalid', fullName:'', businessName:'', q1:'' };
  const read = (email: string) => readDraft(storage, 'current', prefix, { email },base);
  store.set('sorted_step1_draft_v1_a_b_invalid', JSON.stringify({...base,q1:'QA'}));
  assert.equal(read(base.email)?.q1,'QA');
  assert.equal(read('a+b@invalid'),undefined);
  assert.equal(read(''),undefined);
  store.set('current','null');
  assert.equal(read(base.email),undefined);
  store.set('current','{"q1":false}');
  assert.equal(read(base.email),undefined);
});

test('case survives links and unique submissions, no PII or guessed association', () => {
  const id = intakeIdWithCase('scr08_1','diag_123');
  const contact = {id,email:'a@invalid',businessName:'QA'};
  assert.equal(caseFromId(id),'diag_123');
  assert.equal(clientLink('', 'horizon',id,'es'),'/#horizon?lang=es&case=diag_123');
  const lead = {...contact,id:'diag_123'};
  assert.equal(linkedCase(contact,[{...lead,id:'diag_456'},lead]),lead);
  assert.equal(linkedCase({...contact,id:'old'},[lead]),undefined);
  assert.equal(linkedCase({...contact,email:'b@invalid'},[lead]),undefined);
  assert.equal(linkedCase(contact,[]),undefined);
});

test('a failed generation and a failed save have distinct, single-flight retries', async () => {
  const phases: string[] = [];
  let generations = 0, attempts = 0;
  const task = deliveryTask(async () => {
    if (++generations === 1) throw Error();
    return 42;
  }, async value => {
    assert.equal(value,42);
    if (++attempts === 1) throw Error();
  }, phase => phases.push(phase));
  await Promise.all([task.run(), task.run()]);
  await task.run();
  await Promise.all([task.run(), task.run()]);
  await task.run();
  assert.deepEqual(phases,['generating','generateError','generating','saving','saveError','saving','saved']);
  assert.equal(generations,2);
  assert.equal(attempts,2);
});

test('nested response allowlist removes unknown fields and operator notes', () => {
  const schema = {type:'object', properties:{rows:{type:'array',items:{type:'object',properties:{text:{type:'string'}}}},consultantQaFlags:{type:'array'}}};
  assert.deepEqual(publicFields({rows:[{text:'OK',private:1}],consultantQaFlags:['private'],extra:1},schema),
    {rows:[{text:'OK'}]});
  assert.throws(() => publicFields({rows:[{}]},schema));
});

test('all seven shared five-question configurations require every answer before generation', () => {
  for (const module of ['Journey','Systems','Pricing','Connecting','Protection','Scorecard','Horizon']) {
    const source = readFileSync('src/components/'+module+'IntakePage.tsx','utf8');
    const keys = [...source.matchAll(/field: '(q\d\w+)'/g)].map(m => m[1]);
    const data = {fullName:'QA',businessName:'QA',operatorMode:'Solo Operator',...Object.fromEntries(keys.map(k=>[k,'12345']))};
    const kind = module.toLowerCase() as Parameters<typeof completeInput>[0];
    assert.equal(keys.length,5);
    assert.equal(completeInput(kind,data),true);
    for(const k of keys) assert.equal(completeInput(kind,{...data,[k]:''}),false);
  }
});

test('client download and email exclude internal checks even on a legacy payload', () => {
  const result: GeneratedDeliverableResult = { kind:'scorecard',lang:'en',generatedAt:'2026-12-19',deliverable:{
    documentTitle:'QA',scorecardMode:'Solo Operator',metrics:[],weeklyCadenceSummary:'QA',
    qboAndCpaHandoffSpec:'QA',consultantQaFlags:['PRIVATE_MARKER'],
  }};
  const meta = {fullName:'QA',businessName:'QA'};
  const html = buildStandaloneDeliverableHtml(result,meta,true).html;
  assert.match(html,/Draft for review/);
  assert.doesNotMatch(html + JSON.stringify(buildClientDeliveryEmail(result,meta)),/PRIVATE_MARKER/);
});

const answerKeys = ['q1WhoPays','q2WhyPickYou','q3FindAndBook','q4Communication',
  'q5HowPaid','q6ToolsAndWork','q7HelpAndMoney','q8Goal'];
const answers = Object.fromEntries(answerKeys.map((key, i) => [key, `prefix <source-${i+1}>\n  marker suffix`]));
const citation = (n: number) => ({
  question: `Q${n}`, excerpt: `<source-${n}> marker`, confirm: `Check-${n}?`, internal: 'PRIVATE_MARKER',
});

// Isolated schema inputs only. No app persistence or calls to a provider.
function rawPlan() {
  return {
    documentTitle: 'QA', executiveSnapshot: 'snapshot', snapshotEvidence: citation(8),
    discoveredBuyerSegments: [{segment:'group', buyingTrigger:'trigger', marginPotential:'unknown', evidence:citation(1)}],
    redZoneBottlenecks: [{blockName:'block', brickName:'brick', leakDiagnosis:'priority', whyInternalFirst:'possible effect', evidence:citation(5)}],
    prescribedBundle: {bundleName:'option', price:'$250', rationale:'reason', includedBricks:['brick'],
      parallelProtectionNeeded:false, parallelProtectionNote:'', evidence:citation(6)},
    immediateActions:['verify'], triageCallQuestions:['check?'], consultantQaFlags:['PRIVATE_MARKER'],
  };
}

test('Launchpad verifies each excerpt against its own answer and requires a follow-up', () => {
  for (let n = 1; n <= 8; n++) {
    const plan = rawPlan();
    plan.snapshotEvidence = citation(n);
    assert.equal(parseLaunchpad(plan, answers).snapshotEvidence?.excerpt, citation(n).excerpt);
  }
  for (const bad of [{question:'Q3'}, {question:'Q9'}, {excerpt:'invented quote'}, {excerpt:' '},
    {excerpt:'x'.repeat(141)}, {confirm:'    '}]) {
    for (const key of ['snapshot','group','priority','option']) {
      const plan = rawPlan();
      const source = { snapshot:plan.snapshotEvidence, group:plan.discoveredBuyerSegments[0].evidence,
        priority:plan.redZoneBottlenecks[0].evidence, option:plan.prescribedBundle.evidence }[key];
      Object.assign(source!, bad);
      assert.throws(() => parseLaunchpad(plan, answers));
    }
  }
  const raw = rawPlan();
  assert.throws(() => parseLaunchpad({...raw, snapshotEvidence:undefined}, answers));
  assert.throws(() => parseLaunchpad({...raw, redZoneBottlenecks:Array(3).fill(raw.redZoneBottlenecks[0])}, answers));
  const buyers = ['A','B','C'].map(segment=>({...raw.discoveredBuyerSegments[0],segment}));
  assert.equal(parseLaunchpad({...raw,discoveredBuyerSegments:buyers},answers).discoveredBuyerSegments.length,3);
  assert.throws(()=>parseLaunchpad({...raw,discoveredBuyerSegments:[...buyers,buyers[0]]},answers));
  raw.redZoneBottlenecks[0].whyInternalFirst = '';
  assert.throws(() => parseLaunchpad(raw, answers));
});

test('client exports preserve evidence, escape HTML and omit operator notes in both languages', () => {
  const deliverable = parseLaunchpad(rawPlan(), answers);
  assert.doesNotMatch(JSON.stringify(deliverable), /PRIVATE_MARKER/);
  const meta = {fullName:'QA',businessName:'QA'};
  for (const lang of ['en','es'] as const) {
    const result: GeneratedDeliverableResult = {kind:'launchpad',lang,generatedAt:'2026-12-19',deliverable};
    const {html} = buildStandaloneDeliverableHtml(result, meta, true);
    const {body} = buildClientDeliveryEmail(result, meta);
    for (const n of [1,5,6,8]) {
      assert.ok(html.includes(`&lt;source-${n}&gt; marker`));
      assert.ok(body.includes(citation(n).excerpt));
      for (const text of [html,body]) {
        assert.ok(text.includes((lang === 'es' ? 'Tu respuesta · P' : 'Your answer · Q') + n));
        assert.ok(text.includes(citation(n).confirm));
        assert.ok(text.includes(lang === 'es' ? 'Por confirmar en la llamada' : 'To check on the call'));
      }
    }
    assert.doesNotMatch(html, /<source-/);
    assert.doesNotMatch(html + body, /PRIVATE_MARKER|prefix|suffix/);
  }
});

test('weak answers can defer the sale, and legacy documents do not invent citations', () => {
  const deliverable = parseLaunchpad({...rawPlan(),redZoneBottlenecks:[],discoveredBuyerSegments:[]}, answers, 'es');
  assert.equal(deliverable.prescribedBundle.price,'');
  assert.equal(deliverable.prescribedBundle.bundleName,'');
  const meta = {fullName:'QA',businessName:'QA'};
  const result: GeneratedDeliverableResult = {kind:'launchpad',lang:'es',generatedAt:'2026-12-19',deliverable};
  for (const text of [buildStandaloneDeliverableHtml(result,meta).html,buildClientDeliveryEmail(result,meta).body]) {
    assert.match(text,/Falta información/);
    assert.match(text,/Por definir en la llamada/);
    assert.match(text,/Revisemos esta respuesta/);
  }
  delete deliverable.snapshotEvidence;
  delete deliverable.prescribedBundle.evidence;
  assert.doesNotMatch(buildStandaloneDeliverableHtml(result,meta).html + buildClientDeliveryEmail(result,meta).body,
    /Tu respuesta · P|undefined/);
});

import { buildPositioningPrompt, menuHandoff, parsePositioning } from '../src/lib/positioning';
import { practiceWorkbook } from '../src/lib/positioningPractice';
import { positioningHtml, positioningPages } from '../src/lib/positioningDocuments';

const posInput = {
  fullName:'QA ONLY',businessName:'QA COMPANY',email:'qa@example.invalid',
  oneLineSummary:'QA-current',q1CoreFocus:'QA-vision',q2CommodityTrap:'QA-scope',
  q3BuyerProfiles:['A','B','C'].map(id=>({whoWritesCheck:'QA-'+id,trigger:'Trigger-'+id,whyHighProfit:'Unknown-'+id})),
  q4PainsSelected:['QA-pain'],q5DreamState:'QA-goal',
  q6SignatureStandard:'QA-standard\nEvidence checked by owner · QA-evidence',
  q7AntiAvatarSelected:['QA-check'],
};

test('Positioning preserves intake order, rejects ungrounded responses and keeps contact fields out of the prompt',()=>{
  assert.ok(completeInput('positioning',posInput));
  assert.equal(completeInput('positioning',{...posInput,q4PainsOther:'x'.repeat(1001)}),false);
  const prompt=buildPositioningPrompt(posInput,'es');
  assert.doesNotMatch(prompt.userPrompt,/example.invalid|QA ONLY|QA COMPANY/);
  assert.match(prompt.systemInstruction,/Spanish/);
  const draft=practiceWorkbook(posInput,false);
  const parse=(raw:unknown)=>parsePositioning(raw,posInput,'en');
  const plan=parse({...draft,vision:'bad',consultantQaFlags:['PRIVATE'],private:'PRIVATE'});
  assert.equal(plan.workbook.vision,posInput.q1CoreFocus);
  assert.doesNotMatch(JSON.stringify(plan),/PRIVATE/);
  assert.deepEqual(plan.workbook.sources.map(b=>b.payer),['QA-A','QA-B','QA-C']);
  assert.throws(()=>parse({...draft,buyers:[...draft.buyers].reverse()}));
  assert.throws(()=>parse({...draft,buyers:draft.buyers.slice(0,2)}));
  assert.throws(()=>parse({...draft,buyers:draft.buyers.map(b=>({...b,needSource:'Q4'}))}));
  assert.throws(()=>parse({...draft,difference:{...draft.difference,quote:'QA-goal'}}));
  assert.throws(()=>parse({...draft,screening:draft.screening.slice(1)}));
  assert.throws(()=>parse({...draft,screening:Array(5).fill(draft.screening[0])}));
  assert.throws(()=>parse({...draft,authority:' '}));
  assert.throws(()=>parse({...draft,scripts:undefined}));
  assert.equal(menuHandoff(plan.workbook,false).q1KeepServices,posInput.oneLineSummary);
  assert.equal(menuHandoff(plan.workbook,false).q2KillList,'');
  assert.match(menuHandoff(plan.workbook,false).q4ScopeCreepFences,/QA-check/);
});

test('six customer sections, employee sheet and bilingual email preserve boundaries, proof and escaping',()=>{
  for(const lang of ['en','es'] as const) {
    const es=lang==='es';
    const draft=practiceWorkbook(posInput,es);
    draft.scope.excluded=['<script>QA</script>'];
    const deliverable=parsePositioning(draft,posInput,lang);
    deliverable.consultantQaFlags=['QA_PRIVATE'];
    const result={kind:'positioning' as const,lang,generatedAt:'2026-12-19',deliverable};
    const {html}=buildStandaloneDeliverableHtml(result,posInput,true);
    const {body}=buildClientDeliveryEmail(result,posInput);
    const w=deliverable.workbook;
    const pages=positioningPages(w,es);
    assert.equal(pages.length,6);
    assert.equal(pages[1].tables.length,3);
    assert.equal(pages[2].tables[1].rows.length,6);
    assert.equal(pages[4].tables[1].rows.length,5);
    assert.equal(pages[5].tables[0].rows.length,10);
    for (const [index,page] of pages.entries()) {
      assert.ok(html.includes(page.title) && body.includes(page.title));
      const section=positioningHtml(w,es,posInput.businessName,true,index);
      assert.equal(section.html.match(/<article>/g)?.length,1);
      assert.ok(section.html.includes(page.title));
    }
    assert.match(html,/&lt;script&gt;/);
    assert.doesNotMatch(html,/<script>/);
    assert.doesNotMatch(html+body,/QA_PRIVATE|two.strike|dos faltas/i);
    assert.match(body,/QA-evidence/);
    const phone=positioningHtml(w,es,posInput.businessName,false,'phone');
    assert.ok(phone.html.includes(w.authority));
    for(const row of w.screening) assert.ok(phone.html.includes(row.question));
    assert.doesNotMatch(phone.html,/QA-evidence|QA-vision|QA-goal|QA_PRIVATE|Unknown-|QA-scope|QA-check/);
    assert.equal(phone.filename,'positioning-call-sheet.html');
  }
});

test('legacy Positioning reports keep their existing scope and buyer rows',()=>{
  const result:GeneratedDeliverableResult={kind:'positioning',lang:'en',generatedAt:'2026-12-19',deliverable:{
    documentTitle:'QA',specialistIdentityStatement:'QA-id',signatureStandardStatement:'QA-standard',
    valuePromiseTable:[{buyerType:'QA-buyer',whatWeDo:'QA-work',whyTheyValueIt:'QA-reason'}],
    whatWeDoList:['QA-included'],whatWeDoNotDoList:['QA-excluded'],antiAvatarChecklist:[],
    twoStrikeRuleSummary:'QA-legacy',politeDeclineScript:'QA-script',consultantQaFlags:['QA_PRIVATE'],
  }};
  for(const text of [buildStandaloneDeliverableHtml(result,posInput).html,buildClientDeliveryEmail(result,posInput).body]){
    assert.match(text,/QA-excluded/);
    assert.match(text,/QA-buyer/);
    assert.doesNotMatch(text,/QA_PRIVATE/);
  }
});

import { blankBuyer, discoveryFromAnswers, menuKeys, menuPackets, menuIssues, readMenu } from '../src/lib/menuIntake';
import { buildMenuPrompt, parseMenu, practiceMenu } from '../src/lib/menu';
import { buyerPage, menuEmail, menuHtml, menuPages } from '../src/lib/menuDocuments';

const menuInput=discoveryFromAnswers({
  '0buyer':'QA-group','0need':'QA-need','0outcome':'QA-outcome','0evidence':'QA-source-private','0method':'QA-method',
  q1KeepServices:'QA-base',q4ScopeCreepFences:'QA-limit',entry:'QA-entry',
  missing:'QA-missing-private',resources:'QA-resource-private',
});
const menuData={fullName:'QA-owner-private',businessName:'QA-company',email:'qa@invalid.test',...menuPackets(menuInput)};
test('versioned Menu fits the five required slots, validates nested evidence and preserves old answers',()=>{
  for(const k of menuKeys) {
    assert.ok(menuData[k].length>=5&&menuData[k].length<=2000);
    for(const v of ['','invalid','SV-M2 {}'])assert.equal(completeInput('menu',{...menuData,[k]:v}),false);
  }
  assert.equal(completeInput('menu',menuData),true);
  assert.deepEqual(readMenu(menuData),menuInput);
  const three={...menuInput,buyers:Array.from({length:3},(_,i)=>({...menuInput.buyers[0],buyer:'QA-'+i}))};
  assert.deepEqual(readMenu({...menuData,...menuPackets(three)}),three);
  assert.equal(completeInput('menu',{...menuData,...menuPackets({...menuInput,buyers:[blankBuyer()]})}),false);
  assert.ok(menuIssues({...menuInput,resources:'a'.repeat(2001)},false).q2KillList);
  assert.doesNotMatch(buildMenuPrompt(menuData,'en').userPrompt,/QA-owner|@|QA-company/);
  const old={...menuData,q1KeepServices:'QA-services',q2KillList:'QA-review',q3TierIdeas:'QA-ideas',q4ScopeCreepFences:'QA-limits',q5DecoyAndRecurring:'QA-old'};
  assert.equal(completeInput('menu',old),true);
  assert.equal(readMenu(old).previous,'QA-ideas\nQA-old');
  const draft=discoveryFromAnswers(old);
  assert.equal(draft.previous,readMenu(old).previous);
  assert.equal(draft.services,old.q1KeepServices);
});

test('Menu ties components to sources and keeps customer exports free of internal fields in both languages',()=>{
  for(const lang of ['es','en'] as const){
    const es=lang==='es';
    const plan=practiceMenu(menuInput,es).plan;
    plan.assets[0].name='QA-component';
    plan.offers[0].name='QA-offer';
    plan.offers[0].assets=['QA-component'];
    plan.assets[0].delegate='QA-staff-private';
    plan.structure='QA-strategy-private';
    plan.commercial='QA-unsolicited';
    plan.recurring='QA-unsolicited';
    plan.offers[0].extras='<QA-extra>';
    const d=parseMenu({...plan,consultantQaFlags:['QA-flag-private']},menuData,lang);
    assert.ok(!JSON.stringify(d).includes('QA-flag-private'));
    assert.equal(d.menuBook.plan.commercial+d.menuBook.plan.recurring,'');
    const result={kind:'menu' as const,lang,generatedAt:new Date().toISOString(),deliverable:d};
    const html=menuHtml(d.menuBook,es,'QA-company',true,buyerPage).html;
    const email=menuEmail(d.menuBook,es,false,true);
    for(const v of [html,email]){
      assert.doesNotMatch(v,/private|QA-method|QA-unsolicited/i);
      for(const marker of ['QA-component','QA-offer','QA-entry','QA-limit','QA-extra','QA-outcome'])assert.ok(v.includes(marker));
    }
    assert.match(html,/&lt;QA-extra&gt;/);
    const pages=menuPages(d.menuBook,es);
    assert.deepEqual(pages[5].tables.map(tb=>tb.rows.length),[5,10]);
    for(const v of [buildStandaloneDeliverableHtml(result,menuData).html,buildClientDeliveryEmail(result,menuData).body]){
      for(const marker of ['QA-source-private','QA-staff-private','QA-component','QA-strategy-private','QA-limit'])assert.ok(v.includes(marker));
      assert.doesNotMatch(v,/QA-flag/);
    }
    for(const benefit of ['99 units','$100','75%','QA@invalid.test','guaranteed results','decoy']){
      assert.throws(()=>parseMenu({...plan,offers:[{...plan.offers[0],benefit}]},menuData,lang));
    }
    assert.throws(()=>parseMenu({...plan,assets:[{...plan.assets[0],quote:'QA-fiction'}]},menuData,lang));
    assert.throws(()=>parseMenu({...plan,offers:[{...plan.offers[0],assets:['QA-missing']}]},menuData,lang));
    assert.throws(()=>parseMenu({...plan,review:[{request:'QA-fiction',action:'remove',reason:'QA',verify:'QA'}]},menuData,lang));
  }
});

test('archived Menu still renders inclusions without treating retirement as automatic',()=>{
  const result:GeneratedDeliverableResult={kind:'menu',lang:'en',generatedAt:new Date().toISOString(),deliverable:{
    documentTitle:'QA-report',commodityKillList:['QA-check'],tiers:[{tierLabel:'QA-tier',packageName:'QA-name',idealFor:'QA-fit',inclusions:['QA-inclusion'],scopeFence:'QA-limit'}],
    bespokeDecoyAnchor:{name:'QA-name',positioningNote:'QA-strategy',startingAnchor:'QA-price'},
    recurringOffer:{name:'QA-optional',cadence:'QA-period',valueHook:'QA-benefit'},
  }};
  for(const v of [buildStandaloneDeliverableHtml(result,menuData).html,buildClientDeliveryEmail(result,menuData).body]){
    assert.match(v,/QA-inclusion/);
    assert.match(v,/QA-check/);
    assert.doesNotMatch(v,/Officially Eliminated|QA-strategy|QA-price/);
  }
});

import { nextSteps,serviceContext } from '../src/lib/servicePath';
import { checkWork,workPrompt } from '../src/lib/fieldwork';
import { priceAudit,catalogLabels } from '../src/lib/costWorksheet';
import { customerJourney } from '../src/lib/deliverables';

test('bundle paths retain optional stops and filter unrelated services',()=>{
  assert.deepEqual(nextSteps('menu','profit-quoting'),['systems','pricing-engine','horizon']);
  assert.deepEqual(nextSteps('pricing-engine','b2b-scaling'),['scorecard','horizon']);
  assert.deepEqual(nextSteps('systems','business-in-a-box'),['pricing-engine','connecting','protection','scorecard','horizon']);
  assert.deepEqual(nextSteps('menu','business-in-a-box')[0],'journey');
  assert.deepEqual(nextSteps('horizon'),[]);
  const {plan}=practiceMenu(menuInput,false);
  const scope={...plan,components:[{...plan.assets[0],unit:'QA-unit'}, {...plan.assets[0],name:'QA-other',role:'QA-other-role'}]};
  assert.match(serviceContext('journey',scope,0,false).join(' '),/QA-entry/);
  assert.match(serviceContext('systems',scope,0,true).join(' '),/Menú aprobado/);
  assert.doesNotMatch(serviceContext('systems',scope,0,true).join(' '),/QA-other/);
  assert.match(serviceContext('pricing',scope,0,false).join(' '),/QA-unit/);
  assert.match(serviceContext('connecting',scope,0,false).join(' '),/QA-outcome/);
  assert.deepEqual(serviceContext('protection',scope,0,false),[]);
});

test('pricing audit separates unit costs, markup, margin, minimum crossover and unknowns',()=>{
  assert.equal(catalogLabels.length,7);
  const data={audit_cost:'80',audit_coverage:'4',audit_minimum:'100',audit_markup:'25',audit_quantity:'3',
    audit_count:'4',audit_sales:'800',audit_row5:'QA-exception',audit_row6:'QA-extra'};
  for(const es of [false,true]){
    const audit=priceAudit(data,es);
    assert.deepEqual(audit.results.map(row=>row[1]),['20','25','20%','4','100','200']);
    assert.equal(audit.catalog.length,2);
    assert.equal(priceAudit({...data,audit_quantity:'5'},es).results[4][1],'125');
    assert.equal(priceAudit({...data,audit_minimum:'0',audit_markup:'0'},es).results[4][1],'60');
    assert.equal(priceAudit({...data,audit_minimum:''},es).results[4][1],es?'Por confirmar':'To confirm');
    assert.deepEqual(priceAudit({...data,audit_coverage:'0',audit_cost:'-20',audit_count:'1.5'},es).invalid,['cost','coverage','count']);
    assert.equal(priceAudit({},es).notes.join(''),'');
    assert.doesNotMatch(JSON.stringify(priceAudit({audit_coverage:'0'},es)),/NaN|Infinity/);
  }
});

test('operating prompts omit contact, reject invented surcharges and check complete phases',()=>{
  for(const kind of ['pricing','journey','systems','connecting'] as const){
    const {userPrompt,systemInstruction}=workPrompt(kind,menuData,'es');
    assert.equal(Object.keys(JSON.parse(userPrompt)).length,5);
    assert.doesNotMatch(userPrompt,/QA-owner|QA-company|@/);
    assert.doesNotMatch(systemInstruction,/50%|75%|100%/);
  }
  const data={q3CurrentRatesAndFloor:'25% markup',q4ComplexityTriggers:'QA-unknown'};
  const pricing={corePricingMatrix:[{pricingRule:'25%'}],complexityMultipliers:[]};
  checkWork('pricing',data,pricing);
  for(const [source,formatted] of [['100','$100.00'],['$100','100'],['1,200.50','1.200,50'],['$1200.50','$1,200.50']]){
    checkWork('pricing',{...data,q1DirectCosts:source},{...pricing,documentTitle:'05. Pricing',walkAwayMinimumFloor:formatted});
  }
  assert.throws(()=>checkWork('pricing',{...data,q1DirectCosts:'100'},{...pricing,documentTitle:'05. Pricing $101'}));
  assert.throws(()=>checkWork('pricing',{...data,q4ComplexityTriggers:'25 hours'},{...pricing,complexityMultipliers:[{surcharge:'25%'}]}));
  assert.throws(()=>checkWork('pricing',data,{...pricing,walkAwayMinimumFloor:'$130'}));
  assert.throws(()=>checkWork('pricing',data,{...pricing,complexityMultipliers:[{surcharge:'25%'}]}));
  assert.throws(()=>checkWork('systems',{}, {phases:[],dayOneHireFieldGuide:[]}));
  assert.throws(()=>checkWork('journey',{}, {journeyStages:[]}));
  const result:GeneratedDeliverableResult={kind:'journey',lang:'en',generatedAt:'2026-12-19',deliverable:{
    documentTitle:'QA-guide',journeyStages:Array(4).fill({stageLabel:'QA-stage',internalAction:'QA-private',clientTouchpoint:'QA-message'}),
    whatToExpectMap:{headline:'QA-title',introNote:'QA-intro',clientSteps:Array(4).fill('QA-step'),prepReminders:['QA-reminder']},
  }};
  checkWork('journey',{},result.deliverable as unknown as Record<string,unknown>);
  const customer=customerJourney(result.deliverable.whatToExpectMap,false);
  assert.doesNotMatch(JSON.stringify(customer),/QA-private/);
  assert.match(customer.text,/QA-reminder/);
  for(const s of [buildStandaloneDeliverableHtml(result,menuData).html,buildClientDeliveryEmail(result,menuData).body]){
    assert.match(s,/QA-private/);assert.match(s,/QA-reminder/);
  }
});

import {scoreNotes} from '../src/lib/scorecard';
import {horizonPrefix} from '../src/lib/fieldwork';
import {ownerPage} from '../src/lib/ownerDocuments';

test('scorecard records stage, chosen lenses and the action behind a measure, including legacy reports',()=>{
  for(const lang of ['en','es'] as const){
    const notes=scoreNotes({stage:'3',measure1:'yes',measure3:'yes'},lang==='es');
    assert.match(notes[0],/Compare|Comparar/);
    assert.match(notes[3],/Capacity|Capacidad/);
    assert.match(notes[3],/Temporary|temporal/);
    assert.doesNotMatch(notes[3],/Survival|Continuidad/);
    const metric={lens:'QA-lens',metricName:'QA-name',targetBenchmark:'QA-baseline',dataSource:'QA-source',
      actionTrigger:'QA-action',definition:'QA-definition',owner:'QA-role',cadence:'QA-cadence'};
    const result:GeneratedDeliverableResult={kind:'scorecard',lang,generatedAt:'2026-12-19',deliverable:{
      documentTitle:'QA-sheet',scorecardMode:'Solo Operator',weeklyCadenceSummary:'QA-summary',
      metrics:[metric],qboAndCpaHandoffSpec:'QA-next',consultantQaFlags:['QA-private'],
    }};
    checkWork('scorecard',{}, {metrics:[metric]});
    assert.throws(()=>checkWork('scorecard',{}, {metrics:[{...metric,owner:''}]}));
    assert.throws(()=>checkWork('scorecard',{}, {metrics:[{...metric,targetBenchmark:'70%'}]}));
    checkWork('scorecard',{q2WeeklyTargets:'70%.'},{metrics:[{...metric,targetBenchmark:'70%'}]});
    for(const text of [buildStandaloneDeliverableHtml(result,menuData).html,buildClientDeliveryEmail(result,menuData).body]){
      for(const v of Object.values(metric))assert.ok(text.includes(v));
      assert.doesNotMatch(text,/QA-private/);
    }
    const {definition,owner,cadence,...legacy}=metric;
    result.deliverable.metrics=[legacy];
    assert.doesNotMatch(buildStandaloneDeliverableHtml(result,menuData).html,/undefined/);
  }
});

test('Horizon keeps prior referral contacts out of generation and separates hiring, delegation and absence checks',()=>{
  const old={...menuData,q5PeerReferralNetwork:'QA-contacts'};
  assert.doesNotMatch(workPrompt('horizon',old,'en').userPrompt,/QA-contacts|QA-owner/);
  assert.match(workPrompt('horizon',{q5PeerReferralNetwork:horizonPrefix+'QA-trial'},'es').userPrompt,/QA-trial/);
  const result:GeneratedDeliverableResult={kind:'horizon',lang:'en',generatedAt:'2026-12-19',deliverable:{
    documentTitle:'QA-year',twelveMonthNorthStar:'QA-goal',alumniVipPartnerAccess:[],
    capacityAndHiringRoadmap:Array.from({length:4},(_,i)=>({period:'QA-period-'+i,triggerThreshold:'QA-signal',
      targetRoleOrShift:'QA-role',raiseRatesOrHireAction:'QA-step',test:'QA-proof'})),
    delegationCheck:'QA-delegate',hiringCheck:'QA-hire',independenceTest:'QA-absence',
  }};
  checkWork('horizon',{},result.deliverable as unknown as Record<string,unknown>);
  assert.throws(()=>checkWork('horizon',{}, {...result.deliverable,hiringCheck:''}));
  assert.equal(ownerPage(result).tables.length,6);
  for(const text of [buildStandaloneDeliverableHtml(result,menuData).html,buildClientDeliveryEmail(result,menuData).body]){
    for(const v of ['QA-delegate','QA-hire','QA-absence','QA-period-3','QA-proof'])assert.ok(text.includes(v));
    assert.doesNotMatch(text,/QA-contacts|Congratulations/);
  }
  result.deliverable.referralReciprocityPrompt={headline:'QA-legacy',introMessageTemplate:'QA-template',idealPeers:[]};
  assert.match(buildClientDeliveryEmail(result,menuData).body,/QA-legacy/);
});

test('Protection allows no referral and includes all checks in the private owner document',()=>{
  const result:GeneratedDeliverableResult={kind:'protection',lang:'es',generatedAt:'2026-12-19',deliverable:{
    documentTitle:'QA-advisor',entityAndBankingChecklist:['QA-verify'],vipPartnerHandoffPlan:[],
    insuranceAndContractAudit:[{riskArea:'QA-scope',currentGap:'QA-question',immediateAction:'QA-review'}],
    marketingGateReminder:'QA-confirm',
  }};
  checkWork('protection',{},result.deliverable as unknown as Record<string,unknown>);
  assert.match(buildStandaloneDeliverableHtml(result,menuData).html,/Sin solicitud/);
  assert.match(buildClientDeliveryEmail(result,menuData).body,/QA-question/);
});

import {corrections,timeSummary,reviewState} from '../src/lib/review';

test('review never edits evidence, approval metadata or agreed terms and compares active time only to known targets',()=>{
  const fields=corrections({evidence:{question:'Q5',excerpt:'QA-source',confirm:'QA-check'},bundleName:'QA-bundle',
    price:'QA-term',consultantReview:{clarification:'QA-notes'},workbook:{sources:['QA-payer'],needQuote:'QA-quote',claim:'QA-claim'}});
  assert.deepEqual(fields.map(f=>f.value),['QA-check','QA-claim']);
  assert.match(timeSummary('launchpad',3600),/45–60 min/);
  assert.match(timeSummary('menu',3660),/1 min over/);
  assert.match(timeSummary('positioning',2400),/5 min left/);
  assert.match(timeSummary('pricing',1234),/No target/);
  assert.equal(reviewState({verified:true,ownerApproved:true},false).ownerApproved,false);
});

import {SORTED_BUNDLES} from '../src/config/bundles';
test('Launchpad derives commercial terms from the bilingual catalog and defers unknown offers',()=>{
  for(const lang of ['en','es'] as const){
    for(const bundle of SORTED_BUNDLES){
      const raw=rawPlan();
      Object.assign(raw.prescribedBundle,{bundleName:bundle.name,price:'QA-invented',includedBricks:['QA-invented'],
        rationale:lang==='es'?'Incluye todas las piezas por 99 dólares':'Includes all eight modules for 99 USD',
        parallelProtectionNeeded:true,parallelProtectionNote:lang==='es'?'Protección gratis incluida':'Free insurance included'});
      const plan=parseLaunchpad(raw,answers,lang);
      const option=plan.prescribedBundle;
      assert.equal(option.price,bundle.price);
      const conflict=/QA-invented|99 USD|99 dólares|todas las piezas|all eight modules|gratis incluida|Free insurance included/;
      assert.doesNotMatch(JSON.stringify(option),conflict);
      assert.ok(option.rationale.endsWith('?'));
      assert.ok(option.parallelProtectionNote.length>0);
      assert.equal(option.bundleName,lang==='es'?bundle.nameEs:bundle.name);
      assert.deepEqual(option.includedBricks,[lang==='es'?bundle.bricksIncludedEs:bundle.bricksIncluded]);
      const result={kind:'launchpad' as const,generatedAt:'2026-12-19',lang,deliverable:plan};
      for(const v of [buildStandaloneDeliverableHtml(result,menuData).html,buildClientDeliveryEmail(result,menuData).body]){
        assert.doesNotMatch(v,conflict);
        assert.ok(v.includes(option.rationale));
        assert.ok(v.includes(option.parallelProtectionNote));
        assert.ok(v.includes(bundle.price));
      }
    }
    assert.equal(parseLaunchpad(rawPlan(),answers,lang).prescribedBundle.price,'');
  }
});
