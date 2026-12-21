import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { act, createElement as h } from 'react';

// This component runner has no Firebase SDK, network transport or persistent
// records. Service doubles count calls and never retain form contents.
const { window } = new JSDOM('<div id="root"></div>', { url: 'http://localhost/#scorecard' });
Object.assign(globalThis, {
  window, document: window.document, history: window.history, location: window.location,
  localStorage: window.localStorage, sessionStorage: window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true, requestAnimationFrame: fn => fn(),
});
window.scrollTo = window.HTMLElement.prototype.scrollIntoView = window.HTMLElement.prototype.scrollTo = () => {};
const {createRoot} = await import('react-dom/client');
const output = await build({
  stdin: {
    contents: `export { Practice } from './components/IntakeTools';
      export {ModuleEntry,ReturningClientRequest} from './components/ModuleEntry';
      export { ScorecardIntakePage } from './components/ScorecardIntakePage';
      export { Step0DiagnosticModal } from './components/Step0DiagnosticModal';
      export { DeliverableViewer } from './components/DeliverableViewer';
      export { Step1IntakePage } from './components/Step1IntakePage';
      export { saveMenuReview } from './lib/menuReview';
      export { practiceMenu } from './lib/menu';
      export { readMenu,menuKeys } from './lib/menuIntake';
      export { HorizonIntakePage } from './components/HorizonIntakePage';
      export { parseLaunchpad } from './lib/launchpadEvidence';
      export { ConsultantReview } from './components/ConsultantReview';
      export { buildClientDeliveryEmail,buildStandaloneDeliverableHtml } from './lib/deliverables';
      export { OpenModule } from './components/ServicePath';
      export { JourneyIntakePage } from './components/JourneyIntakePage';
      export { SystemsIntakePage } from './components/SystemsIntakePage';
      export { PricingIntakePage } from './components/PricingIntakePage';
      export { MenuIntakePage } from './components/MenuIntakePage';
      export { practiceWorkbook } from './lib/positioningPractice';
      export { ServiceHome } from './components/ServiceHome';
      export { LanguageProvider } from './lib/i18n';`,
    resolveDir: process.cwd() + '/src',
  },
  loader: { '.css':'empty' },
  define: {'import.meta.env': '{}'}, bundle: true, write: false,
  platform: 'node', format: 'cjs', jsx: 'automatic',
  external: ['react', 'lucide-react', 'firebase/firestore', '../lib/firebase', './firebase'],
});
let writes = 0, requests = 0;
globalThis.fetch = async () => { requests++; throw Error('No network in component tests'); };
const services = {
  generateSafeId: prefix => prefix + '_local', db: {}, doc: () => null,
  serverTimestamp: () => null, setDoc: async () => { writes++; },
};
const library = {exports:{}};
const require = createRequire(import.meta.url);
new Function('module','require',output.outputFiles[0].text)(library, name => {
  if (name === 'firebase/firestore' || name === '../lib/firebase' || name === './firebase') return services;
  assert.match(name, /^(react(\/jsx-runtime)?|lucide-react)$/);
  return require(name);
});
const { Practice, ScorecardIntakePage, LanguageProvider, Step0DiagnosticModal } = library.exports;
const container = document.getElementById('root');
let root;
async function mount(practice, page = ScorecardIntakePage) {
  if (root) await act(() => root.unmount());
  root = createRoot(container);
  await act(() => root.render(h(LanguageProvider,null,h(Practice.Provider,{value:practice},
    h(page,{initialParams:{},isOpen:true,onClose:()=>{},onReturnHome:()=>{}})))));
}
async function submit() {
  await act(async () => {
    for (const field of document.querySelectorAll('input,textarea')) {
      const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field),'value').set;
      set.call(field,field.type === 'email' ? 'qa@example.invalid' : 'QA-12345');
      field.dispatchEvent(new window.Event('input',{bubbles:true}));
    }
  });
  await act(async () => document.querySelector('form').dispatchEvent(
    new window.Event('submit',{bubbles:true,cancelable:true})));
}

