export const stages=[
  ['Choose later','Decidir después'],
  ['Establish a baseline','Establecer una base'],
  ['Manage a growing workload','Gestionar más trabajo'],
  ['Compare services or customers','Comparar servicios o clientes'],
];
export const measures=[
  ['Survival · cash collected and fixed costs','Continuidad · cobros y costos fijos'],
  ['Capacity · backlog, delays and overruns','Capacidad · carga, retrasos y excesos de costo'],
  ['Service mix · margin or conversion by service','Servicios · margen o conversión por servicio'],
  ['Temporary check · a current problem and when to stop tracking it','Revisión temporal · un problema actual y cuándo dejar de medirlo'],
];
export function scoreNotes(a:Record<string,string>,es:boolean) {
  const lang=es?1:0;
  const focus=measures.filter((_,i)=>a['measure'+i]==='yes').map(row=>row[lang]);
  return [
    a.stage&&a.stage!=='0'?stages[Number(a.stage)]?.[lang]||'':'','','',focus.join('\n'),'',
  ];
}
