import type { IdealBuyerProfile } from './firebase';
import type { Lang } from './i18n';

export interface LaunchpadBuyerSegment {
  segment: string;
  buyingTrigger: string;
  marginPotential: string;
}

export interface LaunchpadRedZone {
  blockName: string;
  brickName: string;
  leakDiagnosis: string;
  whyInternalFirst: string;
}

export interface LaunchpadPrescribedBundle {
  bundleName: string;
  price: string;
  rationale: string;
  includedBricks: string[];
  parallelProtectionNeeded: boolean;
  parallelProtectionNote: string;
}

export interface LaunchpadDeliverable {
  documentTitle: string;
  executiveSnapshot: string;
  discoveredBuyerSegments: LaunchpadBuyerSegment[];
  redZoneBottlenecks: LaunchpadRedZone[];
  prescribedBundle: LaunchpadPrescribedBundle;
  immediateActions: string[];
  triageCallQuestions: string[];
  consultantQaFlags: string[];
}

export interface PositioningValueRow {
  buyerType: string;
  whatWeDo: string;
  whyTheyValueIt: string;
}

export interface PositioningRedFlagItem {
  redFlag: string;
  phoneFilterCue: string;
}

export interface PositioningDeliverable {
  documentTitle: string;
  specialistIdentityStatement: string;
  signatureStandardStatement: string;
  valuePromiseTable: PositioningValueRow[];
  whatWeDoList: string[];
  whatWeDoNotDoList: string[];
  antiAvatarChecklist: PositioningRedFlagItem[];
  twoStrikeRuleSummary: string;
  politeDeclineScript: string;
  consultantQaFlags: string[];
}

export interface LaunchpadInputPayload {
  fullName: string;
  businessName: string;
  industry: string;
  revenueTier: string;
  teamSize?: string;
  webOrSocial?: string;
  email?: string;
  phone?: string;
  q1WhoPays: string;
  q2WhyPickYou: string;
  q3FindAndBook: string;
  q4Communication: string;
  q5HowPaid: string;
  q6ToolsAndWork: string;
  q7HelpAndMoney: string;
  q8Goal: string;
}

export interface PositioningInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  oneLineSummary: string;
  q1CoreFocus: string;
  q2CommodityTrap: string;
  q3BuyerProfiles: IdealBuyerProfile[];
  q4PainsSelected: string[];
  q4PainsOther?: string;
  q5DreamState: string;
  q6SignatureStandard: string;
  q7AntiAvatarSelected: string[];
  q7AntiAvatarOther?: string;
}

export type GeneratedDeliverableResult =
  | {
      kind: 'launchpad';
      lang: Lang;
      generatedAt: string;
      deliverable: LaunchpadDeliverable;
    }
  | {
      kind: 'positioning';
      lang: Lang;
      generatedAt: string;
      deliverable: PositioningDeliverable;
    };

export async function generateAutomatedDeliverable(
  kind: 'launchpad',
  lang: Lang,
  data: LaunchpadInputPayload
): Promise<{ kind: 'launchpad'; lang: Lang; generatedAt: string; deliverable: LaunchpadDeliverable }>;
export async function generateAutomatedDeliverable(
  kind: 'positioning',
  lang: Lang,
  data: PositioningInputPayload
): Promise<{
  kind: 'positioning';
  lang: Lang;
  generatedAt: string;
  deliverable: PositioningDeliverable;
}>;
export async function generateAutomatedDeliverable(
  kind: 'launchpad' | 'positioning',
  lang: Lang,
  data: LaunchpadInputPayload | PositioningInputPayload
): Promise<GeneratedDeliverableResult> {
  const response = await fetch('/api/deliverables/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, lang, data }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    kind?: 'launchpad' | 'positioning';
    lang?: Lang;
    generatedAt?: string;
    deliverable?: LaunchpadDeliverable | PositioningDeliverable;
  };

  if (!response.ok || !payload.deliverable) {
    throw new Error(
      payload.error ||
        (lang === 'es'
          ? 'No pudimos generar el entregable automático ahora mismo.'
          : 'Could not generate the automated deliverable right now.')
    );
  }

  return payload as GeneratedDeliverableResult;
}

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'sorted-ventures'
  );
}

