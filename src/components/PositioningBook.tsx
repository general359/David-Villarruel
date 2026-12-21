import {saveFile,printFile} from '../lib/print';
import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import type { Workbook } from '../lib/positioning';
import { decisions, phoneSheet, positioningHtml, positioningPages, trackerColumns } from '../lib/positioningDocuments';
import './positioning.css';

function useInquiryLog(es:boolean) {
  const headings = trackerColumns(es);
  const [entries, setEntries] = useState(() => Array.from({length:10},()=>headings.map(()=>'')));
  const [idx, select] = useState(0);
  return { es,headings,entries,setEntries,idx,select };
}

function InquiryLog({ es,headings,entries,setEntries,idx,select }: ReturnType<typeof useInquiryLog>) {
  const t = (en:string,sp:string) => es ? sp : en;
  const update = (column:number,value:string) => setEntries(current => current.map((row,i) =>
    i===idx ? row.map((v,j)=> j===column ? value : v) : row));
  const labels = (column:number) => column===2 ? decisions(es) : [t('Yes','Sí'),'No',t('Pending','Pendiente')];
  const options = (column:number) => column===2 ? decisions(false) : [ 'Yes', 'No', 'Pending' ];
  const count = (i:number, v:string) => entries.filter(row=>row[i]===v).length;
  function exportCsv() {
    const escape = (v:string) => '"' + (/^[\s]*[=+@-]/.test(v) ? "'" : '') + v.replace(/"/g,'""') + '"';
    const localized = entries.map(row => row.map((v,j) => v && [2,3,4,6].includes(j) ? labels(j)[options(j).indexOf(v)] : v));
    const csv = [headings,...localized].map(row=>row.map(escape).join(',')).join('\r\n');
    saveFile('positioning-10.csv','\ufeff'+csv,'text/csv');
  }
  return <div className="sv-log">
    <p>{t('Use buyer types only. Entries stay in memory. Download your CSV before leaving. The printable worksheet stays blank.',
      'Usa solo tipos de cliente. Los datos quedan en memoria. Descarga el CSV antes de salir. La hoja para imprimir queda en blanco.')}</p>
    <div className="flex flex-wrap gap-1 my-4">{entries.map((row,i)=>
      <button type="button" key={i} aria-pressed={idx===i} onClick={()=>select(i)}
        aria-label={t('Inquiry ','Consulta ')+(i+1)}>{i+1}{row.some(Boolean)?' •':''}</button>)}</div>
    <div className="grid gap-3 sm:grid-cols-2">{headings.map((h,j)=>
      <label key={h}>{h}
        {[2,3,4,6].includes(j)
          ? <select value={entries[idx][j]} onChange={e=>update(j,e.target.value)}>
              <option value="">—</option>
              {options(j).map((x,i)=><option value={x} key={x}>{labels(j)[i]}</option>)}
            </select>
          : <input maxLength={240} value={entries[idx][j]} onChange={e=>update(j,e.target.value)}/>}
      </label>)}</div>
    <div className="flex flex-wrap justify-between gap-3 items-center mt-4">
      <span aria-live="polite">{t('Quoted','Cotizaciones')} {count(3,'Yes')} · {t('Accepted','Aceptadas')} {count(4,'Yes')} · {t('Lost','Perdidas')} {count(4,'No')}</span>
      <button type="button" onClick={exportCsv}>{t('Download log','Descargar registro')} · CSV</button>
    </div>
  </div>;
}

type Props = {workbook: Workbook; es:boolean; business:string; operator:boolean; preview:boolean;
  email?: {body:string; subject:string; mailtoHref:string} };

export function PositioningBook({workbook:w, es, business, operator, preview, email}:Props) {
  const t = (en:string,sp:string) => es ? sp : en;
  const pages = positioningPages(w,es);
  const log = useInquiryLog(es);
  const [active, choose] = useState<number | 'phone'>(0);
  const [status,setStatus] = useState('');
  const current = active==='phone' ? phoneSheet(pages,es) : pages[active];
  const file = (only?: number|'phone') => positioningHtml(w,es,business,preview,only);
  const download = (only?: number|'phone') => {
    const {filename,html}=file(only);
    saveFile(filename,html);
  };
  async function copy() {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email.body);
      setStatus(t('Full email copied.','Correo completo copiado.'));
    } catch { setStatus(t('Copy the email below manually.','Copia el correo de abajo manualmente.')); }
  }
  return <section className="sv-book">
    <header>
      <div className="sv-kicker">{t('Positioning','Posicionamiento')} · {business}</div>
      <h2>{t('Who should we quote?', '¿A quién le conviene cotizar?')}</h2>
      {preview && <p>{t('Draft for review. Confirm the scope and decision rules with the owner.', 'Borrador para revisión. Confirma el alcance y las reglas con el dueño.')}</p>}
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={()=>download()}><Download size={16}/>{t('Download workbook','Descargar guía')}</button>
        <button type="button" onClick={()=>printFile(file().html)}><Printer size={16}/>{t('Print all','Imprimir todo')}</button>
      </div>
    </header>
    <nav aria-label={t('Workbook sections','Secciones de la guía')}>
      {pages.map((page,i)=><button key={i} type="button" aria-pressed={active===i} onClick={()=>choose(i)}>
        <span>0{i+1}</span>{page.title}</button>)}
    </nav>
    <div className="sv-actions">
      <button type="button" aria-pressed={active==='phone'} onClick={()=>choose('phone')}>{t('Employee call sheet','Hoja de llamadas')}</button>
      <button type="button" onClick={()=>printFile(file('phone').html)}>{t('Print call sheet','Imprimir hoja de llamadas')}</button>
    </div>
    <article>
      <div className="sv-kicker">{active==='phone' ? t('For the team','Para el equipo') : '0'+(active+1)+' / 06'}</div>
      <h3 aria-live="polite">{current.title}</h3>
      <p>{current.intro}</p>
      <div className="sv-actions">
        <button type="button" onClick={()=>download(active)}>{t('Download section','Descargar sección')}</button>
        <button type="button" onClick={()=>printFile(file(active).html)}>{t('Print section','Imprimir sección')}</button>
      </div>
      {current.tables.map((table,i)=><div key={i}>
        <h4>{table.title}</h4>
        {active===5 && i===0 ? <InquiryLog {...log}/> : table.columns.length ?
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={table.title}>
            <table><thead><tr>{table.columns.map(col=><th scope="col" key={col}>{col}</th>)}</tr></thead>
              <tbody>{table.rows.map((row,j)=><tr key={j}>{row.map((cell,k)=><td key={k}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div> :
          <dl>{table.rows.map(([key,val],j)=><div key={j}><dt>{key}</dt><dd>{val}</dd></div>)}</dl>}
      </div>)}
    </article>
    {operator && email && <footer>
      <p>{t('Before release, compare the evidence with the intake. Confirm the buyer order, service limits and who may decline with the owner.', 'Antes de entregar, coteja las pruebas y confirma con el dueño el orden de clientes, los límites y quién puede rechazar.')}</p>
      <div className="sv-actions">
        <button type="button" onClick={()=>void copy()}>{t('Copy complete email','Copiar correo completo')}</button>
        <a href={email.mailtoHref.split('&body=')[0]}>{t('Open email to paste the full text','Abrir correo para pegar el texto completo')}</a>
      </div>
      <p role="status">{status}</p>
      <details><summary>{t('Review client email','Revisar correo')}</summary><p className="whitespace-pre-wrap">{email.body}</p></details>
    </footer>}
  </section>;
}