test('assessment previews separate paid tools and return to the included plan in both languages', async () => {
  for (const lang of ['en', 'es']) {
    const es = lang === 'es';
    history.replaceState(null, '', '/?lang=' + lang);
    let starts = 0, pricing = 0;
    const home = createRoot(container);
    await act(() => home.render(h(LanguageProvider, null, h(library.exports.ServiceHome, {
      cta: 'Start', onStart: () => starts++, onPricing: () => pricing++,
    }))));
    const click = async label => {
      const button = [...container.querySelectorAll('button')].find(b => b.textContent.trim() === label);
      assert.ok(button, label);
      await act(() => button.click());
    };
    const zones = [...container.querySelectorAll('div[role="group"] button')].slice(0, 6);
    assert.equal(zones.length, 6);
    const caption = container.querySelector('p[aria-live="polite"]');
    const messages = new Set();
    for (const zone of zones) {
      await act(() => zone.click());
      assert.deepEqual(zones.filter(b => b.getAttribute('aria-pressed') === 'true'), [zone]);
      assert.match(caption.querySelector('strong').textContent, /\?$/);
      assert.ok(caption.querySelector('span').textContent.length > 25);
      assert.doesNotMatch(caption.textContent, /guarantee|garantiza|15.second|60.second/i);
      messages.add(caption.textContent);
    }
    assert.equal(messages.size, 6);
    const combined = [...messages].join(' ');
    for (const tool of es ? ['hoja de precios', 'lista común', 'tablero semanal', 'delegar', 'contratación']
      : ['pricing sheet', 'shared checklist', 'weekly scorecard', 'delegate', 'hiring']) {
      assert.ok(combined.includes(tool), tool);
    }
    const article = () => container.querySelector('article').textContent;
    assert.match(container.textContent, es ? /7 días naturales de recibir tu plan/ : /7 calendar days of receiving your plan/);
    assert.match(container.textContent, es ? /1–2 días hábiles/ : /1–2 business days/);
    for (const choice of es ? ['Hoja de cotización', 'Lista para el equipo'] : ['Quick-quote sheet', 'Crew checklist']) {
      await click(choice);
      assert.match(article(), es ? /Costo adicional/ : /Additional cost/);
      assert.match(article(), es ? /datos ficticios/ : /hypothetical/);
    }
    await click(es ? 'Ver un plan de ejemplo' : 'See a sample plan');
    assert.match(article(), es ? /Evaluación de \$195 · Incluido/ : /Included in the \$195 assessment/);
    assert.match(article(), es ? /datos ficticios/ : /hypothetical/);
    assert.equal(document.activeElement, container.querySelector('section[tabindex]'));
    await click(es ? 'Ver precios y paquetes' : 'See pricing and bundles');
    await click('Start');
    assert.deepEqual([starts, pricing, writes, requests], [1, 1, 0, 0]);
    await act(() => home.unmount());
  }
  history.replaceState(null, '', '/#scorecard');
});

test('Launchpad screen cannot restate a different price or included scope in either recommendation field',async()=>{
  const view=createRoot(container);
  const evidence={question:'Q1',excerpt:'QA-answer',confirm:'QA-confirm?'};
  for(const lang of ['en','es']){
    const deliverable=library.exports.parseLaunchpad({
      documentTitle:'QA',executiveSnapshot:'QA-summary',snapshotEvidence:evidence,discoveredBuyerSegments:[],
      redZoneBottlenecks:[{blockName:'QA-block',brickName:'QA-brick',leakDiagnosis:'QA-check',whyInternalFirst:'QA-why',evidence}],
      prescribedBundle:{bundleName:'Profit & Quoting Engine',price:'99 USD',includedBricks:['QA-false'],
        rationale:lang==='es'?'Todo incluido por 99 dólares':'Everything included for 99 USD',
        parallelProtectionNeeded:true,parallelProtectionNote:lang==='es'?'Seguro incluido':'Insurance included',evidence},
      immediateActions:[],triageCallQuestions:[],
    },{q1WhoPays:'QA-answer'},lang);
    await act(()=>view.render(h(library.exports.DeliverableViewer,{meta:{fullName:'QA',businessName:'QA'},
      result:{kind:'launchpad',lang,generatedAt:'2026-12-19',deliverable}})));
    assert.match(container.textContent,/\$795/);
    assert.doesNotMatch(container.textContent,/99 USD|99 dólares|Seguro incluido|Insurance included|QA-false/);
    assert.ok(container.textContent.includes(deliverable.prescribedBundle.rationale));
    assert.ok(container.textContent.includes(deliverable.prescribedBundle.parallelProtectionNote));
  }
  await act(()=>view.unmount());
});

test('Launchpad shows the answer and uncertainty beside each finding in draft and review', async () => {
  const view = createRoot(container);
  const evidence = n => ({question:'Q'+n,excerpt:'excerpt-'+n,confirm:'check-'+n+'?'});
  const deliverable = {
    documentTitle:'QA', executiveSnapshot:'snapshot', snapshotEvidence:evidence(8),
    redZoneBottlenecks:[{blockName:'block',brickName:'brick',leakDiagnosis:'priority',whyInternalFirst:'effect',evidence:evidence(5)}],
    discoveredBuyerSegments:[{segment:'group',buyingTrigger:'trigger',marginPotential:'unknown',evidence:evidence(1)}],
    prescribedBundle:{bundleName:'option',price:'price',includedBricks:[],rationale:'reason',evidence:evidence(3)},
    immediateActions:[],triageCallQuestions:[],consultantQaFlags:['QA_PRIVATE'],
  };
  for (const lang of ['en','es']) for (const operator of [false,true]) {
    await act(() => view.render(h(library.exports.DeliverableViewer, {
      key: lang+operator, operator, meta:{businessName:'QA',fullName:'QA'},
      result:{kind:'launchpad',generatedAt:'2026-12-19',lang,deliverable},
    })));
    const sections = container.querySelectorAll('section');
    for (const [i, n] of [8,5,1,3].entries()) {
      assert.ok(sections[i].textContent.includes((lang === 'es' ? 'P' : 'Q')+n+' “excerpt-'+n+'”'));
      assert.ok(sections[i].textContent.includes('check-'+n+'?'));
    }
    assert.equal(container.textContent.includes('QA_PRIVATE'),operator);
  }
  await act(() => view.unmount());
});