export function buildStandaloneDeliverableHtml(
  result: GeneratedDeliverableResult,
  meta: { businessName: string; fullName: string; email?: string },
  includeQaBox = false
): { filename: string; html: string } {
  const isEs = result.lang === 'es';
  const dateLabel = new Date(result.generatedAt).toLocaleDateString(isEs ? 'es-US' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  let bodyHtml = '';

  if (result.kind === 'launchpad') {
    const d = result.deliverable;
    const segmentsHtml = d.discoveredBuyerSegments
      .map(
        (s) => `
        <div class="card">
          <div class="card-title">${escapeHtml(s.segment)}</div>
          <p><strong>${isEs ? 'Detonante:' : 'Trigger:'}</strong> ${escapeHtml(s.buyingTrigger)}</p>
          <p><strong>${isEs ? 'Potencial de Margen:' : 'Margin Potential:'}</strong> ${escapeHtml(s.marginPotential)}</p>
        </div>`
      )
      .join('');

    const leaksHtml = d.redZoneBottlenecks
      .map(
        (r) => `
        <div class="card redzone">
          <div class="kicker">${escapeHtml(r.blockName)} · ${escapeHtml(r.brickName)}</div>
          <p class="strong">${escapeHtml(r.leakDiagnosis)}</p>
          <p class="muted">${escapeHtml(r.whyInternalFirst)}</p>
        </div>`
      )
      .join('');

    const actionsHtml = d.immediateActions
      .map((a, i) => `<li><strong>0${i + 1}.</strong> ${escapeHtml(a)}</li>`)
      .join('');

    const triageHtml = d.triageCallQuestions
      .map((q) => `<li>${escapeHtml(q)}</li>`)
      .join('');

    const qaHtml =
      includeQaBox && d.consultantQaFlags.length > 0
        ? `<section class="section qa">
            <div class="kicker">${isEs ? 'QA Interno del Operador' : 'Internal Operator QA Flags'}</div>
            <ul>${d.consultantQaFlags.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          </section>`
        : '';

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · LAUNCHPAD</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section">
        <div class="kicker">${isEs ? '01 · Panorama Ejecutivo' : '01 · Executive Snapshot'}</div>
        <p class="lead">${escapeHtml(d.executiveSnapshot)}</p>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '02 · Fugas en Zona Roja' : '02 · Red-Zone Bottlenecks'}</div>
        <div class="grid-2">${leaksHtml}</div>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '03 · Segmentos de Clientes Detectados' : '03 · Discovered Buyer Segments'}</div>
        <div class="grid-2">${segmentsHtml}</div>
      </section>

      <section class="section bundle">
        <div class="kicker">${isEs ? '04 · Receta de Paquete Tarifa Fija' : '04 · Prescribed Flat-Fee Bundle'}</div>
        <div class="bundle-head">
          <h2>${escapeHtml(d.prescribedBundle.bundleName)}</h2>
          <div class="price">${escapeHtml(d.prescribedBundle.price)}</div>
        </div>
        <p>${escapeHtml(d.prescribedBundle.rationale)}</p>
        <p class="mono-line">${isEs ? 'Incluye:' : 'Includes:'} ${escapeHtml(d.prescribedBundle.includedBricks.join(' · '))}</p>
        <p class="muted"><strong>${isEs ? '07. Protección en Paralelo:' : '07. Parallel Protection:'}</strong> ${escapeHtml(d.prescribedBundle.parallelProtectionNote)}</p>
      </section>

      <section class="section grid-2">
        <div>
          <div class="kicker">${isEs ? '05 · Acciones Inmediatas (7 Días)' : '05 · Immediate 7-Day Actions'}</div>
          <ul class="clean-list">${actionsHtml}</ul>
        </div>
        <div>
          <div class="kicker">${isEs ? '06 · Preguntas de Llamada (30 Min)' : '06 · 30-Min Review Call Triage'}</div>
          <ul class="clean-list">${triageHtml}</ul>
        </div>
      </section>
      ${qaHtml}
    `;
  } else {
    const d = result.deliverable;
    const promiseRows = d.valuePromiseTable
      .map(
        (row) => `
        <tr>
          <td><strong>${escapeHtml(row.buyerType)}</strong></td>
          <td>${escapeHtml(row.whatWeDo)}</td>
          <td>${escapeHtml(row.whyTheyValueIt)}</td>
        </tr>`
      )
      .join('');

    const doItems = d.whatWeDoList.map((item) => `<li>+ ${escapeHtml(item)}</li>`).join('');
    const dontItems = d.whatWeDoNotDoList.map((item) => `<li>× ${escapeHtml(item)}</li>`).join('');
    const redFlagsHtml = d.antiAvatarChecklist
      .map(
        (item, idx) => `
        <div class="flag-row">
          <span class="checkbox">[ ] 0${idx + 1}</span>
          <div>
            <div class="strong">${escapeHtml(item.redFlag)}</div>
            <div class="muted">${escapeHtml(item.phoneFilterCue)}</div>
          </div>
        </div>`
      )
      .join('');

    const qaHtml =
      includeQaBox && d.consultantQaFlags.length > 0
        ? `<section class="section qa">
            <div class="kicker">${isEs ? 'QA Interno del Operador' : 'Internal Operator QA Flags'}</div>
            <ul>${d.consultantQaFlags.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          </section>`
        : '';

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 1: IDENTIDAD · 01. POSICIONAMIENTO' : 'BLOCK 1: IDENTITY · 01. POSITIONING'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section identity">
        <div class="kicker">${isEs ? 'Declaración de Identidad Especialista' : 'Specialist Identity Statement'}</div>
        <p class="statement">${escapeHtml(d.specialistIdentityStatement)}</p>
        <p class="muted"><strong>${isEs ? 'Estándar Innegociable:' : 'Non-Negotiable Signature Standard:'}</strong> ${escapeHtml(d.signatureStandardStatement)}</p>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? 'Tabla de Promesa de Valor Segmentada' : 'Segmented Value Promise Table'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Tipo de Cliente' : 'Target Buyer'}</th>
              <th>${isEs ? 'Lo Que Hacemos [X]' : 'What We Do [X]'}</th>
              <th>${isEs ? 'Por Qué Lo Valoran [Y]' : 'Why They Value It [Y]'}</th>
            </tr>
          </thead>
          <tbody>${promiseRows}</tbody>
        </table>
      </section>

      <section class="section grid-2">
        <div class="card">
          <div class="kicker">${isEs ? 'Lo Que SÍ Hacemos' : 'What We DO'}</div>
          <ul class="clean-list">${doItems}</ul>
        </div>
        <div class="card redzone">
          <div class="kicker">${isEs ? 'Lo Que Oficialmente NO Hacemos' : 'What We Officially DO NOT Do'}</div>
          <ul class="clean-list">${dontItems}</ul>
        </div>
      </section>

      <section class="section bundle">
        <div class="kicker">${isEs ? 'Lista Imprimible de 5 Banderas Rojas Anti-Avatar' : 'Printable 5-Point Anti-Avatar Red Flag Checklist'}</div>
        <div class="flags">${redFlagsHtml}</div>
        <p class="rule"><strong>${isEs ? 'Regla de 2 Strikes:' : '2-Strike Rule:'}</strong> ${escapeHtml(d.twoStrikeRuleSummary)}</p>
        <div class="script-box">
          <div class="kicker">${isEs ? 'Guion de Rechazo Cortés' : 'Polite Decline Script'}</div>
          <p>"${escapeHtml(d.politeDeclineScript)}"</p>
        </div>
      </section>
      ${qaHtml}
    `;
  }

  const html = `<!doctype html>
<html lang="${result.lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(meta.businessName)} — Sorted Ventures</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; background: #F4F1EA; color: #2B2F36; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.5; }
    .sheet { max-width: 900px; margin: 0 auto; background: #FAF8F4; border: 1px solid #2B2F36; padding: 36px; }
    .doc-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; border-bottom: 2px solid #2B2F36; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; letter-spacing: 0.12em; color: #C85A28; margin-bottom: 6px; }
    h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
    h2 { margin: 0; font-size: 20px; }
    .meta { text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #5A606B; }
    .section { margin-bottom: 22px; }
    .kicker { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #C85A28; margin-bottom: 8px; }
    .lead, .statement { font-size: 16px; margin: 0 0 10px; font-weight: 600; color: #2B2F36; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .card { border: 1px solid #D4CFC4; background: #F4F1EA; padding: 16px; }
    .card.redzone { border-color: #C85A28; }
    .card-title { font-weight: 700; margin-bottom: 6px; }
    .strong { font-weight: 600; margin: 0 0 6px; }
    .muted { color: #5A606B; font-size: 13px; margin: 0; }
    .bundle { border: 1px solid #2B2F36; padding: 18px; background: #F4F1EA; }
    .bundle-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
    .price { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 22px; font-weight: 700; color: #C85A28; }
    .mono-line { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #2B2F36; }
    .clean-list { list-style: none; padding: 0; margin: 0; font-size: 13px; }
    .clean-list li { margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border: 1px solid #D4CFC4; padding: 10px; text-align: left; vertical-align: top; }
    th { background: #E8E3D8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; text-transform: uppercase; }
    .flag-row { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid #D4CFC4; font-size: 13px; }
    .checkbox { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #C85A28; white-space: nowrap; }
    .rule { font-size: 13px; margin-top: 12px; }
    .script-box { margin-top: 12px; padding: 12px; background: #FAF8F4; border: 1px solid #2B2F36; font-size: 13px; }
    .qa { border: 1px dashed #2B2F36; padding: 14px; background: #E8E3D8; font-size: 12px; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 0; } }
    @media (max-width: 680px) { .grid-2 { grid-template-columns: 1fr; } .doc-header { flex-direction: column; align-items: flex-start; } .meta { text-align: left; } }
  </style>
</head>
<body>
  <article class="sheet">
    ${bodyHtml}
  </article>
</body>
</html>`;

  const suffix = result.kind === 'launchpad' ? 'launchpad-roadmap' : 'positioning-charter';
  return {
    filename: `${slugify(meta.businessName)}-${suffix}.html`,
    html,
  };
}

