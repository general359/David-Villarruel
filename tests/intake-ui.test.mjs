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
      export { ScorecardIntakePage } from './components/ScorecardIntakePage';
      export { Step0DiagnosticModal } from './components/Step0DiagnosticModal';
      export { DeliverableViewer } from './components/DeliverableViewer';
      export { ServiceHome } from './components/ServiceHome';
      export { LanguageProvider } from './lib/i18n';`,
    resolveDir: process.cwd() + '/src',
  },
  define: {'import.meta.env': '{}'}, bundle: true, write: false,
  platform: 'node', format: 'cjs', jsx: 'automatic',
  external: ['react', 'lucide-react', 'firebase/firestore', '../lib/firebase'],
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
  if (name === 'firebase/firestore' || name === '../lib/firebase') return services;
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
