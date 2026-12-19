import { useState } from 'react';
import { Check, Copy, Download, Eye, EyeOff, Mail, Printer } from 'lucide-react';
import {
  buildClientDeliveryEmail,
  buildStandaloneDeliverableHtml,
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
  defaultShowQa?: boolean;
}

export function DeliverableViewer({
  result,
  meta,
  defaultShowQa = false,
}: DeliverableViewerProps) {
  const isEs = result.lang === 'es';
  const [showQa, setShowQa] = useState(defaultShowQa);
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
    const { filename, html } = buildStandaloneDeliverableHtml(result, meta, showQa);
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
        </div>

        <button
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
        </button>
      </div>

      {/* Printable 1-Page Architectural Operational Asset */}
      <article className="print-brief-surface bg-[#FAF8F4] border border-[#2B2F36] p-6 sm:p-8 space-y-6 text-left">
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
                  : result.kind === 'systems'
                  ? isEs
                    ? 'Sorted Ventures · Bloque 2: Curar · 04. Sistemas'
                    : 'Sorted Ventures · Block 2: Curate · 04. Systems'
                  : isEs
                  ? 'Sorted Ventures · Bloque 3: Flujo de Caja · 05. Precios'
                  : 'Sorted Ventures · Block 3: Cashflow · 05. Pricing'}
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
            </section>

            {/* Top 1-2 Red-Zone Bottlenecks */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                {isEs
                  ? '02 · Fugas Prioritarias en Zona Roja'
                  : '02 · Priority Red-Zone Bottlenecks'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.deliverable.redZoneBottlenecks.map((leak, idx) => (
                  <div
                    key={`${leak.brickName}-${idx}`}
                    className="p-4 bg-[#F4F1EA] border border-[#C85A28] space-y-2"
                  >
                    <p className="font-mono text-[11px] text-[#C85A28]">
                      {leak.blockName} · {leak.brickName}
                    </p>
                    <p className="text-sm font-semibold text-[#2B2F36] leading-snug">
                      {leak.leakDiagnosis}
                    </p>
                    <p className="text-xs text-[#5A606B] leading-relaxed">
                      {leak.whyInternalFirst}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Discovered Buyer Segments */}
            <section className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                {isEs ? '03 · Segmentos de Clientes Detectados' : '03 · Discovered Buyer Segments'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.deliverable.discoveredBuyerSegments.map((seg, idx) => (
                  <div
                    key={`${seg.segment}-${idx}`}
                    className="p-4 bg-[#F4F1EA] border border-[#D4CFC4] space-y-1.5"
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
                  </div>
                ))}
              </div>
            </section>

            {/* Prescribed Bundle */}
            <section className="p-5 bg-[#2B2F36] text-[#F4F1EA] space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {isEs
                      ? '04 · Receta de Paquete a Tarifa Fija'
                      : '04 · Prescribed Flat-Fee Bundle'}
                  </p>
                  <h4 className="font-display text-xl font-bold mt-0.5">
                    {result.deliverable.prescribedBundle.bundleName}
                  </h4>
                </div>
                <span className="font-mono text-2xl font-semibold text-[#FAF8F4]">
                  {result.deliverable.prescribedBundle.price}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E8E3D8]/90 leading-relaxed">
                {result.deliverable.prescribedBundle.rationale}
              </p>
              <p className="font-mono text-[11px] text-[#E8E3D8]">
                {isEs ? 'Piezas incluidas: ' : 'Included bricks: '}
                {result.deliverable.prescribedBundle.includedBricks.join(' · ')}
              </p>
              <div className="pt-2 border-t border-[#F4F1EA]/20 text-xs text-[#E8E3D8]/85">
                <strong className="font-mono text-[#C85A28]">
                  {isEs ? '07. Protección en Paralelo: ' : '07. Parallel Protection: '}
                </strong>
                {result.deliverable.prescribedBundle.parallelProtectionNote}
              </div>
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

        {/* Optional Internal Consultant QA Box */}
        {showQa && result.deliverable.consultantQaFlags.length > 0 && (
          <section className="p-4 bg-[#E8E3D8] border border-dashed border-[#2B2F36] space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
              {isEs
                ? 'Caja de QA Interno (Solo Operador Sorted Ventures)'
                : 'Internal Consultant QA Box (Operator Review Before Handoff)'}
            </p>
            <ul className="space-y-1.5 text-xs text-[#2B2F36] leading-relaxed">
              {result.deliverable.consultantQaFlags.map((flag, idx) => (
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