test('new clients start with Launchpad, returning clients can request any module and practice skips the entry choice',async()=>{
  const {ModuleEntry,ReturningClientRequest}=library.exports;
  for(const lang of ['en','es']){
    history.replaceState(null,'','/#menu?lang='+lang);
    const view=createRoot(container);
    const render=(practice=false)=>act(()=>view.render(h(LanguageProvider,null,
      h(ModuleEntry,{practice},h('p',null,'FORM_READY')))));
    await render();
    assert.doesNotMatch(container.textContent,/FORM_READY/);
    assert.equal(container.querySelector('a[href^="#launchpad"]').hash,'#launchpad?lang='+lang);
    await act(()=>container.querySelector('section button').click());
    assert.match(container.textContent,/FORM_READY/);
    await act(()=>view.render(h(LanguageProvider,null,h(ReturningClientRequest))));
    const choice=container.querySelector('select');
    assert.equal(choice.options.length,9);
    await act(()=>{choice.selectedIndex=2;choice.dispatchEvent(new window.Event('change',{bubbles:true}));});
    const link=new URL(container.querySelector('a').href);
    assert.equal(link.protocol,'mailto:');
    assert.ok(link.searchParams.get('subject').includes(choice.options[2].textContent));
    history.replaceState(null,'','/#menu?lang='+lang+'&practice=1');
    await render(true);
    assert.match(container.textContent,/FORM_READY/);
    await act(()=>view.unmount());
  }
  assert.deepEqual([writes,requests,localStorage.length,sessionStorage.length],[0,0,0,0]);
  history.replaceState(null,'','/#scorecard');
});

test('Launchpad passes only confirmed buyer roles and triggers and Positioning keeps existing edits',async()=>{
  history.replaceState(null,'','/#launchpad?lang=en');
  const original=globalThis.fetch;
  let carry;
  const view=createRoot(container);
  try{
    const buyers=['A','B','C'].map(segment=>({segment:'Group '+segment,buyingTrigger:'Need '+segment,marginPotential:'PRIVATE'}));
    globalThis.fetch=async()=>({ok:true,json:async()=>({kind:'launchpad',lang:'en',generatedAt:'2026-12-19',
      deliverable:{documentTitle:'QA',executiveSnapshot:'QA',discoveredBuyerSegments:buyers,redZoneBottlenecks:[],
      prescribedBundle:{bundleName:'',price:'',rationale:'',includedBricks:[]},immediateActions:[],triageCallQuestions:[]}})});
    await act(()=>view.render(h(LanguageProvider,null,h(Step0DiagnosticModal,{
      isOpen:true,onClose:()=>{},onContinueToPositioning:p=>{carry=p;},
    }))));
    await submit();await submit();await submit();
    const choices=container.querySelectorAll('fieldset input[type=checkbox]');
    assert.equal(choices.length,3);
    await act(()=>choices[1].click());
    await act(()=>[...container.querySelectorAll('button')].find(btn=>btn.textContent.includes('Continue to 01')).click());
    assert.deepEqual(carry.selectedBuyers,[{segment:'Group B',buyingTrigger:'Need B'}]);
    history.replaceState(null,'','/#positioning');
    const render=key=>act(()=>view.render(h(LanguageProvider,null,h(library.exports.Step1IntakePage,{key,initialParams:carry,onReturnHome:()=>{}}))));
    await render('first');
    const payer=container.querySelector('#buyer_0_whoWritesCheck');
    assert.equal(payer.value,'Group B');
    assert.equal(container.querySelector('#buyer_0_trigger').value,'Need B');
    assert.equal(container.querySelector('#buyer_0_whyHighProfit').value,'');
    await act(()=>{
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(payer),'value').set.call(payer,'Edited role');
      payer.dispatchEvent(new window.Event('input',{bubbles:true}));
    });
    await render('return');
    assert.equal(container.querySelector('#buyer_0_whoWritesCheck').value,'Edited role');
  }finally{
    globalThis.fetch=original;
    await act(()=>view.unmount());
    writes=0;requests=0;localStorage.clear();sessionStorage.clear();history.replaceState(null,'','/#scorecard');
  }
});

