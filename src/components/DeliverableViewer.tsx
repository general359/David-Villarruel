import { useState } from 'react';
import { Check, Copy, Download, Eye, EyeOff, Mail, Printer } from 'lucide-react';
import {
  buildClientDeliveryEmail,
  buildStandaloneDeliverableHtml,
  evidenceLines,
  launchpadLabels,
  type LaunchpadEvidence,
  type GeneratedDeliverableResult,
} from '../lib/deliverables';
import { KamonMark } from './KamonMark';

interface DeliverableViewerProps {
  result: GeneratedDeliverableResult;
  meta: {
    businessName: string;
    fullName: string;
    email?: string;
  };
  operator?: boolean;
}

export function DeliverableViewer({
  result,
  meta,
  operator = false,
}: DeliverableViewerProps) {
  const isEs = result.lang === 'es';
  const labels = launchpadLabels(isEs);
  const evidence = (source?: LaunchpadEvidence) => source && (
    <div className="border-l-2 border-[#C85A28] pl-3 space-y-1 text-xs leading-relaxed [overflow-wrap:anywhere]">
      {evidenceLines(source, isEs).map((line, i) => <p key={i}>{line}</p>)}
    </div>
  );
  const [showQa, setShowQa] = useState(operator);
  const flags = result.deliverable.consultantQaFlags;
  const reviewChecks = flags?.length ? flags : result.kind === 'launchpad'
    ? isEs
      ? ['Compara cada cita con la respuesta completa. ¿Respalda la interpretación?', 'Confirma las dudas con el cliente antes de recomendar una compra.']
      : ['Read each full answer. Does it support the interpretation beside the quote?', 'Check open questions with the client before recommending a purchase.']
    : isEs
    ? ['Confirma las cifras y los supuestos con el cliente.', 'Verifica el responsable y el siguiente paso antes de entregar.']
    : ['Verify figures and assumptions against the intake.', 'Confirm an owner and next step before release.'];
  const [copiedEmail, setCopiedEmail] = useState(false);

  const emailPkg = buildClientDeliveryEmail(result, meta);
  const generatedDate = new Date(result.generatedAt).toLocaleDateString(
    isEs ? 'es-US' : 'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
  );

  const handleDownloadHtml = () => {
    const { filename, html } = buildStandaloneDeliverableHtml(result, meta, !operator);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(`${emailPkg.subject}\n\n${emailPkg.body}`);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Delivery Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 bg-[#E8E3D8] border border-[#D4CFC4] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2B2F36] text-[#F4F1EA] font-mono text-xs hover:bg-[#1e2126] transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            {isEs ? 'Imprimir / PDF' : 'Print / Save PDF'}
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF8F4] border border-[#2B2F36] text-[#2B2F36] font-mono text-xs hover:bg-[#F4F1EA] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {isEs ? 'Descargar Hoja' : 'Download Sheet'}
          </button>

          {operator && <>
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF8F4] border border-[#D4CFC4] text-[#2B2F36] font-mono text-xs hover:border-[#2B2F36] transition-colors whitespace-nowrap"
          >
            {copiedEmail ? (
              <Check className="w-3.5 h-3.5 text-[#C85A28]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedEmail
              ? isEs
                ? 'Correo Copiado'
                : 'Email Copied'
              : isEs
              ? 'Copiar Correo Cliente'
              : 'Copy Client Email'}
          </button>

          <a
            href={emailPkg.mailtoHref}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C85A28] text-[#FAF8F4] font-mono text-xs hover:bg-[#AF4C1F] transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5" />
            {isEs ? 'Enviar por Correo' : 'Email Customer'}
          </a>
          </>}
        </div>

        {operator && <button
          type="button"
          onClick={() => setShowQa((prev) => !prev)}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5A606B] hover:text-[#2B2F36] whitespace-nowrap"
        >
          {showQa ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showQa
            ? isEs
              ? 'Ocultar QA Operador'
              : 'Hide Operator QA'
            : isEs
            ? 'Mostrar QA Operador'
            : 'Show Operator QA'}
        </button>}
      </div>

      {/* Printable 1-Page Architectural Operational Asset */}
      <article data-kind={result.kind} className="print-brief-surface bg-[#FAF8F4] border border-[#2B2F36] p-6 sm:p-8 space-y-6 text-left">
        {!operator && <p className="text-xs font-mono uppercase text-burnt-hover">{isEs ? 'Borrador para revisión' : 'Draft for review'}</p>}
        {/* Document Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b-2 border-[#2B2F36]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <KamonMark className="w-4 h-4 text-[#2B2F36]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C85A28]">
                {result.kind === 'launchpad'
                  ? isEs
                    ? 'Sorted Ventures · Launchpad · Hoja de Ruta Diagnóstica'
                    : 'Sorted Ventures · Launchpad · Spiral Diagnostic Roadmap'
                  : result.kind === 'positioning'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 1: Identidad · 01. Posicionamiento'
                    : 'Sorted Ventures · Block 1: Identity · 01. Positioning'
                  : result.kind === 'menu'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 1: Identidad · 02. Menú'
                    : 'Sorted Ventures · Block 1: Identity · 02. Menu'
                  : result.kind === 'journey'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 2: Experiencia · 03. Recorrido'
                    : 'Sorted Ventures · Block 2: Curate · 03. Journey'
                  : result.kind === 'systems'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 2: Experiencia · 04. Sistemas'
                    : 'Sorted Ventures · Block 2: Curate · 04. Systems'
                  : result.kind === 'pricing'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 3: Flujo de Caja · 05. Precios'
                    : 'Sorted Ventures · Block 3: Cashflow · 05. Pricing'
                  : result.kind === 'connecting'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 3: Flujo de Caja · 06. Conexión'
                    : 'Sorted Ventures · Block 3: Cashflow · 06. Connecting'
                  : result.kind === 'protection'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 4: Propiedad · 07. Protección'
                    : 'Sorted Ventures · Block 4: Ownership · 07. Protection'
                  : result.kind === 'scorecard'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 4: Propiedad · 08. Tablero'
                    : 'Sorted Ventures · Block 4: Ownership · 08. Scorecard'
                  : isEs
                  ? 'Sorted Ventures · Anillo Exterior · Horizonte'
                  : 'Sorted Ventures · Outer Ring · Horizon'}
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#2B2F36]">
              {result.deliverable.documentTitle}
            </h3>
          </div>

          <div className="font-mono text-xs text-[#5A606B] sm:text-right">
            <p className="font-semibold text-[#2B2F36]">{meta.businessName}</p>
            <p>
              {meta.fullName} · {generatedDate}
            </p>
          </div>
        </header>

        {/* LAUNCHPAD DELIVERABLE BODY */}
        {result.kind === 'launchpad' && (
          <div className="space-y-6">
            <section className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs ? '01 · Panorama Operativo' : '01 · Executive Operational Snapshot'}
              </p>
              <p className="text-sm sm:text-base text-[#2B2F36] leading-relaxed font-medium">
                {result.deliverable.executiveSnapshot}
              </p>
              {evidence(result.deliverable.snapshotEvidence)}
            </section>

            {/* Top 1-2 Red-Zone Bottlenecks */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                02 · {labels.priorities}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!result.deliverable.redZoneBottlenecks.length && <p className="text-sm col-span-full">{labels.noPriorities}</p>}
                {result.deliverable.redZoneBottlenecks.map((leak, idx) => (
                  <div
                    key={`${leak.brickName}-${idx}`}
                    className="only:col-span-full p-4 bg-[#F4F1EA] border border-[#C85A28] space-y-2"
                  >
                    <p className="font-mono text-[11px] text-[#C85A28]">
                      {leak.blockName} · {leak.brickName}
                    </p>
                    <p className="text-sm font-semibold text-[#2B2F36] leading-snug">
                      {leak.leakDiagnosis}
                    </p>
                    <p className="text-xs text-[#5A606B] leading-relaxed">
                      <strong>{labels.impact}</strong> · {leak.whyInternalFirst}
                    </p>
                    {evidence(leak.evidence)}
                  </div>
                ))}
              </div>
            </section>

            {/* Discovered Buyer Segments */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                03 · {labels.buyers}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!result.deliverable.discoveredBuyerSegments.length && <p className="text-sm col-span-full">{labels.noBuyers}</p>}
                {result.deliverable.discoveredBuyerSegments.map((seg, idx) => (
                  <div
                    key={`${seg.segment}-${idx}`}
                    className="only:col-span-full p-4 bg-[#F4F1EA] border border-[#D4CFC4] space-y-1.5"
                  >
                    <p className="font-display text-sm font-bold text-[#2B2F36]">{seg.segment}</p>
                    <p className="text-xs text-[#5A606B] leading-relaxed">
                      <strong className="text-[#2B2F36]">
                        {isEs ? 'Detonante: ' : 'Trigger: '}
                      </strong>
                      {seg.buyingTrigger}
                    </p>
                    <p className="text-xs text-[#5A606B] leading-relaxed">
                      <strong className="text-[#2B2F36]">
                        {isEs ? 'Margen: ' : 'Margin: '}
                      </strong>
                      {seg.marginPotential}
                    </p>
                    {evidence(seg.evidence)}
                  </div>
                ))}
              </div>
            </section>

            {/* Prescribed Bundle */}
            <section data-option className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    04 · {labels.option}
                  </p>
                  <h4 className="font-display text-xl font-bold mt-0.5">
                    {result.deliverable.prescribedBundle.bundleName || labels.noOption}
                  </h4>
                </div>
                <span className="font-mono text-2xl font-semibold text-[#FAF8F4]">
                  {result.deliverable.prescribedBundle.price}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E8E3D8]/90 leading-relaxed">
                {result.deliverable.prescribedBundle.rationale}
              </p>
              {evidence(result.deliverable.prescribedBundle.evidence)}
              {result.deliverable.prescribedBundle.includedBricks.length > 0 && (
                <p className="font-mono text-[11px] text-[#E8E3D8]">
                  {isEs ? 'Piezas incluidas: ' : 'Included bricks: '}
                  {result.deliverable.prescribedBundle.includedBricks.join(' · ')}
                </p>
              )}
              {result.deliverable.prescribedBundle.parallelProtectionNote && (
                <div className="pt-2 border-t border-[#F4F1EA]/20 text-xs text-[#E8E3D8]/85">
                  <strong className="font-mono text-[#C85A28]">
                    {isEs ? '07. Protección en Paralelo: ' : '07. Parallel Protection: '}
                  </strong>
                  {result.deliverable.prescribedBundle.parallelProtectionNote}
                </div>
              )}
            </section>

            {/* Immediate Actions + Review Call Triage */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs ? '05 · Acciones Inmediatas (7 Días)' : '05 · Immediate 7-Day Actions'}
                </p>
                <ol className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                  {result.deliverable.immediateActions.map((act, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-[#C85A28] shrink-0">0{idx + 1}.</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                  {isEs
                    ? '06 · Agenda de Llamada de Revisión (30 Min)'
                    : '06 · 30-Minute Review Call Triage'}
                </p>
                <ul className="space-y-2 text-xs text-[#5A606B] leading-relaxed">
                  {result.deliverable.triageCallQuestions.map((q, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-[#2B2F36] shrink-0">—</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}

        {/* 01. POSITIONING DELIVERABLE BODY */}
        {result.kind === 'positioning' && (
          <div className="space-y-6">
            {/* Specialist Identity & Signature Standard */}
            <section className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs ? '01 · Declaración de Identidad Especialista' : '01 · Specialist Identity Statement'}
              </p>
              <p className="font-display text-lg sm:text-xl font-bold text-[#2B2F36] leading-snug">
                {result.deliverable.specialistIdentityStatement}
              </p>
              <p className="text-xs sm:text-sm text-[#5A606B] leading-relaxed pt-2 border-t border-[#D4CFC4]">
                <strong className="text-[#2B2F36]">
                  {isEs ? 'Estándar Firma Innegociable: ' : 'Non-Negotiable Signature Standard: '}
                </strong>
                {result.deliverable.signatureStandardStatement}
              </p>
            </section>

            {/* Segmented Value Promise Table */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '02 · Tabla de Promesa de Valor Segmentada'
                  : '02 · Segmented Value Promise Table'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Cliente Ideal' : 'Target Buyer'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Lo Que Hacemos [X]' : 'What We Do [X]'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Por Qué Lo Valoran [Y]' : 'Why They Value It [Y]'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.valuePromiseTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-semibold text-[#2B2F36] align-top">
                          {row.buyerType}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {row.whatWeDo}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] align-top leading-relaxed">
                          {row.whyTheyValueIt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Service Boundary Matrix */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[#F4F1EA] border border-[#2B2F36] space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                  {isEs ? '03A · Lo Que SÍ Hacemos' : '03A · What We DO'}
                </p>
                <ul className="space-y-1.5 text-xs text-[#2B2F36] leading-relaxed">
                  {result.deliverable.whatWeDoList.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-[#2B2F36] shrink-0">+</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-[#F4F1EA] border border-[#C85A28] space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs
                    ? '03B · Lo Que Oficialmente NO Hacemos'
                    : '03B · What We Officially DO NOT Do'}
                </p>
                <ul className="space-y-1.5 text-xs text-[#5A606B] leading-relaxed">
                  {result.deliverable.whatWeDoNotDoList.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-[#C85A28] shrink-0">×</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Printable 5-Point Anti-Avatar Red Flag Checklist */}
            <section className="p-5 bg-[#F4F1EA] border border-[#C85A28] space-y-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs
                    ? '04 · Lista Imprimible de 5 Banderas Rojas Anti-Avatar'
                    : '04 · Printable 5-Point Anti-Avatar Red Flag Checklist'}
                </p>
                <p className="text-xs text-[#5A606B] mt-0.5">
                  {result.deliverable.twoStrikeRuleSummary}
                </p>
              </div>

              <div className="divide-y divide-[#D4CFC4] border-t border-b border-[#D4CFC4]">
                {result.deliverable.antiAvatarChecklist.map((item, idx) => (
                  <div key={idx} className="py-2.5 flex items-start gap-3 text-xs">
                    <span className="font-mono text-[#C85A28] shrink-0">[ ] 0{idx + 1}</span>
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#2B2F36]">{item.redFlag}</p>
                      <p className="text-[#5A606B]">{item.phoneFilterCue}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-[#FAF8F4] border border-[#2B2F36] space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                  {isEs ? 'Guion de Rechazo Cortés (2 Frases)' : 'Polite Decline Script (2 Sentences)'}
                </p>
                <p className="text-xs sm:text-sm text-[#2B2F36] italic leading-relaxed">
                  &ldquo;{result.deliverable.politeDeclineScript}&rdquo;
                </p>
              </div>
            </section>
          </div>
        )}

        {/* 02. MENU DELIVERABLE BODY */}
        {result.kind === 'menu' && (
          <div className="space-y-6">
            {/* Good / Better / Best Fixed-Scope Tiers */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '01 · Paquetes de Alcance Fijo (Bueno / Mejor / Óptimo)'
                  : '01 · Fixed-Scope Packages (Good / Better / Best)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.deliverable.tiers.map((tier, idx) => (
                  <div
                    key={`${tier.tierLabel}-${idx}`}
                    className={`p-4 flex flex-col justify-between space-y-4 border ${
                      idx === 1
                        ? 'bg-[#F4F1EA] border-[#2B2F36]'
                        : 'bg-[#F4F1EA] border-[#D4CFC4]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                        {tier.tierLabel}
                      </p>
                      <h4 className="font-display text-base font-bold text-[#2B2F36] leading-snug">
                        {tier.packageName}
                      </h4>
                      <p className="text-xs text-[#5A606B] leading-relaxed">
                        <strong className="text-[#2B2F36]">
                          {isEs ? 'Ideal para: ' : 'Ideal for: '}
                        </strong>
                        {tier.idealFor}
                      </p>
                      <ul className="space-y-1.5 text-xs text-[#2B2F36] pt-1">
                        {tier.inclusions.map((inc, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="font-mono text-[#2B2F36] shrink-0">+</span>
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#D4CFC4] text-xs text-[#5A606B] leading-relaxed">
                      <strong className="font-mono text-[10px] uppercase tracking-wider text-[#C85A28] block mb-0.5">
                        {isEs ? 'Cerco de Alcance' : 'Scope Fence'}
                      </strong>
                      {tier.scopeFence}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Bespoke Decoy Anchor + Recurring Offer */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs
                      ? '02 · Ancla Decoy de Alto Valor'
                      : '02 · High-Ticket Bespoke Decoy Anchor'}
                  </p>
                  <span className="font-mono text-sm font-semibold text-[#FAF8F4]">
                    {result.deliverable.bespokeDecoyAnchor.startingAnchor}
                  </span>
                </div>
                <h4 className="font-display text-lg font-bold">
                  {result.deliverable.bespokeDecoyAnchor.name}
                </h4>
                <p className="text-xs text-[#E8E3D8]/90 leading-relaxed">
                  {result.deliverable.bespokeDecoyAnchor.positioningNote}
                </p>
              </div>

              <div className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs
                      ? '03 · Oferta Recurrente / Mantenimiento'
                      : '03 · Recurring / Continuity Offer'}
                  </p>
                  <span className="font-mono text-xs text-[#2B2F36]">
                    {result.deliverable.recurringOffer.cadence}
                  </span>
                </div>
                <h4 className="font-display text-lg font-bold text-[#2B2F36]">
                  {result.deliverable.recurringOffer.name}
                </h4>
                <p className="text-xs text-[#5A606B] leading-relaxed">
                  {result.deliverable.recurringOffer.valueHook}
                </p>
              </div>
            </section>

            {/* 80/20 Commodity Kill List */}
            <section className="p-5 bg-[#F4F1EA] border border-[#C85A28] space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '04 · Lista de Eliminación 80/20 (Trabajos de Bajo Margen Eliminados)'
                  : '04 · 80/20 Commodity Kill List (Officially Eliminated)'}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#5A606B] leading-relaxed">
                {result.deliverable.commodityKillList.map((item, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono text-[#C85A28] shrink-0">×</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* 04. SYSTEMS DELIVERABLE BODY */}
        {result.kind === 'systems' && (
          <div className="space-y-6">
            {/* Core Service Standard Summary */}
            <section className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs ? '01 · Estándar de Servicio Objetivo' : '01 · Core Service Standard'}
              </p>
              <p className="text-sm sm:text-base font-semibold text-[#2B2F36] leading-relaxed">
                {result.deliverable.serviceStandardSummary}
              </p>
            </section>

            {/* 3-Phase Execution Checklist */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '02 · Lista de Ejecución en 3 Fases (Lista de Campo)'
                  : '02 · 3-Phase Execution Checklist (Field-Ready)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.deliverable.phases.map((phase, idx) => (
                  <div
                    key={`${phase.phaseLabel}-${idx}`}
                    className="p-4 bg-[#F4F1EA] border border-[#D4CFC4] space-y-3"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28] pb-2 border-b border-[#D4CFC4]">
                      {phase.phaseLabel}
                    </p>
                    <ul className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                      {phase.checklistItems.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-[#C85A28] shrink-0">[ ]</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Closeout & Review Trigger */}
            <section className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '03 · Cierre, Cobro y Solicitud de Reseña en Sitio'
                  : '03 · Closeout, Payment & On-Site Review Trigger'}
              </p>
              <p className="text-xs sm:text-sm text-[#E8E3D8] leading-relaxed">
                {result.deliverable.closeoutAndReviewTrigger}
              </p>
            </section>

            {/* Day-One Hire Field Guide */}
            <section className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '04 · Guía de Campo Día Uno (Estándares Innegociables)'
                  : '04 · Day-One Hire Field Guide (Non-Negotiable Rules)'}
              </p>
              <ol className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                {result.deliverable.dayOneHireFieldGuide.map((rule, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="font-mono text-[#C85A28] shrink-0">0{idx + 1}.</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}

        {/* 05. PRICING DELIVERABLE BODY */}
        {result.kind === 'pricing' && (
          <div className="space-y-6">
            {/* Walk-Away Floor & Deposit Rule */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs ? '01A · Piso Mínimo de Salida' : '01A · Walk-Away Minimum Floor'}
                </p>
                <p className="text-sm font-semibold text-[#FAF8F4] leading-relaxed">
                  {result.deliverable.walkAwayMinimumFloor}
                </p>
              </div>
              <div className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs
                    ? '01B · Regla de Anticipo y Saldo Final'
                    : '01B · Deposit & Final Balance Rule'}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#2B2F36] leading-relaxed">
                  {result.deliverable.depositAndPaymentRule}
                </p>
              </div>
            </section>

            {/* Core Pricing Matrix */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs ? '02 · Matriz de Precios de Tarifa Fija' : '02 · Core Flat-Rate Pricing Matrix'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Nivel / Servicio' : 'Tier / Item'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Alcance' : 'Scope Summary'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Mult.' : 'Multiplier'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Margen' : 'Target Margin'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Regla de Cotización' : 'Pricing Rule'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.corePricingMatrix.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-semibold text-[#2B2F36] align-top">
                          {row.tierOrItem}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {row.scopeSummary}
                        </td>
                        <td className="py-3 px-3 font-mono text-[#2B2F36] align-top whitespace-nowrap">
                          {row.multiplier}
                        </td>
                        <td className="py-3 px-3 font-mono text-[#C85A28] align-top whitespace-nowrap">
                          {row.targetGrossMargin}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] align-top leading-relaxed">
                          {row.pricingRule}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Complexity Multipliers */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '03 · Multiplicadores de Complejidad (Recargos Automáticos)'
                  : '03 · Complexity Multipliers (Automatic Surcharges)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.deliverable.complexityMultipliers.map((mult, idx) => (
                  <div
                    key={`${mult.label}-${idx}`}
                    className="p-4 bg-[#F4F1EA] border border-[#C85A28] space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-sm font-bold text-[#2B2F36]">{mult.label}</p>
                      <span className="font-mono text-base font-bold text-[#C85A28]">
                        {mult.surcharge}
                      </span>
                    </div>
                    <p className="text-xs text-[#5A606B] leading-relaxed">{mult.trigger}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Quick-Quote Script */}
            <section className="p-5 bg-[#FAF8F4] border border-[#2B2F36] space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '04 · Guion de Cotización Rápida (Sin Desglose por Hora)'
                  : '04 · Quick-Quote Flat-Rate Script (Zero Hourly Haggling)'}
              </p>
              <p className="text-xs sm:text-sm text-[#2B2F36] italic leading-relaxed">
                &ldquo;{result.deliverable.quickQuoteScript}&rdquo;
              </p>
            </section>
          </div>
        )}

        {/* 03. JOURNEY DELIVERABLE BODY */}
        {result.kind === 'journey' && (
          <div className="space-y-6">
            {/* 4-Stage Operational Journey Blueprint */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '01 · Plano Operativo del Recorrido en 4 Etapas'
                  : '01 · 4-Stage Operational Journey Blueprint'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Etapa' : 'Stage'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Acción Interna del Operador' : 'Internal Operator Action'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Punto de Contacto Proactivo' : 'Proactive Client Touchpoint'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.journeyStages.map((stage, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-mono font-semibold text-[#C85A28] align-top whitespace-nowrap">
                          {stage.stageLabel}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] align-top leading-relaxed">
                          {stage.internalAction}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {stage.clientTouchpoint}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Client-Facing "What to Expect" Map */}
            <section className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-4">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs
                    ? '02 · Mapa Cliente "Qué Esperar" (Listo Para Texto o Correo Tras Reserva)'
                    : '02 · Client-Facing "What to Expect" Map (Send Right After Booking)'}
                </p>
                <h4 className="font-display text-lg font-bold text-[#2B2F36]">
                  {result.deliverable.whatToExpectMap.headline}
                </h4>
                <p className="text-xs sm:text-sm text-[#5A606B] leading-relaxed">
                  {result.deliverable.whatToExpectMap.introNote}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#D4CFC4]">
                <div className="p-4 bg-[#FAF8F4] border border-[#D4CFC4] space-y-2.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                    {isEs ? 'Tu Camino Paso a Paso' : 'Your Step-by-Step Path'}
                  </p>
                  <ol className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                    {result.deliverable.whatToExpectMap.clientSteps.map((step, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono text-[#C85A28] shrink-0">0{idx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 bg-[#FAF8F4] border border-[#C85A28] space-y-2.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs ? 'Recordatorios Clave de Preparación' : 'Client Prep Reminders'}
                  </p>
                  <ul className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                    {result.deliverable.whatToExpectMap.prepReminders.map((rem, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono text-[#C85A28] shrink-0">+</span>
                        <span>{rem}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* 06. CONNECTING DELIVERABLE BODY */}
        {result.kind === 'connecting' && (
          <div className="space-y-6">
            {/* First-response templates */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '01 · Plantillas de primer contacto (Sin Cotización a Medida)'
                  : '01 · First replies for calls, messages and texts'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.deliverable.triageAutoResponders.map((item, idx) => (
                  <div
                    key={`${item.channel}-${idx}`}
                    className="p-4 bg-[#F4F1EA] border border-[#2B2F36] space-y-2"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                      {item.channel}
                    </p>
                    <p className="text-[11px] font-mono text-[#5A606B]">{item.trigger}</p>
                    <p className="text-xs text-[#2B2F36] italic leading-relaxed pt-2 border-t border-[#D4CFC4]">
                      &ldquo;{item.script}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4-Phase Consultative Sales Playbook */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '02 · Manual Consultivo de Ventas en 4 Fases (Hacia el Anticipo)'
                  : '02 · 4-Phase Consultative Sales Playbook (Calm Path to Paid Deposit)'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Fase' : 'Phase'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Objetivo' : 'Objective'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Guion Palabra por Palabra' : 'Word-for-Word Talk Track'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.salesPlaybookPhases.map((phase, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-mono font-semibold text-[#C85A28] align-top whitespace-nowrap">
                          {phase.phaseLabel}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {phase.objective}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] italic align-top leading-relaxed">
                          &ldquo;{phase.talkTrack}&rdquo;
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Price Objection Counter Cards */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '03 · Tarjetas Anti-Objeciones de Precio (Firmes · Cero Descuentos)'
                  : '03 · Price Objection Counter Cards (Firm · Zero Discounting)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.deliverable.objectionCounterCards.map((card, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#2B2F36] text-[#F4F1EA] flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <p className="font-display text-sm font-bold text-[#C85A28]">
                        {card.objection}
                      </p>
                      <p className="text-xs text-[#FAF8F4] italic leading-relaxed">
                        &ldquo;{card.firmCounterScript}&rdquo;
                      </p>
                    </div>
                    <p className="text-[11px] text-[#E8E3D8]/85 pt-2.5 border-t border-[#F4F1EA]/20 leading-relaxed">
                      <strong className="font-mono text-[#C85A28] uppercase">
                        {isEs ? 'Giro al Anticipo: ' : 'Pivot to Deposit: '}
                      </strong>
                      {card.pivotToDeposit}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 07. PROTECTION DELIVERABLE BODY */}
        {result.kind === 'protection' && (
          <div className="space-y-6">
            {/* Entity & Profit First Banking Separation Checklist */}
            <section className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '01 · Lista de Entidad Legal y Separación Bancaria (Profit First)'
                  : '01 · Entity & Profit First Banking Separation Checklist'}
              </p>
              <ul className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                {result.deliverable.entityAndBankingChecklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-[#C85A28] shrink-0">[ ]</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Insurance and contract questions */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '02 · Preguntas sobre seguros y contratos'
                  : '02 · Insurance and contract questions'}
              </p>
              <div className="border border-[#C85A28] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#C85A28] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Área de Riesgo' : 'Risk Area'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Brecha Detectada' : 'Point to check'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Acción Inmediata' : 'Immediate Action'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.insuranceAndContractAudit.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-semibold text-[#C85A28] align-top">
                          {row.riskArea}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {row.currentGap}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] align-top leading-relaxed">
                          {row.immediateAction}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* VIP Local Partner Handoff Plan (5 Vetted Nodes) */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '03 · Especialistas que puedes consultar'
                  : '03 · Specialists to consider'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Especialista' : 'Specialist'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Prioridad' : 'Priority'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Motivo de Introducción' : 'Trigger Reason'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.vipPartnerHandoffPlan.map((node, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-semibold text-[#2B2F36] align-top">
                          {node.partnerNode}
                        </td>
                        <td className="py-3 px-3 font-mono text-[#C85A28] align-top whitespace-nowrap">
                          {node.priority}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {node.triggerReason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Marketing Gate Reminder */}
            <section className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '04 · Regla de Activación de Marketing (Margen Interno Primero)'
                  : '04 · Marketing Activation Gate (Internal Margin First)'}
              </p>
              <p className="text-xs sm:text-sm text-[#FAF8F4] leading-relaxed">
                {result.deliverable.marketingGateReminder}
              </p>
            </section>
          </div>
        )}

        {/* 08. SCORECARD DELIVERABLE BODY (ADAPTIVE) */}
        {result.kind === 'scorecard' && (
          <div className="space-y-6">
            {/* Adaptive Mode Header Banner */}
            <section className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {result.deliverable.scorecardMode === 'Multi-Crew Shop'
                    ? isEs
                      ? 'Modo Adaptativo · Taller Multi-Cuadrilla (Tablero 3 Lentes)'
                      : 'Adaptive Mode · Multi-Crew / Trade Shop (3-Lens Scorecard)'
                    : isEs
                    ? 'Modo Adaptativo · Operador Independiente (Pulso Semanal 15 Min)'
                    : 'Adaptive Mode · Solo Operator (15-Minute Weekly Solo Pulse)'}
                </p>
                <span className="font-mono text-[11px] px-2.5 py-0.5 border border-[#C85A28] text-[#FAF8F4]">
                  {result.deliverable.scorecardMode}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E8E3D8] leading-relaxed">
                {result.deliverable.weeklyCadenceSummary}
              </p>
            </section>

            {/* Adaptive Metrics Table */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {result.deliverable.scorecardMode === 'Multi-Crew Shop'
                  ? isEs
                    ? '01 · Tablero Financiero de 3 Lentes (Caja · Margen · Utilización)'
                    : '01 · 3-Lens Adaptive Financial Scorecard (Cash · Job Margin · Crew Utilization)'
                  : isEs
                  ? '01 · Pulso Semanal de 15 Minutos (Métricas Esenciales)'
                  : '01 · 15-Minute Weekly Solo Pulse Metrics'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Lente' : 'Lens'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Métrica' : 'Metric'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Meta' : 'Target'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Fuente' : 'Data Source'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Acción Correctiva' : 'Red-Zone Action'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.metrics.map((metric, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-mono text-[#C85A28] align-top whitespace-nowrap">
                          {metric.lens}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#2B2F36] align-top">
                          {metric.metricName}
                        </td>
                        <td className="py-3 px-3 font-mono text-[#2B2F36] align-top whitespace-nowrap">
                          {metric.targetBenchmark}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {metric.dataSource}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] align-top leading-relaxed">
                          {metric.actionTrigger}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* QBO / CPA Handoff Spec */}
            <section className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {result.deliverable.scorecardMode === 'Multi-Crew Shop'
                  ? isEs
                    ? '02 · Especificación QuickBooks Online y Entrega a Contador (CPA)'
                    : '02 · QuickBooks Online & CPA Handoff Spec'
                  : isEs
                  ? '02 · Rutina Ligera de Registro y Entrega a Contador (CPA)'
                  : '02 · Weekly Ledger & CPA Prep Spec'}
              </p>
              <p className="text-xs sm:text-sm text-[#2B2F36] leading-relaxed">
                {result.deliverable.qboAndCpaHandoffSpec}
              </p>
            </section>
          </div>
        )}

        {/* HORIZON DELIVERABLE BODY */}
        {result.kind === 'horizon' && (
          <div className="space-y-6">
            {/* 12-Month North Star */}
            <section className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs ? '01 · Meta Norte a 12 Meses (Graduación)' : '01 · 12-Month Graduation North Star'}
              </p>
              <p className="text-sm sm:text-base font-semibold text-[#FAF8F4] leading-relaxed">
                {result.deliverable.twelveMonthNorthStar}
              </p>
            </section>

            {/* 12-Month Capacity & Hiring Trigger Roadmap */}
            <section className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs
                  ? '02 · Hoja de Ruta de Capacidad, Tarifas y Contratación (12 Meses)'
                  : '02 · 12-Month Capacity & Hiring Trigger Roadmap (Raise Rates vs. Hire)'}
              </p>
              <div className="border border-[#2B2F36] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#E8E3D8] border-b border-[#2B2F36] font-mono text-[11px] uppercase text-[#2B2F36]">
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Detonante de Ingreso / Capacidad' : 'Revenue / Utilization Trigger'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Subir Tarifas vs. Contratar' : 'Raise Rates vs. Hire Action'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isEs ? 'Rol o Cambio Operativo' : 'Target Role or Shift'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CFC4] bg-[#FAF8F4]">
                    {result.deliverable.capacityAndHiringRoadmap.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-mono font-semibold text-[#C85A28] align-top">
                          {row.triggerThreshold}
                        </td>
                        <td className="py-3 px-3 text-[#2B2F36] align-top leading-relaxed">
                          {row.raiseRatesOrHireAction}
                        </td>
                        <td className="py-3 px-3 text-[#5A606B] align-top leading-relaxed">
                          {row.targetRoleOrShift}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Questions for specialists + 3-Referral Reciprocity Loop */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-[#F4F1EA] border border-[#2B2F36] space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                  {isEs
                    ? '03 · Preguntas para especialistas'
                    : '03 · Questions for specialists'}
                </p>
                <ul className="space-y-2 text-xs text-[#2B2F36] leading-relaxed">
                  {result.deliverable.alumniVipPartnerAccess.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-[#C85A28] shrink-0">+</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 bg-[#F4F1EA] border border-[#C85A28] space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {isEs
                    ? '04 · Ciclo de Reciprocidad (3 Referidos)'
                    : '04 · 3-Referral Reciprocity Loop'}
                </p>
                <h4 className="font-display text-base font-bold text-[#2B2F36]">
                  {result.deliverable.referralReciprocityPrompt.headline}
                </h4>
                <div className="p-3 bg-[#FAF8F4] border border-[#2B2F36] text-xs text-[#2B2F36] italic leading-relaxed">
                  &ldquo;{result.deliverable.referralReciprocityPrompt.introMessageTemplate}&rdquo;
                </div>
                <ul className="space-y-1 text-xs text-[#5A606B]">
                  {result.deliverable.referralReciprocityPrompt.idealPeers.map((peer, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-mono text-[#C85A28] shrink-0">—</span>
                      <span>{peer}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}

        {/* Optional Internal Consultant QA Box */}
        {operator && showQa && (
          <section className="no-print p-4 bg-[#E8E3D8] border border-dashed border-[#2B2F36] space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
              {isEs
                ? 'Caja de QA Interno (Solo Operador Sorted Ventures)'
                : 'Internal Consultant QA Box (Operator Review Before Handoff)'}
            </p>
            <ul className="space-y-1.5 text-xs text-[#2B2F36] leading-relaxed">
              {reviewChecks.map((flag, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono text-[#C85A28] shrink-0">!</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
