import type {GeneratedDeliverableResult} from './deliverables';
import type {Page} from './positioningDocuments';

type Report=Extract<GeneratedDeliverableResult,{kind:'horizon'|'scorecard'|'protection'}>;
export function ownerPage(result:Report):Page{
  const t=(en:string,sp:string)=>result.lang==='es'?sp:en;
  const table=(title:string,rows:string[][])=>({title,columns:[],rows});
  const step=t('Next action','Siguiente acción');
  const owner=t('Responsible','Responsable');
  if(result.kind==='protection'){
    const d=result.deliverable;
    return {title:d.documentTitle,
      intro:t('Questions for qualified advisors. This review does not confirm legal or insurance status. No referral has been sent.',
        'Preguntas para especialistas. La revisión no confirma la situación legal ni la cobertura. No se ha enviado ninguna referencia.'),
      tables:[
        table(t('Business and banking','Negocio y cuentas'),d.entityAndBankingChecklist.map(v=>['☐',v])),
        ...d.insuranceAndContractAudit.map(a=>table(a.riskArea,[[t('Open question','Duda'),a.currentGap],[step,a.immediateAction]])),
        table(t('Who to ask, if needed','A quién consultar si hace falta'),d.vipPartnerHandoffPlan.length?
          d.vipPartnerHandoffPlan.map(h=>[h.partnerNode,h.priority+' · '+h.triggerReason]):[[step,t('No request recorded.','Sin solicitud registrada.')]]),
        table(t('Before making a public claim','Antes de publicar'),[[t('Verify','Verificar'),d.marketingGateReminder]]),
      ]};
  }
  if(result.kind==='scorecard'){
    const d=result.deliverable;
    const mode=d.scorecardMode==='Solo Operator'?t('Owner-led','A cargo del dueño'):t('Team','Equipo');
    return {title:d.documentTitle,intro:mode+' · '+d.weeklyCadenceSummary,
      tables:[...d.metrics.map(m=>table(m.lens+' · '+m.metricName,[
        ...(m.definition?[[t('How to measure','Cómo medir'),m.definition]]:[]),
        [t('Source','Fuente'),m.dataSource],...(m.owner?[[owner,m.owner]]:[]),
        ...(m.cadence?[[t('When','Cuándo'),m.cadence]]:[]),
        [t('Baseline or goal','Base o meta'),m.targetBenchmark],[step,m.actionTrigger],
      ])),table(t('Records to check','Registros por revisar'),[[step,d.qboAndCpaHandoffSpec]])]};
  }
  const d=result.deliverable;
  const prior=d.referralReciprocityPrompt;
  return {title:d.documentTitle,intro:d.twelveMonthNorthStar,
    tables:[
      ...d.capacityAndHiringRoadmap.map((r,i)=>table(r.period||String(i+1),[
        [t('Signal','Señal'),r.triggerThreshold],[step,r.raiseRatesOrHireAction],[owner,r.targetRoleOrShift],
        ...(r.test?[[t('Completion check','Verificación'),r.test]]:[]),
      ])),
      ...(d.delegationCheck&&d.hiringCheck&&d.independenceTest?[table(t('Owner independence','Autonomía del negocio'),[
        [t('Ready to delegate?','¿Listo para delegar?'),d.delegationCheck],
        [t('Ready to hire?','¿Listo para contratar?'),d.hiringCheck],
        [t('Test an absence','Probar una ausencia'),d.independenceTest],
      ])]:[]),
      ...(d.alumniVipPartnerAccess.length?[table(t('Specialist questions','Preguntas para especialistas'),d.alumniVipPartnerAccess.map(v=>['☐',v]))]:[]),
      ...(prior?[table(prior.headline,[[t('Optional','Opcional'),prior.introMessageTemplate],...prior.idealPeers.map(v=>['·',v])])]:[
        table(t('Optional introduction','Presentación opcional'),[[t('Ask permission first','Primero pide permiso'),
          t('Would an introduction to Sorted Ventures be useful? I can share their contact details if you want to reach out.',
            '¿Te serviría una presentación a Sorted Ventures? Si te interesa, puedo darte sus datos para que los contactes.')]]),
      ]),
    ]};
}

export function ownerText(page:Page){
  return [page.title,page.intro,...page.tables.map(tb=>[tb.title,...tb.rows.map(r=>r.join(' · '))].join('\n'))].join('\n\n');
}
