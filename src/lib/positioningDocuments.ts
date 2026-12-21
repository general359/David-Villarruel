import { scopeKeys, scopeLabels, type Workbook } from './positioning';

type Table = { title: string; columns: string[]; rows: string[][] };
export type Page = { title: string; intro: string; tables: Table[] };
export function decisions(es: boolean) {
  return es ? ['Aceptar', 'Aclarar', 'Consultar al responsable', 'Rechazar'] : ['Accept', 'Clarify', 'Escalate', 'Decline'];
}
export function trackerColumns(es: boolean) {
  return es ? ['Tipo de cliente', 'Motivo', 'Decisión', '¿Cotización?', '¿Aceptó?', 'Motivo de pérdida', '¿Se confirmó la idea?']
    : ['Buyer type', 'Reason', 'Decision', 'Quoted?', 'Accepted?', 'Loss reason', 'Hypothesis held?'];
}

export function positioningPages(w: Workbook, es: boolean): Page[] {
  const t = (en: string, sp: string) => es ? sp : en;
  const q = es ? 'P' : 'Q';
  const roles = es ? ['Principal','Secundario','Ocasional'] : ['Primary','Secondary','Occasional'];
  const table = (title: string, columns: string[], rows: string[][]): Table => ({ title, columns, rows });
  const pairs = (title: string, rows: string[][]) => table(title, [], rows);
  const page = (title: string, intro: string, ...tables: Table[]): Page => ({ title, intro, tables });
  const label = (i: number) => roles[i] + ' · ' + w.buyers[i].name;
  const d = w.difference, m = w.messages, s = w.scripts, a = w.alternatives;
  const unknown = t('Not specified. Confirm with the owner.', 'Sin definir. Consulta con el dueño.');
  const routes = decisions(es);
  const evidence = w.experience.split(/\n(?:Evidence checked by owner|Evidencia revisada por el dueño) · /)[1];
  const signals = es ? ['Pregunta','Encaja','Por aclarar','Límite a revisar','Próximo paso']
    : ['Ask','Good fit','Clarify','Stop and check','Next action'];
  return [
    page(t('Customer strategy','Estrategia de clientes'), w.focus,
      pairs(t('Direction','Dirección'), [
        [t('Current work','Trabajo actual'), w.current],
        [t('Owner’s vision','Visión del dueño')+' · '+q+'1', w.vision],
      ]),
      ...w.buyers.map((b,i) => {
        const source = w.sources[i];
        return pairs(label(i), [
          [t('Why this priority','Por qué priorizarlo'),b.reason],
          [t('Payer','Quién paga')+' · '+q+'3',source.payer],
          [t('What prompts a call','Qué motiva la consulta')+' · '+q+'3',source.trigger],
          [t('Requests / approves','Solicita / aprueba'), b.requester+' / '+b.approver],
          [t('Uses / evaluates','Usa / evalúa'), b.user+' / '+b.evaluator],
          [t('Owner’s account','Según el dueño')+' · '+q+'3',source.fit],
          [t('Revenue potential','Ingresos posibles'),b.revenue],
          [t('Margin to check in Pricing','Margen por revisar en Precios'),b.margin],
          [t('Payment reliability','Puntualidad de pago'),b.reliability],
          [t('Delivery difficulty','Dificultad operativa'),b.difficulty],
          [t('Repeat business','Recurrencia'),b.repeat],
          [t('Owner preference','Preferencia del dueño'),b.preference],
        ]);
      })),
    page(t('Needs and value map','Mapa de necesidades y valor'),
      t('The quotes come from your answers. Test each interpretation with that buyer before using it in a pitch.',
        'Las citas provienen de tus respuestas. Confirma cada interpretación con ese cliente antes de usarla en ventas.'),
      ...w.buyers.map((b,i) => pairs(label(i), [
        [t('Owner reported','Según el dueño')+' · '+q+b.needSource.slice(1), '“'+b.needQuote+'”'],
        [t('Objective','Objetivo'),b.objective], [t('Practical need','Necesidad práctica'),b.task],
        [t('Emotional concern','Preocupación emocional'),b.worry], [t('Financial concern','Riesgo económico'),b.cost],
        [t('Desired result','Resultado deseado'),b.outcome], [t('Proposed solution','Solución propuesta'),b.solution],
        [t('Assumption to test','Supuesto por validar'),b.verify],
      ]))),
    page(t('Competitive positioning','Posicionamiento competitivo'),m.sentence,
      pairs(t('Signature standard','Estándar del servicio'),[
        [t('Owner reported','Según el dueño')+' · '+q+'6','“'+d.quote+'”'],
        [t('What we do differently','Qué hacemos diferente'),d.action],
        [t('Why it matters','Por qué importa'),d.value],
        [t('How we repeat it','Cómo lo repetimos'),d.routine],
        [t('What a buyer can verify','Qué puede comprobar el cliente'),d.proof],
        evidence ? [t('Experience checked by the owner','Experiencia revisada por el dueño'), evidence]
          : [t('Needs validation','Pendiente de validar'),t('Check a completed job or a customer review before publishing this claim.', 'Revisa un trabajo terminado o una reseña antes de publicar esta afirmación.')],
      ]),
      pairs(t('Why buyers might choose another option','Por qué elegirían otra opción'),[
        [t('Another provider','Otro proveedor'),a.competitor], [t('Lower-cost offer','Oferta más barata'),a.budget],
        [t('In-house team','Equipo interno'),a.internal], [t('Do it themselves','Hacerlo por su cuenta'),a.diy],
        [t('Wait','Esperar'),a.delay], [t('Do nothing','No hacer nada'),a.inaction],
      ])),
    page(t('Messaging toolkit','Mensajes para el negocio'),
      t('Review claims against your current capabilities before publishing.','Revisa lo que puedes ofrecer hoy antes de publicar.'),
      pairs(t('Drafts to adapt','Borradores para adaptar'),[
        [t('One sentence','En una frase'),m.sentence], [t('30-second introduction','Presentación de 30 segundos'),m.introduction],
        [t('Website headline','Titular web'),m.headline], [t('Website copy','Texto web'),m.paragraph],
        [t('Social profile','Perfil social'),m.social], [t('Referral introduction','Mensaje de recomendación'),m.referral],
      ]),pairs(t('By buyer','Por cliente'),w.buyers.map((b,i) => [label(i),b.message]))),
    page(t('Qualification playbook','Guía para evaluar consultas'),
      t('Confirm scope and decision authority with the owner before using the call sheet.','Confirma el alcance y los límites de autoridad con el dueño antes de usar la hoja de llamadas.'),
      pairs(t('What the owner reported','Según el dueño'),[
        [t('Scope','Alcance')+' · '+q+'2',w.scopeAnswer],
        [t('Situations to clarify','Situaciones por aclarar')+' · '+q+'7',w.screeningAnswer],
      ]),
      pairs(t('Proposed service boundaries','Límites propuestos'),scopeKeys.map((key,i)=>[scopeLabels(es)[i],w.scope[key].join(' · ') || unknown])),
      // The remaining tables form the standalone employee sheet.
      pairs(t('Phone sheet','Hoja de llamadas'),[
        [t('Priority buyer','Cliente principal'),w.buyers[0].name],
        [t('Opening','Inicio'),s.open],
        [t('Decision authority','Quién decide'),w.authority],
        [t('Owner approval / date','Aprobación del dueño / fecha'),'__________________________'],
      ]),
      table(t('Five questions','Cinco preguntas'),signals,w.screening.map(r => [r.question,r.fit,r.clarify,r.stop,r.action])),
      table(t('Choose one next step','Elige el próximo paso'),es ? ['Decisión','Cuándo','Qué decir'] : ['Decision','When','What to say'],[
        [routes[0],t('Fits approved scope','Dentro del alcance aprobado'),s.accept],
        [routes[1],t('A detail is missing','Falta un dato'),s.clarify],
        [routes[2],t('An exception needs approval','Excepción por autorizar'),s.escalate],
        [routes[3],t('Only a confirmed, owner-approved exclusion','Solo por exclusión confirmada y aprobada'),s.decline],
      ])),
    page(t('Ten-inquiry worksheet','Registro de diez consultas'),w.validation,
      table(t('Next ten inquiries','Próximas diez consultas'),['#',...trackerColumns(es)],
        Array.from({length:10},(_,i)=>[String(i+1),...Array<string>(7).fill('')])),
      pairs(t('Review after ten','Revisión después de diez'),[
        [t('Compare','Compara'),t('Which buyer types requested quotes and accepted? Separate pending decisions from losses.', '¿Quién pidió cotización y aceptó? Separa las decisiones pendientes de las pérdidas.')],
        [t('Decide','Decide'),t('Review lost opportunities and exceptions. Keep, revise or retire one assumption, then try it on the next ten inquiries.', 'Revisa pérdidas y excepciones. Conserva, ajusta o descarta un supuesto y pruébalo en las próximas diez consultas.')],
      ])),
  ];
}