test('Positioning practice in both languages keeps the log local and carries only approved decisions into Menu', async () => {
  for (const lang of ['en','es']) {
    history.replaceState(null,'','/#positioning?practice=1&lang='+lang);
    let carry;
    const view = createRoot(container);
    const render = (component, initialParams) => act(() => view.render(
      h(LanguageProvider,null,h(Practice.Provider,{value:true},h(component,{
        initialParams,onReturnHome:()=>{},onContinueToMenu:p=>{carry=p;},
      })))));
    const click = button => act(()=>button.click());
    await render(library.exports.Step1IntakePage,{practice:true});
    assert.equal(container.querySelectorAll('.sv-form fieldset').length,8);
    await submit();
    const tabs=container.querySelectorAll('.sv-book nav button');
    assert.equal(tabs.length,6);
    assert.match(tabs[0].textContent, lang==='en' ? /Customer strategy/ : /Estrategia de clientes/);
    await click(container.querySelector('.sv-book > .sv-actions button'));
    assert.equal(container.querySelectorAll('article table')[0].tBodies[0].rows.length,5);
    assert.equal(container.querySelectorAll('article table')[1].tBodies[0].rows.length,4);
    assert.doesNotMatch(container.textContent,/two.strike|dos faltas/i);
    await click(tabs[5]);
    assert.equal(container.querySelectorAll('.sv-log button[aria-label]').length,10);
    assert.match(container.querySelector('.sv-log').textContent,/CSV/);
    const select=container.querySelector('.sv-log select');
    await act(()=>{
      select.selectedIndex=2;
      select.dispatchEvent(new window.Event('change',{bubbles:true}));
    });
    await click(tabs[2]);
    await click(tabs[5]);
    assert.equal(container.querySelector('.sv-log select').selectedIndex,2);
    const box=container.querySelector('#approve-menu');
    const next=box.closest('div').querySelector('button');
    await click(box);
    await click(container.querySelector('fieldset input[type=checkbox]'));
    assert.equal(next.disabled,true);
    assert.equal(carry,undefined);
    await click(box);
    await click(next);
    assert.deepEqual(carry.menuNeeds.map(n=>n.buyer),['QA-12345']);
    assert.equal(carry.menuNeeds[0].source,'Q5');
    assert.match(carry.menuDecisions.q4ScopeCreepFences,lang==='en'?/Decision authority/:/Quién decide/);
    await render(library.exports.MenuIntakePage,{...carry,practice:true});
    const values = [...container.querySelectorAll('textarea')].map(el=>el.value);
    assert.ok(values.includes(carry.menuDecisions.q1KeepServices));
    assert.ok(values.includes(carry.menuDecisions.q4ScopeCreepFences));
    assert.deepEqual([writes,requests,localStorage.length,sessionStorage.length],[0,0,0,0]);
    await act(()=>view.unmount());
  }
  history.replaceState(null,'','/#scorecard');
});

test('Positioning retries provider failure once without repeating intake, then offers full email only to operator', async () => {
  history.replaceState(null,'','/#positioning?lang=en');
  const originalFetch=globalThis.fetch,originalWrite=services.setDoc;
  const statuses=[];
  let result;
  services.setDoc=async (_,record)=>{statuses.push(record.status);};
  globalThis.fetch=async (url,{body})=>{
    assert.equal(url,'/api/deliverables/generate');
    if(++requests===1) throw Error('Unavailable');
    const {kind,lang,data}=JSON.parse(body);
    assert.match(data.q3BuyerProfiles[0].trigger,/Other roles/);
    assert.match(data.q6SignatureStandard,/Evidence checked by owner/);
    result={kind,lang,generatedAt:'2026-12-19',deliverable:{
      documentTitle:'QA', workbook:library.exports.practiceWorkbook(data,false),
    }};
    return {ok:true,json:async()=>result};
  };
  try {
    await mount(false,library.exports.Step1IntakePage);
    await submit();
    assert.deepEqual(statuses,['New']);
    const retry=[...container.querySelectorAll('button')].find(b=>b.textContent==='Retry generation');
    await act(async()=>retry.click());
    assert.deepEqual(statuses,['New','draft']);
    assert.equal(requests,2);
    assert.equal(container.querySelectorAll('.sv-book nav button').length,6);
    assert.equal(container.querySelector('.sv-book footer'),null);
    await act(()=>root.render(h(library.exports.DeliverableViewer,{
      result,meta:{businessName:'QA',fullName:'QA'},operator:true,
    })));
    assert.match(container.querySelector('.sv-book footer').textContent,/Copy complete email/);
    assert.match(container.querySelector('.sv-book footer details').textContent,/Ten-inquiry worksheet/);
  } finally {
    services.setDoc=originalWrite;
    globalThis.fetch=originalFetch;
    await act(()=>root.unmount());
    root=undefined;
    localStorage.clear();sessionStorage.clear();
    history.replaceState(null,'','/#scorecard');
    requests=0;
  }
});

