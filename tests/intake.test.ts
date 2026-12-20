import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { caseFromId, clientLink, draftIdentity, intakeIdWithCase, linkedCase, readDraft } from '../src/lib/intake';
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
