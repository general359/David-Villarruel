import { useState, type ReactNode } from 'react';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { SITE_CONFIG } from '../config/siteConfig';
import { getSortedContent } from '../data/getSortedContent';

export function ReturningClientRequest() {
  const {lang} = useLanguage();
  const es = lang === 'es';
  const services = getSortedContent(lang).spiralBricks;
  const [service, setService] = useState('');
  const chosen = services.find(item => item.id === service);
  const subject = (es ? 'Cliente anterior · Solicitud de servicio' : 'Returning client · Service request') +
    (chosen ? ' · ' + chosen.title : '');
  const body = es ? 'Ya trabajé con Sorted Ventures. Quisiera solicitar un servicio individual de $250. ¿Me envían el enlace y los próximos pasos?'
    : 'I’ve worked with Sorted Ventures before. I’d like to request one $250 service. Please send the intake link and next steps.';
  return <div className="min-w-0 w-full md:max-w-sm space-y-2">
    <label className="block text-sm font-semibold" htmlFor="returning-service">
      {es ? '¿Ya eres cliente? Elige un servicio' : 'Returning client? Choose a service'}
    </label>
    <select id="returning-service" className="block bg-white border border-hairline w-full p-2 text-base"
      value={service} onChange={e=>setService(e.target.value)}>
      <option value="">{es ? 'Necesito ayuda para elegir' : 'Help me choose'}</option>
      {services.map(item=><option value={item.id} key={item.id}>{item.title}</option>)}
    </select>
    {chosen && <p aria-live="polite" className="text-sm">{chosen.problemSolved}</p>}
    {import.meta.env.MODE === 'review'
      ? <p className="text-sm">{es ? 'Las solicitudes por correo están desactivadas en esta vista.' : 'Email requests are disabled in this preview.'}</p>
      : <><a href={'mailto:'+SITE_CONFIG.contactEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}
      className="inline-block text-sm font-semibold underline underline-offset-4 text-burnt-hover">
      {es ? 'Solicitar por correo' : 'Request by email'} · {SITE_CONFIG.contactEmail}
    </a>
    <p className="text-xs text-slate-muted">{es ? 'Se abre tu correo. Confirmaremos el alcance y el pago por separado.'
      : 'Opens your email app. We’ll confirm scope and payment separately.'}</p></>}
  </div>;
}

// This is a routing choice for the testing site, never proof of payment or access.
export function ModuleEntry({children,practice}:{children:ReactNode;practice:boolean}) {
  const {lang}=useLanguage();
  const es=lang==='es';
  const [returning,setReturning]=useState(()=>history.state?.moduleEntry===location.hash ||
    (history.state?.receiptRoute===location.hash && !!history.state?.receipt));
  if(practice || returning) return <>{children}</>;
  return <main className="bg-bone text-slate-ink min-h-screen px-5 py-12">
    <div className="max-w-xl mx-auto">
      <header className="flex items-center justify-between gap-4 flex-wrap pb-6 border-b border-hairline">
        <a href="#home" className="font-display font-bold">SORTED VENTURES</a><LanguageToggle/>
      </header>
      <h1 className="mt-8 font-display text-3xl font-bold">{es?'¿Es tu primera vez aquí?':'New to Sorted Ventures?'}</h1>
      <p className="my-4">{es?'Los clientes nuevos comienzan con Launchpad. Por $195 revisamos tus respuestas y te entregamos un plan de una página y una llamada de 30 minutos para decidir qué resolver primero.'
        :'New clients start with Launchpad. For $195, we review your answers and give you a one-page plan and a 30-minute call to decide what to fix first.'}</p>
      <a className="inline-block bg-slate-ink text-white py-3 px-5 font-semibold" href={'#launchpad?lang='+lang}>
        {es?'Iniciar Launchpad · $195':'Start Launchpad · $195'}</a>
      <section className="mt-8 p-6 bg-paper border border-hairline space-y-3">
        <h2 className="font-display font-bold text-xl">{es?'¿Ya eres cliente?':'Returning client?'}</h2>
        <p>{es?'Continúa con el formulario de tu paquete o de tu servicio individual de $250. Abrir el formulario no genera un cargo.'
          :'Continue to your bundle or individual $250 service questionnaire. Opening it won’t charge you.'}</p>
        <button type="button" className="underline font-semibold text-burnt-hover py-2" onClick={()=>{
          try {history.replaceState({...history.state,moduleEntry:location.hash},'');} catch { /* Continue in memory. */ }
          setReturning(true);
        }}>{es?'Ya soy cliente · Abrir formulario':'I’m a returning client · Open questionnaire'}</button>
      </section>
    </div>
  </main>;
}
