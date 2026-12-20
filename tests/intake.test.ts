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

test('all eight five-question configurations require every answer before generation', () => {
  for (const module of ['Menu','Journey','Systems','Pricing','Connecting','Protection','Scorecard','Horizon']) {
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