test('Menu retries generation once, saves corrections and requires approval for a successful release',async()=>{
  const {readMenu,menuKeys,practiceMenu,saveMenuReview,MenuIntakePage,DeliverableViewer}=library.exports;
  const originalFetch=globalThis.fetch,originalWrite=services.setDoc;
  const writesSeen=[];
  let result,stored,attempts=0,rejectRelease=true;
  const click=element=>act(async()=>element.click());
  const button=text=>[...container.querySelectorAll('button')].find(b=>b.textContent===text);
  history.replaceState(null,'','/#menu?lang=en');
  services.setDoc=async(_,record)=>{writesSeen.push(structuredClone(record));};
  services.updateDoc=async(_,fields)=>{
    if(fields.status==='released'&&rejectRelease)throw Error('offline');
    stored=structuredClone(fields);
  };
  globalThis.fetch=async (url,{body})=>{
    assert.equal(url,'/api/deliverables/generate');
    if(++attempts===1)throw Error('offline');
    const {kind,lang,data}=JSON.parse(body);
    for(const k of menuKeys)assert.equal(data[k],writesSeen[0][k]);
    const input=readMenu(data);
    for(const [k,v] of Object.entries(input.buyers[0]))if(k!=='source')assert.equal(v,'QA-12345');
    for(const [k,v] of Object.entries(input))if(!['buyers','model','previous'].includes(k))assert.equal(v,'QA-12345');
    result={kind,lang,generatedAt:'2026-12-19',deliverable:{documentTitle:'QA',menuBook:practiceMenu(input,false)}};
    return {ok:true,json:async()=>result};
  };
  try{
    await mount(false,MenuIntakePage);
    await submit();
    assert.deepEqual(writesSeen.map(w=>w.status),['New']);
    const retry=button('Retry generation');
    await act(async()=>{retry.click();retry.click()});
    assert.equal(attempts,2);
    assert.deepEqual(writesSeen.map(w=>w.status),['New','draft']);
    assert.equal(button('Save corrected draft'),undefined);
    const render=(key,report,menuReleased)=>act(()=>root.render(h(DeliverableViewer,{
      result:report,meta:{businessName:'QA',fullName:'QA'},operator:true,menuReleased,menuEditorKey:key,
      onSaveMenu:(book,approved)=>saveMenuReview('QA',report,book,approved),
    })));
    await render('editor',result,false);
    const entry=()=>container.querySelector('.sv-book footer fieldset textarea');
    await act(()=>{
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(entry()),'value').set.call(entry(),'QA-correction');
      entry().dispatchEvent(new window.Event('input',{bubbles:true}));
    });
    assert.equal(button('Save and release'),undefined);
    await click(button('Save corrected draft'));
    assert.equal(stored.status,'draft');
    assert.equal(stored.deliverable.approved,false);
    assert.equal(stored.deliverable.menuBook.plan.entry,'QA-correction');
    await click(container.querySelector('#approve-services'));
    await click(button('Save and release'));
    assert.equal(stored.status,'draft');
    assert.match(container.textContent,/Could not save/);
    assert.doesNotMatch(container.textContent,/Released\.|Scope approved by owner/);
    await render('editor',{...result,generatedAt:'2026-12-20'},false);
    assert.equal(entry().value,'QA-correction');
    rejectRelease=false;
    await click(button('Save and release'));
    assert.equal(stored.status,'released');
    assert.equal(stored.deliverable.approved,true);
    assert.match(container.textContent,/Released\./);
    await render('reopened',{...result,deliverable:stored.deliverable},stored.status==='released');
    assert.equal(entry().value,'QA-correction');
    assert.equal(container.querySelector('#approve-services').checked,true);
    assert.match(container.textContent,/Scope approved by owner/);
  } finally {
    services.setDoc=originalWrite;delete services.updateDoc;globalThis.fetch=originalFetch;
    await act(()=>root.unmount());root=undefined;
    localStorage.clear();sessionStorage.clear();history.replaceState(null,'','/#scorecard');
  }
});

test('Menu opens a legacy draft before import and keeps existing scope and previous ideas',async()=>{
  history.replaceState(null,'','/#menu');
  const address='qa@example.invalid';
  const key='sorted_menu_draft_v1_qa_example_invalid';
  localStorage.setItem(key,JSON.stringify({email:address,fullName:'QA-01',businessName:'QA-business',answers:{
    q1KeepServices:'QA-draft-service',q3TierIdeas:'QA-previous',q5DecoyAndRecurring:'QA-history',
  }}));
  const view=createRoot(container);
  await act(()=>view.render(h(LanguageProvider,null,h(Practice.Provider,{value:false},h(library.exports.MenuIntakePage,{
    initialParams:{email:address,menuDecisions:{q1KeepServices:'QA-new-service',q4ScopeCreepFences:'QA-bounds'},
      menuNeeds:[{buyer:'QA-group',need:'QA-need',outcome:'QA-goal',source:'Q1',evidence:'QA-proof'}]},onReturnHome:()=>{}
  })))));
  const field=k=>document.getElementById('menu-'+k).value;
  assert.equal(field('q1KeepServices'),'QA-draft-service');
  assert.equal(field('0buyer'),'');
  await act(()=>container.querySelector('details button').click());
  assert.equal(field('0buyer'),'QA-group');
  assert.equal(field('q4ScopeCreepFences'),'QA-bounds');
  assert.equal(field('q1KeepServices'),'QA-draft-service');
  assert.equal(field('q3TierIdeas'),'QA-previous');
  assert.equal(field('q5DecoyAndRecurring'),'QA-history');
  await act(()=>view.unmount());
  localStorage.clear();
  history.replaceState(null,'','/#scorecard');
});