export function phoneSheet(pages: Page[], es: boolean): Page {
  return { title: es ? 'Hoja de llamadas' : 'Employee call sheet',
    intro: es ? 'Si falta un dato, pregunta. Si el límite no está aprobado, consulta al responsable. No rechaces por contar señales.'
      : 'Ask about missing details. Escalate unapproved limits. Never decline by counting warning signs.',
    tables: pages[4].tables.slice(2) };
}

export function positioningEmail(w: Workbook, es: boolean) {
  const pages = positioningPages(w, es);
  return pages.map((p,i)=>[
    (i+1)+'. '+p.title,p.intro,
    ...p.tables.flatMap((t,j) => [
      t.title, t.columns.length ? t.columns.join(' | ') : '',
      ...(i===5 && j===0 ? [es ? 'Repite esta fila para diez consultas.' : 'Use these columns for ten inquiries.'] :
        t.rows.map(row=>row.join(' · '))),
    ]),
  ].filter(Boolean).join('\n')).join('\n\n');
}

const escape = (v: string) => v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function positioningHtml(w: Workbook, es: boolean, business: string, preview: boolean, only?: number | 'phone') {
  const pages = positioningPages(w,es);
  const selected = only === 'phone' ? [phoneSheet(pages,es)] : only === undefined ? pages : [pages[only]];
  const name = only === undefined ? (es ? 'Guía de posicionamiento' : 'Positioning workbook') : selected[0].title;
  const html = pagesHtml(selected,name,es,business,preview,only==='phone');
  return {html,filename:'positioning-'+(only===undefined?'workbook':only==='phone'?'call-sheet':String(only+1))+'.html'};
}