export function buildClientDeliveryEmail(
  result: GeneratedDeliverableResult,
  meta: { businessName: string; fullName: string; email?: string }
): { subject: string; body: string; mailtoHref: string } {
  const isEs = result.lang === 'es';

  if (result.kind === 'launchpad') {
    const d = result.deliverable;
    const subject = isEs
      ? `Tu Hoja de Ruta Launchpad — ${meta.businessName} | Sorted Ventures`
      : `Your Launchpad Spiral Roadmap — ${meta.businessName} | Sorted Ventures`;

    const leaksText = d.redZoneBottlenecks
      .map((r, i) => `${i + 1}. ${r.blockName} (${r.brickName}): ${r.leakDiagnosis}`)
      .join('\n');

    const actionsText = d.immediateActions.map((a, i) => `${i + 1}. ${a}`).join('\n');

    const body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Hoja de Ruta Diagnóstica Launchpad para ${meta.businessName}.\n\nPANORAMA EJECUTIVO\n${d.executiveSnapshot}\n\nFUGAS EN ZONA ROJA\n${leaksText}\n\nPAQUETE RECOMENDADO\n${d.prescribedBundle.bundleName} (${d.prescribedBundle.price}) — ${d.prescribedBundle.rationale}\n\nACCIONES INMEDIATAS (PRÓXIMOS 7 DÍAS)\n${actionsText}\n\nRecuerda: tu tarifa Launchpad de $195 se acredita al 100% hacia cualquier paquete dentro de 7 días.\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished Launchpad Spiral Diagnostic Roadmap for ${meta.businessName}.\n\nEXECUTIVE SNAPSHOT\n${d.executiveSnapshot}\n\nRED-ZONE BOTTLENECKS\n${leaksText}\n\nPRESCRIBED FLAT-FEE BUNDLE\n${d.prescribedBundle.bundleName} (${d.prescribedBundle.price}) — ${d.prescribedBundle.rationale}\n\nIMMEDIATE 7-DAY ACTIONS\n${actionsText}\n\nReminder: your $195 Launchpad fee is 100% credited toward any bundle within 7 days.\n\n— Sorted Ventures`;

    const mailtoHref = `mailto:${encodeURIComponent(meta.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { subject, body, mailtoHref };
  }

  const d = result.deliverable;
  const subject = isEs
    ? `Tu Carta de 01. Posicionamiento — ${meta.businessName} | Sorted Ventures`
    : `Your 01. Positioning Charter — ${meta.businessName} | Sorted Ventures`;

  const redFlagsText = d.antiAvatarChecklist
    .map((f, i) => `${i + 1}. ${f.redFlag} (${f.phoneFilterCue})`)
    .join('\n');

  const body = isEs
    ? `Hola ${meta.fullName},\n\nAquí tienes tu Carta de Posicionamiento Estratégico (01. Posicionamiento) para ${meta.businessName}.\n\nDECLARACIÓN DE IDENTIDAD\n${d.specialistIdentityStatement}\n\nESTÁNDAR INNEGOCIABLE\n${d.signatureStandardStatement}\n\n5 BANDERAS ROJAS ANTI-AVATAR\n${redFlagsText}\n\nGUION DE RECHAZO CORTÉS\n"${d.politeDeclineScript}"\n\n— Equipo Sorted Ventures`
    : `Hi ${meta.fullName},\n\nHere is your finished 01. Positioning Strategic Charter for ${meta.businessName}.\n\nSPECIALIST IDENTITY STATEMENT\n${d.specialistIdentityStatement}\n\nNON-NEGOTIABLE SIGNATURE STANDARD\n${d.signatureStandardStatement}\n\n5-POINT ANTI-AVATAR RED FLAGS\n${redFlagsText}\n\nPOLITE DECLINE SCRIPT\n"${d.politeDeclineScript}"\n\n— Sorted Ventures`;

  const mailtoHref = `mailto:${encodeURIComponent(meta.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, mailtoHref };
}