test('Menu practice is private, requires sign-off again after edits and translates untouched defaults',async()=>{
  history.replaceState(null,'','/#menu?practice=1&lang=en');
  await mount(true,library.exports.MenuIntakePage);
  await submit();
  const click=el=>act(()=>el.click());
  const tabs=container.querySelectorAll('.sv-book nav button');
  assert.equal(tabs.length,6);
  await click(tabs[2]);
  const checkbox=container.querySelector('#approve-services');
  assert.equal(checkbox.checked,false);
  await click(checkbox);
  assert.equal(checkbox.checked,true);
  const edit=container.querySelector('.sv-book footer fieldset textarea');
  await act(()=>{
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(edit),'value').set.call(edit,'QA-revised');
    edit.dispatchEvent(new window.Event('input',{bubbles:true}));
  });
  assert.equal(checkbox.checked,false);
  await click([...container.querySelectorAll('button')].find(b=>b.textContent==='Español'));
  assert.match(container.querySelector('article').textContent,/QA-revised/);
  assert.match(container.querySelector('article').textContent,/Método 1/);
  assert.doesNotMatch(container.querySelector('article').textContent,/To confirm/);
  await click(container.querySelectorAll('.sv-book nav button')[5]);
  assert.equal(container.querySelectorAll('tbody tr').length,15);
  assert.equal(localStorage.getItem('sorted_ventures_lang'),'es');
  localStorage.removeItem('sorted_ventures_lang');
  assert.deepEqual([writes,requests,localStorage.length,sessionStorage.length],[0,0,0,0]);
  history.replaceState(null,'','/#scorecard');
});

test('approved Menu skips Journey for the quoting bundle, carries scope to Systems and Pricing without overwriting answers',async()=>{
  const {OpenModule,MenuIntakePage,SystemsIntakePage,PricingIntakePage}=library.exports;
  if(root)await act(()=>root.unmount());
  root=createRoot(container);
  let destination,params;
  history.replaceState(null,'','/#menu?practice=1&lang=en');
  const render=(component,initialParams)=>act(()=>root.render(h(LanguageProvider,null,h(Practice.Provider,{value:true},
    h(OpenModule.Provider,{value:(k,p)=>{destination=k;params=p;}},h(component,{
      initialParams,onReturnHome:()=>{},onContinueToJourney:()=>{},
    }))))));
  const click=b=>act(()=>b.click());
  const button=label=>[...container.querySelectorAll('button')].find(b=>b.textContent.includes(label));
  const change=(el,value,event='input')=>act(()=>{
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,value);
    el.dispatchEvent(new window.Event(event,{bubbles:true}));
  });
  await render(MenuIntakePage,{practice:true});
  await submit();
  assert.equal(button('04 · Systems'),undefined);
  await click(container.querySelector('#approve-services'));
  assert.ok(button('03 · Journey'));
  await change(container.querySelector('.sv-book footer select'),'profit-quoting','change');
  assert.equal(button('03 · Journey'),undefined);
  await click(button('04 · Systems'));
  assert.equal(destination,'systems');
  assert.equal(params.path,'profit-quoting');
  assert.doesNotMatch(JSON.stringify(params.approvedServices),/quote|evidence|structure/);
  await render(SystemsIntakePage,params);
  assert.equal(container.querySelector('input[type=email]'),null);
  await submit();
  const first=container.querySelector('form textarea');
  await click(button('Use this scope'));
  assert.equal(first.value,'QA-12345');
  assert.match(container.querySelector('article').textContent,/Approved Menu/);
  await click(button('05 · Pricing'));
  assert.equal(destination,'pricing-engine');
  assert.ok(params.approvedServices.offers.length);
  await render(PricingIntakePage,params);
  await click(button('Use this scope'));
  assert.match(container.querySelector('label.sv-form textarea').value,/Approved Menu/);
  await change(container.querySelector('#audit_cost'),'80');
  await change(container.querySelector('#audit_coverage'),'4');
  await change(container.querySelector('#audit_markup'),'25');
  assert.match(container.querySelector('dl').textContent,/20%/);
  await change(container.querySelector('#audit_coverage'),'0');
  assert.equal(container.querySelector('#audit_coverage').getAttribute('aria-invalid'),'true');
  assert.deepEqual([writes,requests,localStorage.length,sessionStorage.length],[0,0,0,0]);
  history.replaceState(null,'','/#scorecard');
});

