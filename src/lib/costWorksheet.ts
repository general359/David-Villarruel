type Notes=Record<string,string>;
export const costLabels={
  item:['Service or component','Servicio o componente'],
  period:['Period reviewed','Período revisado'],
  sales:['Sales in that period','Ventas del período'],
  count:['Orders in that period','Pedidos del período'],
  sourceUnit:['Cost unit','Unidad de costo'],
  billUnit:['Billing unit','Unidad de cobro'],
  cost:['Direct cost per cost unit','Costo directo por unidad de costo'],
  coverage:['Billable units per cost unit','Unidades de cobro por unidad de costo'],
  markup:['Markup on direct cost (%)','Recargo sobre costo directo (%)'],
  minimum:['Minimum charge','Cobro mínimo'],
  quantity:['Billable quantity','Cantidad facturable'],
  compare:['What buyers compare and extras to disclose','Qué comparan los clientes y qué extras se deben aclarar'],
};
export const catalogLabels=[
  ['Minimum or service call','Mínimo o visita'],
  ['Standard work','Trabajo estándar'],
  ['Technical work','Trabajo técnico'],
  ['Complex work','Trabajo complejo'],
  ['Assembly or crew block','Paquete o bloque de equipo'],
  ['Exception and authorizer','Excepción y responsable'],
  ['Separate add-ons','Extras por separado'],
];
export function priceAudit(values:Notes,es:boolean) {
  const lang=es?1:0;
  const t=(en:string,sp:string)=>es?sp:en;
  const read=(key:string)=>(values['audit_'+key]||'').trim();
  const invalid:string[]=[];
  const number=(k:string,positive=false)=>{
    const v=read(k);
    if(!v)return;
    const n=Number(v);
    if(!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v)||!Number.isFinite(n)||n>Number.MAX_SAFE_INTEGER||
      (positive&&n<=0)||(k==='count'&&!Number.isInteger(n))){
      invalid.push(k);return;
    }
    return n;
  };
  const cost=number('cost',true),coverage=number('coverage',true),markup=number('markup');
  const min=number('minimum'),qty=number('quantity',true),sales=number('sales'),count=number('count');
  const unitCost=cost&&coverage?cost/coverage:undefined;
  const unitSell=unitCost&&markup!==undefined?unitCost*(1+markup/100):undefined;
  const crossover=unitSell&&min!==undefined?min/unitSell:undefined;
  const total=unitSell&&qty&&min!==undefined?Math.max(min,unitSell*qty):undefined;
  const fmt=(n?:number)=>n===undefined?t('To confirm','Por confirmar'):n===0?'0':
    n<0.0001||n>=1e12?n.toExponential(5):String(Number(n.toFixed(4)));
  const results=[
    [t('Direct unit cost = cost ÷ coverage','Costo unitario = costo ÷ rendimiento'),fmt(unitCost)],
    [t('Unit sale = unit cost × (1 + markup ÷ 100)','Venta unitaria = costo unitario × (1 + recargo ÷ 100)'),fmt(unitSell)],
    [t('Gross margin = (sale − cost) ÷ sale','Margen bruto = (venta − costo) ÷ venta'),unitSell&&unitCost?fmt(100*(unitSell-unitCost)/unitSell)+'%':fmt()],
    [t('Crossover quantity = minimum ÷ unit sale','Cantidad de cruce = mínimo ÷ venta unitaria'),fmt(crossover)],
    [t('Base quote = higher of minimum or quantity × unit sale','Base = mayor entre mínimo y cantidad × venta unitaria'),fmt(total)],
    [t('Average sale = sales ÷ orders','Venta media = ventas ÷ pedidos'),fmt(count&&sales!==undefined?sales/count:undefined)],
  ];
  const inputs=Object.entries(costLabels).filter(([k])=>read(k)).map(([k,l])=>[l[lang],read(k)]);
  const catalog=catalogLabels.map((label,i)=>[label[lang],read('row'+i)]).filter(r=>r[1]);
  const pack=(pairs:string[][])=>pairs.map(r=>r.join(' · ')).join('\n');
  const details=pack(inputs);
  const math=inputs.length?pack(results):'';
  const items=pack(catalog);
  return {invalid,results,inputs,catalog,notes:[details,'',math,items,'']};
}