export function pagesHtml(selected: Page[], name: string, es: boolean, business: string, preview: boolean, phone=false) {
  const html = `<!doctype html><html lang="${es?'es':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(name)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f1ea;color:#273137;font:15px/1.42 system-ui,sans-serif}
article{max-width:960px;margin:24px auto;padding:30px;background:#fffefa}
h1{font-size:26px;line-height:1.2;margin:8px 0}h2,small{font:600 13px/1.4 system-ui;color:#993e19;letter-spacing:.04em}
h2{margin:20px 0 6px;break-after:avoid}p{margin:8px 0}div{overflow:auto}
table{width:100%;border-collapse:collapse;font-size:14px}th,td{padding:8px;text-align:left;vertical-align:top;border:1px solid #cfcac1;overflow-wrap:anywhere;white-space:pre-line}
th{background:#f4f1ea}tbody th{width:26%}table.multi{min-width:640px}table.multi tbody th{width:auto}
tr{break-inside:avoid}tr.log{height:42px}
@media(max-width:680px){article{margin:0;padding:16px}}
@media print{body{background:white}article{padding:0;margin:0;break-before:page}article:first-child{break-before:auto}
div{overflow:visible}table.multi{min-width:0;table-layout:fixed}table,body{font-size:10pt}th,td{padding:4px}
h2{margin:10px 0 4px}h1{font-size:18pt}body.phone{font-size:9pt}body.phone table{font-size:9pt;line-height:1.2}
tr.log{height:48px}.log th:first-child,thead th:first-child:nth-last-child(8){width:5%}}
</style></head><body class="${phone?'phone':''}">${selected.map(p=>`<article>
<small>SORTED VENTURES · ${escape(business)}${preview?(es?' · Borrador para revisión':' · Draft for review'):''}</small>
<h1>${escape(p.title)}</h1><p>${escape(p.intro)}</p>
${p.tables.map(t=>`<h2>${escape(t.title)}</h2><div><table class="${t.columns.length?'multi':''}">
${t.columns.length?`<thead><tr>${t.columns.map(h=>`<th>${escape(h)}</th>`).join('')}</tr></thead>`:''}
<tbody>${t.rows.map(r=>`<tr class="${r.length===8?'log':''}"><th>${escape(r[0])}</th>${r.slice(1).map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')}
</article>`).join('')}</body></html>`;
  return html;
}