test('pricing intake and generation use identical approved scope, cost math and written answers on retry',async()=>{
  const {PricingIntakePage}=library.exports;
  const originalFetch=globalThis.fetch,originalWrite=services.setDoc;
  const captured=[];
  const scope={entry:'QA-entry',offers:[{name:'QA-scope',idealFor:'QA-group',benefit:'QA-value',limit:'QA-limit',assets:['QA-part'],prep:'QA-prep',extras:'QA-extra'}],
    components:[{name:'QA-part',unit:'QA-unit',delegate:'QA-team',role:'QA-internal'}],changes:{check:'QA-check',authority:'QA-approval',script:'QA-script'}};
  history.replaceState(null,'','/#pricing-engine?lang=en');
  if(root)await act(()=>root.unmount());
  root=createRoot(container);
  const set=(el,v)=>{
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,v);
    el.dispatchEvent(new window.Event('input',{bubbles:true}));
  };
  let generated;
  services.setDoc=async(_,record)=>{captured.push(record);if(captured.length===1)throw Error('offline')};
  globalThis.fetch=async(url,{body})=>{generated=JSON.parse(body).data;throw Error('unavailable')};
  try{
    await act(()=>root.render(h(LanguageProvider,null,h(PricingIntakePage,{
      initialParams:{approvedServices:scope},onReturnHome:()=>{}
    }))));
    await act(()=>{
      for(const field of container.querySelectorAll('form input:not([id^=audit_]), form textarea'))set(field,field.type==='email'?'qa@example.invalid':'QA-answer');
      for(const [k,v] of Object.entries({cost:'80',coverage:'4',markup:'25',minimum:'100',quantity:'3'}))set(container.querySelector('#audit_'+k),v);
    });
    await act(()=>[...container.querySelectorAll('button')].find(b=>b.textContent==='Use this scope').click());
    const send=()=>container.querySelector('form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
    await act(async()=>{send();send()});
    assert.equal(captured.length,1);
    assert.equal(generated,undefined);
    assert.ok(container.querySelector('form'));
    await act(async()=>{send()});
    assert.equal(captured.length,2);
    for(const k of Object.keys(generated))assert.equal(generated[k],captured[1][k]);
    assert.match(generated.q1DirectCosts,/QA-answer.*QA-scope.*80/s);
    assert.match(generated.q2TimeAndOverhead,/QA-unit/);
    assert.match(generated.q3CurrentRatesAndFloor,/20%/);
    assert.match(generated.q4ComplexityTriggers,/QA-approval/);
    assert.doesNotMatch(JSON.stringify(generated),/QA-internal/);
  } finally {
    services.setDoc=originalWrite;globalThis.fetch=originalFetch;
    await act(()=>root.unmount());root=undefined;
    localStorage.clear();sessionStorage.clear();history.replaceState(null,'','/#scorecard');
  }
});

test('early Protection practice does not transfer a contact and old Horizon referrals cannot fill the absence question',async()=>{
  if(root)await act(()=>root.unmount());
  root=createRoot(container);
  let carry;
  await act(()=>root.render(h(LanguageProvider,null,h(Practice.Provider,{value:true},h(Step0DiagnosticModal,{
    isOpen:true,onClose:()=>{},initialParams:{},onContinueToProtection:p=>{carry=p},
  })))));
  await submit();await submit();await submit();
  await act(()=>[...container.querySelectorAll('button')].find(b=>b.textContent==='Practice 07 · Protection').click());
  assert.deepEqual(carry,{practice:true});
  assert.deepEqual([writes,requests,localStorage.length,sessionStorage.length],[0,0,0,0]);
  history.replaceState(null,'','/#horizon?lang=en');
  localStorage.setItem('sorted_horizon_draft_v1_qa_example_invalid',JSON.stringify({
    email:'qa@example.invalid',fullName:'QA-owner',businessName:'QA-company',answers:{q5PeerReferralNetwork:'QA-old-referrals'},
  }));
  await act(()=>root.render(h(LanguageProvider,null,h(library.exports.HorizonIntakePage,{
    initialParams:{email:'qa@example.invalid'},onReturnHome:()=>{},
  }))));
  assert.match(container.textContent,/QA-old-referrals/);
  assert.equal(container.querySelector('#horizon-q5PeerReferralNetwork').value,'');
  localStorage.clear();sessionStorage.clear();history.replaceState(null,'','/#scorecard');
});

