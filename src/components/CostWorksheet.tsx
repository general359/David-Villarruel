import {printFile,saveFile} from '../lib/print';
import {pagesHtml} from '../lib/positioningDocuments';
import {catalogLabels,costLabels,priceAudit} from '../lib/costWorksheet';
type Props={es:boolean;values:Record<string,string>;edit:(k:string,v:string)=>void};
export function CostWorksheet({es,values,edit}:Props){
  const lang=es?1:0;
  const t=(en:string,sp:string)=>es?sp:en;
  const {invalid,results,inputs,catalog}=priceAudit(values,es);
  const worksheet=()=>{
    const title=t('Service cost review','Revisión de costos');
    const page={title,intro:t('Private working figures. Check overhead and tax separately.','Cálculos privados. Revisa gastos generales e impuestos aparte.'),
      tables:[{title:t('Assumptions','Supuestos'),columns:[],rows:inputs},
        {title:t('Catalog','Catálogo'),columns:[],rows:catalog},
        {title:t('Calculation','Cálculo'),columns:[],rows:results}]};
    return pagesHtml([page],title,es,'',true);
  };
  const field=(key:string,label?:string)=>{
    const name='audit_'+key;
    const numeric=['sales','count','cost','coverage','markup','minimum','quantity'].includes(key);
    return <label key={key}>{label||costLabels[key as keyof typeof costLabels][lang]}
      <input id={name} value={values[name]||''} inputMode={numeric?'decimal':'text'} onChange={e=>edit(name,e.target.value)}
        aria-invalid={invalid.includes(key)} maxLength={numeric?16:180}/>
      {invalid.includes(key)&&<span className="sv-error">{t('Check this number. Use a decimal point and no currency symbol.','Revisa la cifra. Usa punto decimal y omite el símbolo de moneda.')}</span>}
    </label>;
  };
  return <details className="sv-form border border-hairline bg-paper p-5" open={invalid.length?true:undefined}>
    <summary>{t('Optional · check one service and its catalog','Opcional · revisar un servicio y su catálogo')}</summary>
    <p className="sv-hint">{t('These details travel with your answers. Use one currency, no thousands separators and a decimal point. Leave unknowns blank. Enter zero for no markup or no minimum.',
      'Estos datos acompañan tus respuestas. Usa una moneda, sin separador de miles y con punto decimal. Deja dudas en blanco. Escribe cero si no hay recargo o mínimo.')}</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <h3 className="col-span-full font-bold">{t('1 · Compare sales with frequency','1 · Comparar ventas y frecuencia')}</h3>
      {['item','period','sales','count'].map(k=>field(k))}
      <p className="col-span-full">{t('Frequent work with high sales may be a core service. Check smaller repeat work as an add-on, large occasional work as an assembly, and rare low-sales items for overlap. Confirm each decision.',
        'Revisa ventas altas y frecuentes como servicio base, trabajos pequeños y frecuentes como extras, pedidos grandes ocasionales como paquetes y posibles duplicados entre los menos vendidos. Confirma cada decisión.')}</p>
      <h3 className="col-span-full font-bold">{t('2 · Match units and effort','2 · Relacionar unidades y esfuerzo')}</h3>
      <p className="col-span-full">{t('Include direct labor and materials. Use 1 for coverage when units match. Use positive costs and coverage.','Incluye materiales y mano de obra directa. Si las unidades coinciden, usa 1 de rendimiento. Usa costos y rendimiento positivos.')}</p>
      {['sourceUnit','billUnit','cost','coverage','markup'].map(k=>field(k))}
      <h3 className="col-span-full font-bold">{t('3 · Six possible roles plus extras','3 · Seis funciones posibles y extras')}</h3>
      <p className="col-span-full">{t('Fill only the roles that fit. More effort or risk can change the price. The quality standard stays the same.',
        'Completa solo lo que aplica. El esfuerzo o el riesgo puede cambiar el precio. La calidad se mantiene.')}</p>
      {catalogLabels.map((l,i)=>field('row'+i,l[lang]))}
      <h3 className="col-span-full font-bold">{t('4 · Compare the minimum with the unit total','4 · Comparar el mínimo y el total por unidades')}</h3>
      {field('minimum')}{field('quantity')}
      <div className="col-span-full sv-book p-4">
        <dl aria-live="polite">{results.map(([label,v])=><div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}</dl>
        <p>{t('Working figures before extras and tax. Gross margin excludes overhead. Check that the base covers it. Figures are rounded for display only.',
          'Cálculos antes de extras e impuestos. El margen bruto excluye gastos generales. Verifica que la base los cubra. Las cifras solo se redondean en pantalla.')}</p>
      </div>
      <h3 className="col-span-full font-bold">{t('5 · Explain what changes the price','5 · Explicar qué cambia el precio')}</h3>
      {field('compare')}
    </div>
    <div className="flex gap-3 mt-4 flex-wrap">
      <button type="button" className="sv-border" disabled={!!invalid.length} onClick={()=>saveFile('service-costs.html',worksheet())}>
        {t('Download calculations','Descargar cálculos')}</button>
      <button type="button" className="sv-border" disabled={!!invalid.length} onClick={()=>printFile(worksheet())}>{t('Print','Imprimir')}</button>
    </div>
  </details>;
}
