import {pagesHtml,type Page} from './positioningDocuments';
import type {MenuBook} from './menu';

export const buyerPage=2;
export function menuPages({input:d,plan:p}:MenuBook,es:boolean):Page[] {
  const t=(en:string,sp:string)=>es?sp:en;
  const open=t('Check with the owner','Consultar con el dueño');
  const table=(title:string,rows:string[][],columns:string[]=[])=>({title,rows,columns});
  const service=t('Service','Servicio');
  const included=t('Included','Incluye');
  const limits=t('Access and limits','Acceso y límites');
  const prep=t('What to prepare','Qué preparar');
  const extras=t('Needs separate approval','Requiere aprobación aparte');
  const start=t('How to start','Cómo empezar');
  const trialColumns=['#',t('Need','Necesidad'),service,t('Fit?','¿Encaja?'),t('Extra','Extra'),t('Decision','Decisión'),t('Why','Motivo'),t('Revision','Cambio')];
  const trial=(title:string,n:number)=>table(title,Array.from({length:n},(_,i)=>[String(i+1),...Array(7).fill('')]),trialColumns);
  return [
    {title:t('What you do today','Qué haces hoy'),
      intro:t('Owner copy · Check the methods against real requests. Identify the missing pieces before making promises.',
        'Para el dueño · Compara los métodos con solicitudes reales. Revisa lo que falta antes de prometerlo.'),
      tables:[...d.buyers.map((b,i)=>table(b.buyer,[
        [t('Problem','Problema'),b.need],[t('Desired result','Resultado deseado'),b.outcome],
        [t('Evidence','Evidencia'),[b.source,b.evidence].filter(Boolean).join(' · ')||open],
        [t('Method','Método'),b.method],[t('Follow-up','Seguimiento'),b.upkeep||open],
        [t('Reusable work','Trabajo reutilizable'),p.assets.filter(a=>a.buyerId===String(i+1)).map(a=>a.name+' — '+a.quote).join('\n')],
      ])),table(t('Inventory','Inventario'),[
        [t('Services','Servicios'),d.services],[t('Available now','Ya disponible'),d.resources||open],
        [t('Still to create','Pendiente de crear'),d.missing||open],
      ])]},
    {title:t('Service decisions','Decisiones de servicio'),
      intro:t('Owner copy · Check past sales, customer fit and delivery effort before changing or retiring work. Record the reason for each decision.',
        'Para el dueño · Revisa ventas, tipo de cliente y esfuerzo antes de cambiar o retirar un servicio. Anota los motivos.'),
      tables:[table(t('Scope','Alcance'),[
        [t('Why this structure','Por qué esta estructura'),p.structure],[limits,d.limits],
        [t('Exceptions to check','Excepciones por revisar'),d.exceptions||'—'],
        [t('Other businesses','Otras empresas'),p.commercial||'—'],[t('Recurring work','Trabajo recurrente'),p.recurring||'—'],
      ]),table(t('Decisions to verify','Decisiones por verificar'),p.review.length?p.review.map(r=>[r.request,r.action,r.reason,r.verify]):[['—','—','—','—']],
        [t('Request','Solicitud'),t('Proposal','Propuesta'),t('Reason','Motivo'),t('Check','Verificar')])]},
    // Customer surface. Never include intake, source quotes, strategy or staff fields.
    {title:t('Service menu','Menú de servicios'),intro:start+' · '+p.entry,
      tables:p.offers.map(o=>table(o.name,[
        [t('For','Para'),o.idealFor],[t('Goal','Objetivo'),o.benefit],[included,o.assets.join(' · ')],
        [prep,o.prep],[limits,o.limit],[extras,o.extras],
      ]))},
    {title:t('Handling an inquiry','Atender una consulta'),
      intro:t('Team copy · Ask what the customer needs, compare the options and confirm the scope in writing. Pause work outside that scope.',
        'Para el equipo · Pregunta qué necesita el cliente, compara opciones y confirma el alcance por escrito. Pausa el trabajo adicional.'),
      tables:[table(start,[[t('First step','Primer paso'),p.entry]]),
        table(t('Match the request','Elige según la solicitud'),p.offers.map(o=>[o.idealFor,o.name,o.assets.join(' · '),o.prep,o.limit,o.extras]),
          [t('Customer','Cliente'),service,included,prep,limits,extras]),
        table(t('Change request','Cambio de alcance'),[[t('Check first','Revisar'),p.changes.check],[t('Who decides','Quién decide'),p.changes.authority],
          [t('What to say','Qué decir'),p.changes.script]])]},
    {title:t('Work to delegate','Trabajo para delegar'),
      intro:t('Team copy · Confirm who can complete each part and how to measure it. Check costs separately in Pricing.',
        'Para el equipo · Confirma quién puede hacer cada parte y cómo medirla. Revisa costos aparte en Precios.'),
      tables:[table(t('Service components','Componentes de servicio'),p.assets.map(a=>[a.name,a.role,a.delegate,a.unit,
        p.offers.filter(o=>o.assets.includes(a.name)).map(o=>o.name).join(' · ')||open]),
        [t('Component','Componente'),t('Purpose','Propósito'),t('Responsible','Responsable'),t('Unit or complexity','Unidad o complejidad'),service])]},
    {title:t('Test the menu','Prueba el menú'),
      intro:t('Owner copy · Use anonymous references. Compare up to five past opportunities if available. Log the next ten inquiries. Review mismatches and revise unclear scope. A small sample cannot prove results.',
        'Para el dueño · Usa referencias anónimas. Compara hasta cinco oportunidades previas si las hay. Registra las diez consultas siguientes. Revisa diferencias y aclara límites. Una muestra pequeña no demuestra resultados.'),
      tables:[trial(t('Past opportunities','Oportunidades anteriores'),5),trial(t('Next inquiries','Próximas consultas'),10)]},
  ];
}
export function menuHtml(book:MenuBook,es:boolean,business:string,draft:boolean,only?:number) {
  const pages=menuPages(book,es);
  const selected=only===undefined?pages:[pages[only]];
  const title=only===undefined?(es?'Guía privada de servicios':'Private service workbook'):selected[0].title;
  return {html:pagesHtml(selected,title,es,business,draft,only===buyerPage),
    filename:'menu-'+(only===undefined?'private':only===buyerPage?'customer':only+1)+(draft?'-draft':'')+'.html'};
}
export function menuEmail(book:MenuBook,es:boolean,approved:boolean,customerOnly=false) {
  const pages=menuPages(book,es);
  return [!customerOnly&&(es?'Copia privada del dueño':'Private owner copy'),
    !approved&&(es?'Borrador para revisión':'Draft for review'),
    ...(customerOnly?[pages[buyerPage]]:pages).map(p=>[p.title,p.intro,...p.tables.flatMap(tb=>[
      tb.title,tb.columns.join(' | '),...tb.rows.map(r=>r.join(' · ')),
    ])].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n');
}