test('consultant workbench requires sign-off on the corrected version and keeps recorded work private',async()=>{
  if(root)await act(()=>root.unmount());
  root=createRoot(container);
  const {ConsultantReview,buildClientDeliveryEmail,buildStandaloneDeliverableHtml}=library.exports;
  const record={id:'QA-doc',submissionId:'QA-origin',status:'draft',deliverable:{}};
  const meta={businessName:'QA-business',fullName:'QA-name'};
  const result={kind:'systems',lang:'en',generatedAt:'2026-12-19',deliverable:{
    documentTitle:'QA-original',serviceStandardSummary:'QA-standard',phases:['A','B','C'].map(phaseLabel=>({phaseLabel,checklistItems:['QA-check']})),
    closeoutAndReviewTrigger:'QA-close',dayOneHireFieldGuide:['QA-helper'],
  }};
  let saved,fail=true;
  services.updateDoc=async(_,data)=>{if(fail)throw Error('offline');saved=structuredClone(data)};
  const render=(key,data,doc)=>act(()=>root.render(h(ConsultantReview,{result:data,meta,record:doc,key})));
  const click=el=>act(async()=>el.click());
  const button=text=>[...container.querySelectorAll('button')].find(b=>b.textContent===text);
  const privateSection=()=>container.querySelector('section[aria-label="Private consultant review"]');
  const type=(field,v)=>act(()=>{
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field),'value').set.call(field,v);
    field.dispatchEvent(new window.Event('input',{bubbles:true}));
  });
  try{
    await render('first',result,record);
    assert.equal(button('Release reviewed copy').disabled,true);
    assert.equal(container.querySelector('a[href^="mailto:"]'),null);
    const [notes,correction,handoff]=privateSection().querySelectorAll('textarea');
    const [verified,approved]=privateSection().querySelectorAll('input[type=checkbox]');
    await type(notes,'QA-private-clarification');
    await type(handoff,'QA-private-action');
    await click(verified);await click(approved);
    await type(correction,'QA-revised');
    assert.equal(verified.checked,false);assert.equal(approved.checked,false);
    assert.equal(button('Release reviewed copy').disabled,true);
    await click(button('Start active work'));await click(button('Pause for waiting'));
    await click(button('Save draft'));
    assert.match(privateSection().textContent,/Save failed/);
    assert.equal(correction.value,'QA-revised');
    fail=false;
    await click(button('Save draft'));
    assert.equal(saved.status,'draft');
    assert.equal(saved.deliverable.documentTitle,'QA-revised');
    assert.ok(saved.deliverable.consultantReview.activeSeconds>0);
    const spent=saved.deliverable.consultantReview.activeSeconds;
    await click(verified);await click(approved);
    await click(button('Release reviewed copy'));
    assert.equal(saved.status,'released');
    assert.equal(saved.deliverable.consultantReview.activeSeconds,spent);
    const reopened={...result,deliverable:saved.deliverable};
    await render('reopen',reopened,{...record,...saved});
    assert.equal(privateSection().querySelector('textarea').value,'QA-private-clarification');
    for(const copy of [buildClientDeliveryEmail(reopened,meta).body,buildStandaloneDeliverableHtml(reopened,meta).html,container.querySelector('a[href^="mailto:"]').href]){
      assert.doesNotMatch(copy,/QA-private|activeSeconds|consultantReview/);
    }
    await click(button('Return to draft'));
    assert.equal(saved.status,'draft');
    assert.equal(container.querySelector('a[href^="mailto:"]'),null);
    const terms={bundleName:'QA-bundle',price:'$795',includedBricks:['QA-inclusion-A','QA-inclusion-B'],rationale:'QA-reason'};
    await render('launchpad',{kind:'launchpad',generatedAt:'2026-12-19',lang:'es',deliverable:{
      documentTitle:'QA-title',executiveSnapshot:'QA-snapshot',redZoneBottlenecks:[],discoveredBuyerSegments:[],
      prescribedBundle:structuredClone(terms),immediateActions:[],triageCallQuestions:[],
    }},record);
    const fields=privateSection().querySelector('select');
    assert.doesNotMatch(fields.textContent,/price|bundle name|included bricks|rationale|parallel protection note/i);
    const snapshot=[...fields.options].find(o=>o.textContent.includes('Executive snapshot'));
    assert.ok(snapshot);
    await act(()=>{fields.value=snapshot.value;fields.dispatchEvent(new window.Event('change',{bubbles:true}))});
    const [,edit,plan]=privateSection().querySelectorAll('textarea');
    await type(edit,'QA-revised-snapshot');
    await type(plan,'QA-plan');
    await click(button('Save draft'));
    assert.deepEqual(saved.deliverable.prescribedBundle,terms);
    for(const check of privateSection().querySelectorAll('input[type=checkbox]'))await click(check);
    await click(button('Release reviewed copy'));
    assert.equal(saved.status,'released');
    assert.equal(saved.deliverable.executiveSnapshot,'QA-revised-snapshot');
    assert.deepEqual(saved.deliverable.prescribedBundle,terms);
  }finally{delete services.updateDoc;await act(()=>root.unmount());root=undefined;}
});

test('practice submits stay in memory, normal receipt survives remount without another write', async () => {
  await mount(true);
  await submit();
  assert.match(container.textContent,/Complete · Practice only/);
  await mount(true, Step0DiagnosticModal);
  await submit(); await submit(); await submit();
  assert.match(container.textContent,/Finish practice/);
  assert.deepEqual([writes,requests,localStorage.length,sessionStorage.length],[0,0,0,0]);
  await mount(false);
  await submit();
  assert.match(container.textContent,/Your answers are on file/);
  assert.deepEqual([writes,requests],[1,1]);
  const retry = [...container.querySelectorAll('button')].find(b => b.textContent === 'Retry generation');
  await act(async () => retry.click());
  assert.deepEqual([writes,requests],[1,2]);
  await mount(false);
  assert.match(container.textContent,/No need to submit again/);
  assert.equal(container.querySelector('form'),null);
  assert.deepEqual([writes,requests],[1,2]);
  await act(() => root.unmount());
  window.close();
});
