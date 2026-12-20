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
