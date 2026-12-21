import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const html = readFileSync('dist-review/index.html','utf8');
const script = html.match(/src="(\/assets\/[^"]+\.js)"/)[1];
const js = readFileSync('dist-review'+script,'utf8');

test('the private build excludes Firebase credentials and configured integrations',()=>{
  const config=JSON.parse(readFileSync('firebase-applet-config.json','utf8'));
  for(const value of [config.apiKey, config.projectId, config.appId,'forbidden.invalid']) {
    assert.ok(value && !js.includes(value),'Live configuration in review build');
  }
});

for (const es of [false,true]) {
  test('private preview routes and forms · '+(es?'es':'en'),async()=>{
    const {window:w}=new JSDOM(html,{
      url:'http://localhost/?lang='+(es?'es':'en'),runScripts:'outside-only',pretendToBeVisual:true,
    });
    const requests=[],errors=[];
    w.addEventListener('error',e=>errors.push(e.message));
    w.fetch=async url=>{ requests.push(url);throw Error('No network'); };
    w.XMLHttpRequest.prototype.send=()=>{ requests.push('xhr');throw Error('No network'); };
    w.scrollTo=w.HTMLElement.prototype.scrollIntoView=w.HTMLElement.prototype.scrollTo=()=>{};
    w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
    w.ResizeObserver=w.IntersectionObserver=class {observe(){} unobserve(){} disconnect(){}};
    Object.assign(w,{TextEncoder,TextDecoder,Response,Request,Headers,ReadableStream});
    const wait=()=>new Promise(r=>setTimeout(r,60));
    try {
      w.eval(js);
      await wait();
      const page=()=>w.document.body.textContent;
      assert.match(page(),es?/Vista privada/:/Private preview/);
      for(const route of ['pricing','launchpad','menu?practice=0','positioning','journey','systems','pricing-engine','connecting','protection','scorecard','horizon','admin']){
        w.location.hash=route;
        await wait();
        assert.deepEqual(errors,[],route);
        assert.ok(!w.document.querySelector('a[href^="mailto:"]'),route);
        if(route==='pricing')assert.match(page(),/195/);
        else if(route==='admin')assert.match(page(),es?/Laboratorio Gratuito de Pruebas/:/Free Owner Test Sandbox/);
        else assert.match(page(),es?/Práctica privada/:/Private practice/,route);
      }
      assert.deepEqual(requests,[]);
      assert.ok(!Object.keys(w.localStorage).some(k=>k.includes('draft')));
      assert.equal(w.sessionStorage.length,0);
    } finally {w.close();}
  });
}
