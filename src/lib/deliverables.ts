import type { DeliverableKind, IdealBuyerProfile, ScorecardOperatorMode } from './firebase';
import type { Lang } from './i18n';

export interface LaunchpadEvidence {
  question: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Q5' | 'Q6' | 'Q7' | 'Q8';
  excerpt: string;
  confirm: string;
}

// Reports saved before evidence was introduced have no citations.
export function evidenceLines(source: LaunchpadEvidence | undefined, es: boolean) {
  if (!source) return [];
  return [
    `${es ? 'Tu respuesta · P' : 'Your answer · Q'}${source.question.slice(1)} “${source.excerpt}”`,
    `${es ? 'Por confirmar en la llamada' : 'To check on the call'} · ${source.confirm}`,
  ];
}

export function launchpadLabels(es: boolean) {
  return {
    impact: es ? 'Posible efecto' : 'Possible impact',
    priorities: es ? 'Prioridades por revisar' : 'Priorities to review',
    buyers: es ? 'Posibles grupos de clientes' : 'Possible customer groups',
    option: es ? 'Opción para evaluar' : 'Option to consider',
    noPriorities: es ? 'Falta información para elegir una prioridad. La revisaremos en la llamada.' : 'We need more information to choose a priority. We’ll check this on the call.',
    noBuyers: es ? 'En la llamada revisaremos quién te compra y por qué.' : 'We’ll check who buys from you and why on the call.',
    noOption: es ? 'Por definir en la llamada' : 'Pending review on the call',
  };
}

export interface LaunchpadBuyerSegment {
  evidence?: LaunchpadEvidence;
  segment: string;
  buyingTrigger: string;
  marginPotential: string;
}

export interface LaunchpadRedZone {
  evidence?: LaunchpadEvidence;
  blockName: string;
  brickName: string;
  leakDiagnosis: string;
  whyInternalFirst: string;
}

export interface LaunchpadPrescribedBundle {
  evidence?: LaunchpadEvidence;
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
  snapshotEvidence?: LaunchpadEvidence;
  discoveredBuyerSegments: LaunchpadBuyerSegment[];
  redZoneBottlenecks: LaunchpadRedZone[];
  prescribedBundle: LaunchpadPrescribedBundle;
  immediateActions: string[];
  triageCallQuestions: string[];
  consultantQaFlags?: string[];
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
  consultantQaFlags?: string[];
}

export interface MenuTierItem {
  tierLabel: string;
  packageName: string;
  idealFor: string;
  inclusions: string[];
  scopeFence: string;
}

export interface MenuBespokeDecoy {
  name: string;
  positioningNote: string;
  startingAnchor: string;
}

export interface MenuRecurringOffer {
  name: string;
  cadence: string;
  valueHook: string;
}

export interface MenuDeliverable {
  documentTitle: string;
  commodityKillList: string[];
  tiers: MenuTierItem[];
  bespokeDecoyAnchor: MenuBespokeDecoy;
  recurringOffer: MenuRecurringOffer;
  consultantQaFlags?: string[];
}

export interface SystemsPhase {
  phaseLabel: string;
  checklistItems: string[];
}

export interface SystemsDeliverable {
  documentTitle: string;
  serviceStandardSummary: string;
  phases: SystemsPhase[];
  closeoutAndReviewTrigger: string;
  dayOneHireFieldGuide: string[];
  consultantQaFlags?: string[];
}

export interface PricingMatrixRow {
  tierOrItem: string;
  scopeSummary: string;
  multiplier: string;
  targetGrossMargin: string;
  pricingRule: string;
}

export interface PricingComplexityMultiplier {
  label: string;
  surcharge: string;
  trigger: string;
}

export interface PricingDeliverable {
  documentTitle: string;
  walkAwayMinimumFloor: string;
  depositAndPaymentRule: string;
  corePricingMatrix: PricingMatrixRow[];
  complexityMultipliers: PricingComplexityMultiplier[];
  quickQuoteScript: string;
  consultantQaFlags?: string[];
}

export interface JourneyStage {
  stageLabel: string;
  internalAction: string;
  clientTouchpoint: string;
}

export interface JourneyWhatToExpectMap {
  headline: string;
  introNote: string;
  clientSteps: string[];
  prepReminders: string[];
}

export interface JourneyDeliverable {
  documentTitle: string;
  journeyStages: JourneyStage[];
  whatToExpectMap: JourneyWhatToExpectMap;
  consultantQaFlags?: string[];
}

export interface ConnectingTriageScript {
  channel: string;
  trigger: string;
  script: string;
}

export interface ConnectingSalesPhase {
  phaseLabel: string;
  objective: string;
  talkTrack: string;
}

export interface ConnectingObjectionCard {
  objection: string;
  firmCounterScript: string;
  pivotToDeposit: string;
}

export interface ConnectingDeliverable {
  documentTitle: string;
  triageAutoResponders: ConnectingTriageScript[];
  salesPlaybookPhases: ConnectingSalesPhase[];
  objectionCounterCards: ConnectingObjectionCard[];
  consultantQaFlags?: string[];
}

export interface ProtectionAuditRow {
  riskArea: string;
  currentGap: string;
  immediateAction: string;
}

export interface ProtectionPartnerHandoff {
  partnerNode: string;
  priority: string;
  triggerReason: string;
}

export interface ProtectionDeliverable {
  documentTitle: string;
  entityAndBankingChecklist: string[];
  insuranceAndContractAudit: ProtectionAuditRow[];
  vipPartnerHandoffPlan: ProtectionPartnerHandoff[];
  marketingGateReminder: string;
  consultantQaFlags?: string[];
}

export interface ScorecardMetricRow {
  lens: string;
  metricName: string;
  targetBenchmark: string;
  dataSource: string;
  actionTrigger: string;
}

export interface ScorecardDeliverable {
  documentTitle: string;
  scorecardMode: ScorecardOperatorMode;
  weeklyCadenceSummary: string;
  metrics: ScorecardMetricRow[];
  qboAndCpaHandoffSpec: string;
  consultantQaFlags?: string[];
}

export interface HorizonCapacityMilestone {
  triggerThreshold: string;
  raiseRatesOrHireAction: string;
  targetRoleOrShift: string;
}

export interface HorizonReferralPrompt {
  headline: string;
  introMessageTemplate: string;
  idealPeers: string[];
}

export interface HorizonDeliverable {
  documentTitle: string;
  twelveMonthNorthStar: string;
  capacityAndHiringRoadmap: HorizonCapacityMilestone[];
  alumniVipPartnerAccess: string[];
  referralReciprocityPrompt: HorizonReferralPrompt;
  consultantQaFlags?: string[];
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

export interface MenuInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1KeepServices: string;
  q2KillList: string;
  q3TierIdeas: string;
  q4ScopeCreepFences: string;
  q5DecoyAndRecurring: string;
}

export interface SystemsInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1TargetService: string;
  q2LoadoutPrep: string;
  q3DeliveryRhythm: string;
  q4FinalQaWalkaway: string;
  q5DayOneHireRules: string;
}

export interface PricingInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1DirectCosts: string;
  q2TimeAndOverhead: string;
  q3CurrentRatesAndFloor: string;
  q4ComplexityTriggers: string;
  q5DepositAndTerms: string;
}

export interface JourneyInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1BookingToStart: string;
  q2PrepConfusion: string;
  q3DeliveryTouchpoints: string;
  q4UpdateChasing: string;
  q5PostJobCloseout: string;
}

export interface ConnectingInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1LeadChannels: string;
  q2FirstQuestions: string;
  q3TopObjections: string;
  q4WhereLeadsGhost: string;
  q5BookingGoal: string;
}

export interface ProtectionInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1EntityStructure: string;
  q2BankingSeparation: string;
  q3InsuranceCoverage: string;
  q4ContractsAndDeposits: string;
  q5NeededAdvisors: string;
}

export interface ScorecardInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  operatorMode: ScorecardOperatorMode;
  q1CurrentTracking: string;
  q2WeeklyTargets: string;
  q3JobMarginVisibility: string;
  q4FinancialBlindSpots: string;
  q5CadenceAndCpa: string;
}

export interface HorizonInputPayload {
  fullName: string;
  businessName: string;
  email?: string;
  q1WorkloadCeiling: string;
  q2TwelveMonthGoal: string;
  q3NextHireRole: string;
  q4DelegationBlockers: string;
  q5PeerReferralNetwork: string;
}

export type AnyDeliverablePayload =
  | LaunchpadDeliverable
  | PositioningDeliverable
  | MenuDeliverable
  | JourneyDeliverable
  | SystemsDeliverable
  | PricingDeliverable
  | ConnectingDeliverable
  | ProtectionDeliverable
  | ScorecardDeliverable
  | HorizonDeliverable;

export type AnyInputPayload =
  | LaunchpadInputPayload
  | PositioningInputPayload
  | MenuInputPayload
  | JourneyInputPayload
  | SystemsInputPayload
  | PricingInputPayload
  | ConnectingInputPayload
  | ProtectionInputPayload
  | ScorecardInputPayload
  | HorizonInputPayload;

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
    }
  | {
      kind: 'menu';
      lang: Lang;
      generatedAt: string;
      deliverable: MenuDeliverable;
    }
  | {
      kind: 'journey';
      lang: Lang;
      generatedAt: string;
      deliverable: JourneyDeliverable;
    }
  | {
      kind: 'systems';
      lang: Lang;
      generatedAt: string;
      deliverable: SystemsDeliverable;
    }
  | {
      kind: 'pricing';
      lang: Lang;
      generatedAt: string;
      deliverable: PricingDeliverable;
    }
  | {
      kind: 'connecting';
      lang: Lang;
      generatedAt: string;
      deliverable: ConnectingDeliverable;
    }
  | {
      kind: 'protection';
      lang: Lang;
      generatedAt: string;
      deliverable: ProtectionDeliverable;
    }
  | {
      kind: 'scorecard';
      lang: Lang;
      generatedAt: string;
      deliverable: ScorecardDeliverable;
    }
  | {
      kind: 'horizon';
      lang: Lang;
      generatedAt: string;
      deliverable: HorizonDeliverable;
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
  kind: 'menu',
  lang: Lang,
  data: MenuInputPayload
): Promise<{ kind: 'menu'; lang: Lang; generatedAt: string; deliverable: MenuDeliverable }>;
export async function generateAutomatedDeliverable(
  kind: 'journey',
  lang: Lang,
  data: JourneyInputPayload
): Promise<{ kind: 'journey'; lang: Lang; generatedAt: string; deliverable: JourneyDeliverable }>;
export async function generateAutomatedDeliverable(
  kind: 'systems',
  lang: Lang,
  data: SystemsInputPayload
): Promise<{ kind: 'systems'; lang: Lang; generatedAt: string; deliverable: SystemsDeliverable }>;
export async function generateAutomatedDeliverable(
  kind: 'pricing',
  lang: Lang,
  data: PricingInputPayload
): Promise<{ kind: 'pricing'; lang: Lang; generatedAt: string; deliverable: PricingDeliverable }>;
export async function generateAutomatedDeliverable(
  kind: 'connecting',
  lang: Lang,
  data: ConnectingInputPayload
): Promise<{
  kind: 'connecting';
  lang: Lang;
  generatedAt: string;
  deliverable: ConnectingDeliverable;
}>;
export async function generateAutomatedDeliverable(
  kind: 'protection',
  lang: Lang,
  data: ProtectionInputPayload
): Promise<{
  kind: 'protection';
  lang: Lang;
  generatedAt: string;
  deliverable: ProtectionDeliverable;
}>;
export async function generateAutomatedDeliverable(
  kind: 'scorecard',
  lang: Lang,
  data: ScorecardInputPayload
): Promise<{
  kind: 'scorecard';
  lang: Lang;
  generatedAt: string;
  deliverable: ScorecardDeliverable;
}>;
export async function generateAutomatedDeliverable(
  kind: 'horizon',
  lang: Lang,
  data: HorizonInputPayload
): Promise<{ kind: 'horizon'; lang: Lang; generatedAt: string; deliverable: HorizonDeliverable }>;
export async function generateAutomatedDeliverable(
  kind: DeliverableKind,
  lang: Lang,
  data: AnyInputPayload
): Promise<GeneratedDeliverableResult> {
  const response = await fetch('/api/deliverables/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, lang, data }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    kind?: DeliverableKind;
    lang?: Lang;
    generatedAt?: string;
    deliverable?: AnyDeliverablePayload;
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
  preview = false
): { filename: string; html: string } {
  const isEs = result.lang === 'es';
  const dateLabel = new Date(result.generatedAt).toLocaleDateString(isEs ? 'es-US' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  let bodyHtml = '';
  let suffix = 'deliverable';

  if (result.kind === 'launchpad') {
    suffix = 'launchpad-roadmap';
    const d = result.deliverable;
    const labels = launchpadLabels(isEs);
    const evidenceHtml = (source?: LaunchpadEvidence) => evidenceLines(source, isEs)
      .map(line => `<p class="evidence">${escapeHtml(line)}</p>`).join('');
    const segmentsHtml = d.discoveredBuyerSegments
      .map(
        (s) => `
        <div class="card">
          <div class="card-title">${escapeHtml(s.segment)}</div>
          <p><strong>${isEs ? 'Detonante:' : 'Trigger:'}</strong> ${escapeHtml(s.buyingTrigger)}</p>
          <p><strong>${isEs ? 'Potencial de Margen:' : 'Margin Potential:'}</strong> ${escapeHtml(s.marginPotential)}</p>
          ${evidenceHtml(s.evidence)}
        </div>`
      )
      .join('');

    const leaksHtml = d.redZoneBottlenecks
      .map(
        (r) => `
        <div class="card redzone">
          <div class="kicker">${escapeHtml(r.blockName)} · ${escapeHtml(r.brickName)}</div>
          <p class="strong">${escapeHtml(r.leakDiagnosis)}</p>
          <p class="muted"><strong>${labels.impact}</strong> · ${escapeHtml(r.whyInternalFirst)}</p>
          ${evidenceHtml(r.evidence)}
        </div>`
      )
      .join('');

    const actionsHtml = d.immediateActions
      .map((a, i) => `<li><strong>0${i + 1}.</strong> ${escapeHtml(a)}</li>`)
      .join('');

    const triageHtml = d.triageCallQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join('');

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
        ${evidenceHtml(d.snapshotEvidence)}
      </section>

      <section class="section">
        <div class="kicker">02 · ${labels.priorities}</div>
        <div class="grid-2">${leaksHtml || labels.noPriorities}</div>
      </section>

      <section class="section">
        <div class="kicker">03 · ${labels.buyers}</div>
        <div class="grid-2">${segmentsHtml || labels.noBuyers}</div>
      </section>

      <section class="section bundle">
        <div class="kicker">04 · ${labels.option}</div>
        <div class="bundle-head">
          <h2>${escapeHtml(d.prescribedBundle.bundleName || labels.noOption)}</h2>
          <div class="price">${escapeHtml(d.prescribedBundle.price)}</div>
        </div>
        <p>${escapeHtml(d.prescribedBundle.rationale)}</p>
        ${evidenceHtml(d.prescribedBundle.evidence)}
        ${d.prescribedBundle.includedBricks.length ? `<p class="mono-line">${isEs ? 'Incluye:' : 'Includes:'} ${escapeHtml(d.prescribedBundle.includedBricks.join(' · '))}</p>` : ''}
        ${d.prescribedBundle.parallelProtectionNote ? `<p class="muted"><strong>${isEs ? '07. Protección en Paralelo:' : '07. Parallel Protection:'}</strong> ${escapeHtml(d.prescribedBundle.parallelProtectionNote)}</p>` : ''}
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
    `;
  } else if (result.kind === 'positioning') {
    suffix = 'positioning-charter';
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
    `;
  } else if (result.kind === 'menu') {
    suffix = 'tiered-service-menu';
    const d = result.deliverable;
    const killHtml = d.commodityKillList
      .map((item) => `<li>× ${escapeHtml(item)}</li>`)
      .join('');

    const tiersHtml = d.tiers
      .map(
        (t) => `
        <div class="card">
          <div class="kicker">${escapeHtml(t.tierLabel)}</div>
          <div class="card-title">${escapeHtml(t.packageName)}</div>
          <p class="muted" style="margin-bottom:8px;"><strong>${isEs ? 'Ideal para:' : 'Ideal for:'}</strong> ${escapeHtml(t.idealFor)}</p>
          <ul class="clean-list">${t.inclusions.map((inc) => `<li>+ ${escapeHtml(inc)}</li>`).join('')}</ul>
          <div class="fence-box"><strong>${isEs ? 'Cerco de Alcance:' : 'Scope Fence:'}</strong> ${escapeHtml(t.scopeFence)}</div>
        </div>`
      )
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 1: IDENTIDAD · 02. MENÚ' : 'BLOCK 1: IDENTITY · 02. MENU'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section">
        <div class="kicker">${isEs ? '01 · Paquetes de Alcance Fijo (Bueno / Mejor / Óptimo)' : '01 · Fixed-Scope Packages (Good / Better / Best)'}</div>
        <div class="grid-3">${tiersHtml}</div>
      </section>

      <section class="section grid-2">
        <div class="card bundle">
          <div class="kicker">${isEs ? '02 · Ancla Decoy de Alto Valor' : '02 · High-Ticket Bespoke Decoy Anchor'}</div>
          <div class="bundle-head">
            <h2>${escapeHtml(d.bespokeDecoyAnchor.name)}</h2>
            <div class="price" style="font-size:16px;">${escapeHtml(d.bespokeDecoyAnchor.startingAnchor)}</div>
          </div>
          <p class="muted">${escapeHtml(d.bespokeDecoyAnchor.positioningNote)}</p>
        </div>
        <div class="card">
          <div class="kicker">${isEs ? '03 · Oferta Recurrente / Mantenimiento' : '03 · Recurring / Continuity Offer'}</div>
          <div class="card-title">${escapeHtml(d.recurringOffer.name)}</div>
          <p class="mono-line" style="margin-bottom:6px;">${escapeHtml(d.recurringOffer.cadence)}</p>
          <p class="muted">${escapeHtml(d.recurringOffer.valueHook)}</p>
        </div>
      </section>

      <section class="section card redzone">
        <div class="kicker">${isEs ? '04 · Lista de Eliminación 80/20 (Trabajos de Bajo Margen)' : '04 · 80/20 Commodity Kill List (Officially Eliminated)'}</div>
        <ul class="clean-list">${killHtml}</ul>
      </section>
    `;
  } else if (result.kind === 'journey') {
    suffix = 'client-journey-blueprint';
    const d = result.deliverable;
    const stagesHtml = d.journeyStages
      .map(
        (st) => `
        <tr>
          <td><strong>${escapeHtml(st.stageLabel)}</strong></td>
          <td>${escapeHtml(st.internalAction)}</td>
          <td>${escapeHtml(st.clientTouchpoint)}</td>
        </tr>`
      )
      .join('');

    const clientStepsHtml = d.whatToExpectMap.clientSteps
      .map((s, idx) => `<li><strong>0${idx + 1}.</strong> ${escapeHtml(s)}</li>`)
      .join('');
    const prepRemindersHtml = d.whatToExpectMap.prepReminders
      .map((r) => `<li>+ ${escapeHtml(r)}</li>`)
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 2: EXPERIENCIA · 03. RECORRIDO' : 'BLOCK 2: CURATE · 03. JOURNEY'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section">
        <div class="kicker">${isEs ? '01 · Plano Operativo del Recorrido en 4 Etapas' : '01 · 4-Stage Operational Journey Blueprint'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Etapa' : 'Stage'}</th>
              <th>${isEs ? 'Acción Interna del Operador' : 'Internal Operator Action'}</th>
              <th>${isEs ? 'Punto de Contacto al Cliente' : 'Proactive Client Touchpoint'}</th>
            </tr>
          </thead>
          <tbody>${stagesHtml}</tbody>
        </table>
      </section>

      <section class="section bundle">
        <div class="kicker">${isEs ? '02 · Mapa Cliente "Qué Esperar" (Listo Para Enviar Tras Reserva)' : '02 · Client-Facing "What to Expect" Map (Send Right After Booking)'}</div>
        <h2 style="margin-bottom:8px;">${escapeHtml(d.whatToExpectMap.headline)}</h2>
        <p class="muted" style="margin-bottom:14px;">${escapeHtml(d.whatToExpectMap.introNote)}</p>
        <div class="grid-2">
          <div class="card">
            <div class="kicker">${isEs ? 'Tu Camino Paso a Paso' : 'Your Step-by-Step Path'}</div>
            <ul class="clean-list">${clientStepsHtml}</ul>
          </div>
          <div class="card">
            <div class="kicker">${isEs ? 'Lista Rápida de Preparación' : 'Quick Prep Reminders'}</div>
            <ul class="clean-list">${prepRemindersHtml}</ul>
          </div>
        </div>
      </section>
    `;
  } else if (result.kind === 'systems') {
    suffix = 'operating-checklist';
    const d = result.deliverable;
    const phasesHtml = d.phases
      .map(
        (p) => `
        <div class="card">
          <div class="kicker">${escapeHtml(p.phaseLabel)}</div>
          <ul class="clean-list">
            ${p.checklistItems
              .map(
                (item) =>
                  `<li class="check-item"><span class="checkbox">[ ]</span> <span>${escapeHtml(item)}</span></li>`
              )
              .join('')}
          </ul>
        </div>`
      )
      .join('');

    const dayOneHtml = d.dayOneHireFieldGuide
      .map((rule, i) => `<li><strong>0${i + 1}.</strong> ${escapeHtml(rule)}</li>`)
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 2: EXPERIENCIA · 04. SISTEMAS' : 'BLOCK 2: CURATE · 04. SYSTEMS'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section">
        <div class="kicker">${isEs ? '01 · Estándar de Servicio' : '01 · Core Service Standard'}</div>
        <p class="lead">${escapeHtml(d.serviceStandardSummary)}</p>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '02 · Lista de Ejecución en 3 Fases' : '02 · 3-Phase Execution Checklist'}</div>
        <div class="grid-3">${phasesHtml}</div>
      </section>

      <section class="section bundle">
        <div class="kicker">${isEs ? '03 · Cierre, Cobro y Reseña' : '03 · Closeout, Payment & Review Trigger'}</div>
        <p class="strong" style="margin:0;">${escapeHtml(d.closeoutAndReviewTrigger)}</p>
      </section>

      <section class="section card">
        <div class="kicker">${isEs ? '04 · Guía de Campo Día Uno (Estándares Innegociables)' : '04 · Day-One Hire Field Guide (Non-Negotiable Rules)'}</div>
        <ul class="clean-list">${dayOneHtml}</ul>
      </section>
    `;
  } else if (result.kind === 'pricing') {
    suffix = 'pricing-quoting-engine';
    const d = result.deliverable;
    const matrixRows = d.corePricingMatrix
      .map(
        (row) => `
        <tr>
          <td><strong>${escapeHtml(row.tierOrItem)}</strong></td>
          <td>${escapeHtml(row.scopeSummary)}</td>
          <td class="mono-line">${escapeHtml(row.multiplier)}</td>
          <td class="mono-line">${escapeHtml(row.targetGrossMargin)}</td>
          <td>${escapeHtml(row.pricingRule)}</td>
        </tr>`
      )
      .join('');

    const multipliersHtml = d.complexityMultipliers
      .map(
        (m) => `
        <div class="card redzone">
          <div class="bundle-head" style="margin-bottom:4px;">
            <div class="card-title" style="margin:0;">${escapeHtml(m.label)}</div>
            <div class="price" style="font-size:18px;">${escapeHtml(m.surcharge)}</div>
          </div>
          <p class="muted">${escapeHtml(m.trigger)}</p>
        </div>`
      )
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 3: FLUJO DE CAJA · 05. PRECIOS' : 'BLOCK 3: CASHFLOW · 05. PRICING'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section grid-2">
        <div class="card bundle">
          <div class="kicker">${isEs ? 'Piso Mínimo de Salida' : 'Walk-Away Minimum Floor'}</div>
          <p class="strong" style="margin:0;">${escapeHtml(d.walkAwayMinimumFloor)}</p>
        </div>
        <div class="card">
          <div class="kicker">${isEs ? 'Regla de Anticipo y Saldo Final' : 'Deposit & Final Balance Rule'}</div>
          <p class="strong" style="margin:0;">${escapeHtml(d.depositAndPaymentRule)}</p>
        </div>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? 'Matriz de Precios de Tarifa Fija' : 'Core Flat-Rate Pricing Matrix'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Nivel / Servicio' : 'Tier / Item'}</th>
              <th>${isEs ? 'Alcance' : 'Scope Summary'}</th>
              <th>${isEs ? 'Mult.' : 'Multiplier'}</th>
              <th>${isEs ? 'Margen' : 'Target Margin'}</th>
              <th>${isEs ? 'Regla de Cotización' : 'Pricing Rule'}</th>
            </tr>
          </thead>
          <tbody>${matrixRows}</tbody>
        </table>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? 'Multiplicadores de Complejidad' : 'Complexity Multipliers'}</div>
        <div class="grid-3">${multipliersHtml}</div>
      </section>

      <section class="section script-box">
        <div class="kicker">${isEs ? 'Guion de Cotización Rápida (Tarifa Fija)' : 'Quick-Quote Flat-Rate Script'}</div>
        <p style="margin:0;">"${escapeHtml(d.quickQuoteScript)}"</p>
      </section>
    `;
  } else if (result.kind === 'connecting') {
    suffix = 'external-sales-playbook';
    const d = result.deliverable;
    const triageHtml = d.triageAutoResponders
      .map(
        (t) => `
        <div class="card">
          <div class="kicker">${escapeHtml(t.channel)}</div>
          <p class="muted" style="margin-bottom:8px;"><strong>${isEs ? 'Uso:' : 'Trigger:'}</strong> ${escapeHtml(t.trigger)}</p>
          <p style="margin:0;font-size:13px;">"${escapeHtml(t.script)}"</p>
        </div>`
      )
      .join('');

    const playbookRows = d.salesPlaybookPhases
      .map(
        (p) => `
        <tr>
          <td><strong>${escapeHtml(p.phaseLabel)}</strong></td>
          <td>${escapeHtml(p.objective)}</td>
          <td>"${escapeHtml(p.talkTrack)}"</td>
        </tr>`
      )
      .join('');

    const objectionHtml = d.objectionCounterCards
      .map(
        (o) => `
        <div class="card redzone">
          <div class="card-title">${escapeHtml(o.objection)}</div>
          <p style="margin:0 0 8px;font-size:13px;">"${escapeHtml(o.firmCounterScript)}"</p>
          <p class="muted"><strong>${isEs ? 'Giro al Anticipo:' : 'Pivot to Deposit:'}</strong> ${escapeHtml(o.pivotToDeposit)}</p>
        </div>`
      )
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 3: FLUJO DE CAJA · 06. CONEXIÓN' : 'BLOCK 3: CASHFLOW · 06. CONNECTING'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section">
        <div class="kicker">${isEs ? '01 · Plantillas de primer contacto' : '01 · First-response templates'}</div>
        <div class="grid-3">${triageHtml}</div>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '02 · Manual Consultivo de Ventas en 4 Fases' : '02 · 4-Phase Consultative Sales Playbook'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Fase' : 'Phase'}</th>
              <th>${isEs ? 'Objetivo' : 'Objective'}</th>
              <th>${isEs ? 'Guion Directo' : 'Talk Track'}</th>
            </tr>
          </thead>
          <tbody>${playbookRows}</tbody>
        </table>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '03 · Tarjetas Anti-Objeciones de Precio (Cero Descuentos)' : '03 · Price Objection Counter Cards (Zero Discounting)'}</div>
        <div class="grid-3">${objectionHtml}</div>
      </section>
    `;
  } else if (result.kind === 'protection') {
    suffix = 'protection-partner-plan';
    const d = result.deliverable;
    const checklistHtml = d.entityAndBankingChecklist
      .map((item) => `<li class="check-item"><span class="checkbox">[ ]</span> <span>${escapeHtml(item)}</span></li>`)
      .join('');

    const auditRows = d.insuranceAndContractAudit
      .map(
        (row) => `
        <tr>
          <td><strong>${escapeHtml(row.riskArea)}</strong></td>
          <td>${escapeHtml(row.currentGap)}</td>
          <td>${escapeHtml(row.immediateAction)}</td>
        </tr>`
      )
      .join('');

    const partnerRows = d.vipPartnerHandoffPlan
      .map(
        (p) => `
        <tr>
          <td><strong>${escapeHtml(p.partnerNode)}</strong></td>
          <td class="mono-line">${escapeHtml(p.priority)}</td>
          <td>${escapeHtml(p.triggerReason)}</td>
        </tr>`
      )
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 4: PROPIEDAD · 07. PROTECCIÓN' : 'BLOCK 4: OWNERSHIP · 07. PROTECTION'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section card">
        <div class="kicker">${isEs ? '01 · Lista de Entidad Legal y Separación Bancaria (Profit First)' : '01 · Entity & Profit First Banking Separation Checklist'}</div>
        <ul class="clean-list">${checklistHtml}</ul>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '02 · Preguntas sobre seguros y contratos' : '02 · Insurance and contract questions'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Área de Riesgo' : 'Risk Area'}</th>
              <th>${isEs ? 'Punto por revisar' : 'Point to check'}</th>
              <th>${isEs ? 'Acción Inmediata' : 'Immediate Action'}</th>
            </tr>
          </thead>
          <tbody>${auditRows}</tbody>
        </table>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '03 · Especialistas que puedes consultar' : '03 · Specialists to consider'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Especialista Local' : 'Specialist'}</th>
              <th>${isEs ? 'Prioridad' : 'Priority'}</th>
              <th>${isEs ? 'Motivo de Activación' : 'Trigger Reason'}</th>
            </tr>
          </thead>
          <tbody>${partnerRows}</tbody>
        </table>
      </section>

      <section class="section bundle">
        <div class="kicker">${isEs ? '04 · Regla de Activación de Marketing' : '04 · Marketing Activation Gate'}</div>
        <p class="strong" style="margin:0;">${escapeHtml(d.marketingGateReminder)}</p>
      </section>
    `;
  } else if (result.kind === 'scorecard') {
    suffix = 'executive-scorecard';
    const d = result.deliverable;
    const isMultiCrew = d.scorecardMode === 'Multi-Crew Shop';
    const modeLabel = isMultiCrew
      ? isEs
        ? 'Taller Multi-Cuadrilla · Tablero 3 Lentes'
        : 'Multi-Crew Shop · 3-Lens Adaptive Scorecard'
      : isEs
      ? 'Operador Independiente · Pulso Semanal 15 Min'
      : 'Solo Operator · 15-Minute Weekly Solo Pulse';

    const metricRows = d.metrics
      .map(
        (m) => `
        <tr>
          <td class="mono-line">${escapeHtml(m.lens)}</td>
          <td><strong>${escapeHtml(m.metricName)}</strong></td>
          <td class="mono-line">${escapeHtml(m.targetBenchmark)}</td>
          <td>${escapeHtml(m.dataSource)}</td>
          <td>${escapeHtml(m.actionTrigger)}</td>
        </tr>`
      )
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'BLOQUE 4: PROPIEDAD · 08. TABLERO' : 'BLOCK 4: OWNERSHIP · 08. SCORECARD'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section bundle">
        <div class="kicker">${escapeHtml(modeLabel)}</div>
        <p class="strong" style="margin:0;">${escapeHtml(d.weeklyCadenceSummary)}</p>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '01 · Métricas Semanales de Control Ejecutivo' : '01 · Weekly Executive Steering Metrics'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Lente' : 'Lens'}</th>
              <th>${isEs ? 'Métrica' : 'Metric'}</th>
              <th>${isEs ? 'Meta' : 'Target'}</th>
              <th>${isEs ? 'Fuente' : 'Data Source'}</th>
              <th>${isEs ? 'Acción si Baja' : 'Red-Zone Action'}</th>
            </tr>
          </thead>
          <tbody>${metricRows}</tbody>
        </table>
      </section>

      <section class="section card">
        <div class="kicker">${isMultiCrew ? (isEs ? '02 · Especificación QuickBooks Online y Entrega a Contador (CPA)' : '02 · QuickBooks Online & CPA Handoff Spec') : (isEs ? '02 · Rutina Ligera de Registro y Entrega a Contador' : '02 · Weekly Ledger & CPA Prep Spec')}</div>
        <p style="margin:0;font-size:13px;">${escapeHtml(d.qboAndCpaHandoffSpec)}</p>
      </section>
    `;
  } else {
    suffix = 'horizon-graduation-roadmap';
    const d = result.deliverable;
    const roadmapRows = d.capacityAndHiringRoadmap
      .map(
        (m) => `
        <tr>
          <td><strong>${escapeHtml(m.triggerThreshold)}</strong></td>
          <td>${escapeHtml(m.raiseRatesOrHireAction)}</td>
          <td>${escapeHtml(m.targetRoleOrShift)}</td>
        </tr>`
      )
      .join('');

    const alumniHtml = d.alumniVipPartnerAccess
      .map((item) => `<li>+ ${escapeHtml(item)}</li>`)
      .join('');

    const peersHtml = d.referralReciprocityPrompt.idealPeers
      .map((p) => `<li>— ${escapeHtml(p)}</li>`)
      .join('');

    bodyHtml = `
      <header class="doc-header">
        <div>
          <div class="brand">SORTED VENTURES · ${isEs ? 'ANILLO EXTERIOR · HORIZONTE' : 'OUTER RING · HORIZON'}</div>
          <h1>${escapeHtml(d.documentTitle)}</h1>
        </div>
        <div class="meta">
          <div>${escapeHtml(meta.businessName)}</div>
          <div>${escapeHtml(meta.fullName)} · ${escapeHtml(dateLabel)}</div>
        </div>
      </header>

      <section class="section bundle">
        <div class="kicker">${isEs ? '01 · Meta Norte a 12 Meses' : '01 · 12-Month North Star'}</div>
        <p class="lead" style="margin:0;">${escapeHtml(d.twelveMonthNorthStar)}</p>
      </section>

      <section class="section">
        <div class="kicker">${isEs ? '02 · Hoja de Ruta de Capacidad, Tarifas y Contratación' : '02 · 12-Month Capacity & Hiring Trigger Roadmap'}</div>
        <table>
          <thead>
            <tr>
              <th>${isEs ? 'Detonante de Ingreso / Capacidad' : 'Revenue / Utilization Trigger'}</th>
              <th>${isEs ? 'Subir Tarifas vs. Contratar' : 'Raise Rates vs. Hire Move'}</th>
              <th>${isEs ? 'Rol o Cambio Operativo' : 'Target Role or Shift'}</th>
            </tr>
          </thead>
          <tbody>${roadmapRows}</tbody>
        </table>
      </section>

      <section class="section grid-2">
        <div class="card">
          <div class="kicker">${isEs ? '03 · Preguntas para especialistas' : '03 · Questions for specialists'}</div>
          <ul class="clean-list">${alumniHtml}</ul>
        </div>
        <div class="card redzone">
          <div class="kicker">${isEs ? '04 · Ciclo de Reciprocidad (3 Referidos)' : '04 · 3-Referral Reciprocity Loop'}</div>
          <div class="card-title">${escapeHtml(d.referralReciprocityPrompt.headline)}</div>
          <div class="script-box" style="margin:8px 0 10px;">"${escapeHtml(d.referralReciprocityPrompt.introMessageTemplate)}"</div>
          <ul class="clean-list">${peersHtml}</ul>
        </div>
      </section>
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
    .sheet { max-width: 960px; margin: 0 auto; background: #FAF8F4; border: 1px solid #2B2F36; padding: 36px; }
    .doc-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; border-bottom: 2px solid #2B2F36; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; letter-spacing: 0.12em; color: #C85A28; margin-bottom: 6px; }
    h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
    h2 { margin: 0; font-size: 20px; }
    .meta { text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #5A606B; }
    .section { margin-bottom: 22px; }
    .kicker { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #C85A28; margin-bottom: 8px; }
    .lead, .statement { font-size: 16px; margin: 0 0 10px; font-weight: 600; color: #2B2F36; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .card { border: 1px solid #D4CFC4; background: #F4F1EA; padding: 16px; }
    .card.redzone { border-color: #C85A28; }
    .card-title { font-weight: 700; margin-bottom: 6px; }
    .strong { font-weight: 600; margin: 0 0 6px; }
    .evidence { margin: 6px 0 0; padding-left: 9px; border-left: 2px solid #ad491e; font-size: 13px; overflow-wrap: anywhere; }
    .muted { color: #5A606B; font-size: 13px; margin: 0; }
    .bundle { border: 1px solid #2B2F36; padding: 18px; background: #F4F1EA; }
    .bundle-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 8px; }
    .price { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 22px; font-weight: 700; color: #C85A28; }
    .mono-line { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #2B2F36; }
    .clean-list { list-style: none; padding: 0; margin: 0; font-size: 13px; }
    .clean-list li { margin-bottom: 8px; }
    .check-item { display: flex; gap: 8px; align-items: flex-start; }
    .fence-box { margin-top: 10px; padding-top: 8px; border-top: 1px solid #D4CFC4; font-size: 12px; color: #2B2F36; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border: 1px solid #D4CFC4; padding: 10px; text-align: left; vertical-align: top; }
    th { background: #E8E3D8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; text-transform: uppercase; }
    .flag-row { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid #D4CFC4; font-size: 13px; }
    .checkbox { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #C85A28; white-space: nowrap; }
    .rule { font-size: 13px; margin-top: 12px; }
    .script-box { margin-top: 12px; padding: 14px; background: #FAF8F4; border: 1px solid #2B2F36; font-size: 13px; }
    .sheet { overflow-wrap: anywhere; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 0; } }
    @media screen and (max-width: 760px) { .grid-2, .grid-3 { grid-template-columns: 1fr; } .doc-header { flex-direction: column; align-items: flex-start; } .meta { text-align: left; } }
    .launchpad .grid-2 > :only-child { grid-column: 1 / -1; }
    @media print {
      .launchpad, .launchpad p, .launchpad ul { line-height: 1.28; font-size: 10pt; }
      .launchpad .section, .launchpad .doc-header { margin-bottom: 10px; break-inside: avoid; }
      .launchpad .card, .launchpad .bundle { padding: 8px; }
      .launchpad .kicker, .launchpad p, .launchpad li { margin: 3px 0; }
      .launchpad .grid-2 { gap: 8px; }
    }
  </style>
</head>
<body>
  <article class="sheet${result.kind === 'launchpad' ? ' launchpad' : ''}">
    ${preview ? '<p class="kicker">' + (isEs ? 'Borrador para revisión' : 'Draft for review') + '</p>' : ''}
    ${bodyHtml}
  </article>
</body>
</html>`;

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
  let subject = '';
  let body = '';

  if (result.kind === 'launchpad') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Hoja de Ruta Launchpad — ${meta.businessName} | Sorted Ventures`
      : `Your Launchpad Spiral Roadmap — ${meta.businessName} | Sorted Ventures`;

    const labels = launchpadLabels(isEs);
    const option = d.prescribedBundle;
    const priorities = d.redZoneBottlenecks.map((r, i) => [
      `${i + 1}. ${r.blockName} (${r.brickName}) — ${r.leakDiagnosis}`,
      `${labels.impact} · ${r.whyInternalFirst}`, ...evidenceLines(r.evidence, isEs),
    ].join('\n'));
    const buyers = d.discoveredBuyerSegments.map(group => [
      `${group.segment} — ${group.buyingTrigger}`, group.marginPotential,
      ...evidenceLines(group.evidence, isEs),
    ].join('\n'));

    body = [
      isEs ? `Hola ${meta.fullName},` : `Hi ${meta.fullName},`,
      isEs ? `Aquí tienes tu plan Launchpad para ${meta.businessName}.` : `Here’s your Launchpad plan for ${meta.businessName}.`,
      [d.executiveSnapshot, ...evidenceLines(d.snapshotEvidence, isEs)].join('\n'),
      [labels.priorities, priorities.join('\n\n') || labels.noPriorities].join('\n'),
      [labels.buyers, buyers.join('\n\n') || labels.noBuyers].join('\n'),
      [labels.option, option.bundleName ? `${option.bundleName} (${option.price})` : labels.noOption,
        option.rationale, ...evidenceLines(option.evidence, isEs)].join('\n'),
      d.immediateActions.length ? [
        isEs ? 'Acciones para los próximos 7 días' : 'Actions for the next 7 days',
        ...d.immediateActions.map((a, i) => `${i + 1}. ${a}`),
      ].join('\n') : '',
      isEs ? 'Descontamos los $195 de Launchpad si compras un paquete dentro de los 7 días naturales de recibir tu plan revisado. Se excluye la pieza individual de $250.'
        : 'Your $195 Launchpad fee applies to a bundle purchased within 7 calendar days of receiving your reviewed plan. The $250 standalone service is excluded.',
      '— Sorted Ventures',
    ].filter(Boolean).join('\n\n');
  } else if (result.kind === 'positioning') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Carta de 01. Posicionamiento — ${meta.businessName} | Sorted Ventures`
      : `Your 01. Positioning Charter — ${meta.businessName} | Sorted Ventures`;

    const redFlagsText = d.antiAvatarChecklist
      .map((f, i) => `${i + 1}. ${f.redFlag} (${f.phoneFilterCue})`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Carta de Posicionamiento Estratégico (01. Posicionamiento) para ${meta.businessName}.\n\nDECLARACIÓN DE IDENTIDAD\n${d.specialistIdentityStatement}\n\nESTÁNDAR INNEGOCIABLE\n${d.signatureStandardStatement}\n\n5 BANDERAS ROJAS ANTI-AVATAR\n${redFlagsText}\n\nGUION DE RECHAZO CORTÉS\n"${d.politeDeclineScript}"\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 01. Positioning Strategic Charter for ${meta.businessName}.\n\nSPECIALIST IDENTITY STATEMENT\n${d.specialistIdentityStatement}\n\nNON-NEGOTIABLE SIGNATURE STANDARD\n${d.signatureStandardStatement}\n\n5-POINT ANTI-AVATAR RED FLAGS\n${redFlagsText}\n\nPOLITE DECLINE SCRIPT\n"${d.politeDeclineScript}"\n\n— Sorted Ventures`;
  } else if (result.kind === 'menu') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Menú de Servicios 02. Menú — ${meta.businessName} | Sorted Ventures`
      : `Your 02. Menu Productized Service Menu — ${meta.businessName} | Sorted Ventures`;

    const tiersText = d.tiers
      .map((t) => `- ${t.tierLabel} · ${t.packageName} (${t.idealFor}) | ${isEs ? 'Cerco' : 'Fence'}: ${t.scopeFence}`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Menú de Servicios Escalonado (02. Menú) para ${meta.businessName}.\n\nPAQUETES DE ALCANCE FIJO\n${tiersText}\n\nANCLA DECOY DE ALTO VALOR\n${d.bespokeDecoyAnchor.name} (${d.bespokeDecoyAnchor.startingAnchor}) — ${d.bespokeDecoyAnchor.positioningNote}\n\nOFERTA RECURRENTE\n${d.recurringOffer.name} (${d.recurringOffer.cadence}) — ${d.recurringOffer.valueHook}\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 02. Menu Productized Service Menu for ${meta.businessName}.\n\nFIXED-SCOPE PACKAGES\n${tiersText}\n\nHIGH-TICKET BESPOKE DECOY ANCHOR\n${d.bespokeDecoyAnchor.name} (${d.bespokeDecoyAnchor.startingAnchor}) — ${d.bespokeDecoyAnchor.positioningNote}\n\nRECURRING OFFER\n${d.recurringOffer.name} (${d.recurringOffer.cadence}) — ${d.recurringOffer.valueHook}\n\n— Sorted Ventures`;
  } else if (result.kind === 'journey') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Plano de Recorrido 03. Recorrido — ${meta.businessName} | Sorted Ventures`
      : `Your 03. Journey Blueprint & What to Expect Map — ${meta.businessName} | Sorted Ventures`;

    const stagesText = d.journeyStages
      .map((s) => `- ${s.stageLabel}: ${s.clientTouchpoint}`)
      .join('\n');

    const stepsText = d.whatToExpectMap.clientSteps
      .map((s, i) => `${i + 1}. ${s}`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Plano Operativo del Recorrido (03. Recorrido) y Mapa "Qué Esperar" para ${meta.businessName}.\n\nRECORRIDO EN 4 ETAPAS\n${stagesText}\n\nMAPA CLIENTE: ${d.whatToExpectMap.headline}\n${d.whatToExpectMap.introNote}\n${stepsText}\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 03. Journey Operational Blueprint & Client-Facing "What to Expect" Map for ${meta.businessName}.\n\n4-STAGE JOURNEY\n${stagesText}\n\nCLIENT MAP: ${d.whatToExpectMap.headline}\n${d.whatToExpectMap.introNote}\n${stepsText}\n\n— Sorted Ventures`;
  } else if (result.kind === 'systems') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Lista Operativa 04. Sistemas — ${meta.businessName} | Sorted Ventures`
      : `Your 04. Systems Operating Checklist & Field Guide — ${meta.businessName} | Sorted Ventures`;

    const phasesText = d.phases
      .map((p) => `${p.phaseLabel}\n${p.checklistItems.map((i) => `  [ ] ${i}`).join('\n')}`)
      .join('\n\n');

    const guideText = d.dayOneHireFieldGuide.map((r, i) => `${i + 1}. ${r}`).join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Lista Operativa Estándar y Guía de Campo Día Uno (04. Sistemas) para ${meta.businessName}.\n\nESTÁNDAR DE SERVICIO\n${d.serviceStandardSummary}\n\nLISTA EN 3 FASES\n${phasesText}\n\nCIERRE Y RESEÑA\n${d.closeoutAndReviewTrigger}\n\nREGLAS DÍA UNO\n${guideText}\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 04. Systems Operating Checklist & Day-One Hire Field Guide for ${meta.businessName}.\n\nSERVICE STANDARD\n${d.serviceStandardSummary}\n\n3-PHASE CHECKLIST\n${phasesText}\n\nCLOSEOUT & REVIEW TRIGGER\n${d.closeoutAndReviewTrigger}\n\nDAY-ONE HIRE RULES\n${guideText}\n\n— Sorted Ventures`;
  } else if (result.kind === 'pricing') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Motor de Cotización 05. Precios — ${meta.businessName} | Sorted Ventures`
      : `Your 05. Pricing Flat-Rate Quoting Engine — ${meta.businessName} | Sorted Ventures`;

    const multText = d.complexityMultipliers
      .map((m) => `- ${m.label} (${m.surcharge}): ${m.trigger}`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Motor de Precios y Cotización Rápida (05. Precios) para ${meta.businessName}.\n\nPISO MÍNIMO DE SALIDA\n${d.walkAwayMinimumFloor}\n\nANTICIPO Y COBRO\n${d.depositAndPaymentRule}\n\nMULTIPLICADORES DE COMPLEJIDAD\n${multText}\n\nGUION DE COTIZACIÓN RÁPIDA\n"${d.quickQuoteScript}"\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 05. Pricing Flat-Rate Quoting Engine for ${meta.businessName}.\n\nWALK-AWAY MINIMUM FLOOR\n${d.walkAwayMinimumFloor}\n\nDEPOSIT & PAYMENT RULE\n${d.depositAndPaymentRule}\n\nCOMPLEXITY MULTIPLIERS\n${multText}\n\nQUICK-QUOTE SCRIPT\n"${d.quickQuoteScript}"\n\n— Sorted Ventures`;
  } else if (result.kind === 'connecting') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Manual de Ventas 06. Conexión — ${meta.businessName} | Sorted Ventures`
      : `Your 06. Connecting Sales & Objection Playbook — ${meta.businessName} | Sorted Ventures`;

    const triageText = d.triageAutoResponders
      .map((t) => `- ${t.channel}: "${t.script}"`)
      .join('\n');

    const objText = d.objectionCounterCards
      .map((o) => `- ${o.objection}: "${o.firmCounterScript}"`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Manual de Ventas Externas y Objeciones (06. Conexión) para ${meta.businessName}.\n\nPLANTILLAS DE PRIMER CONTACTO\n${triageText}\n\nTARJETAS ANTI-OBJECIONES (CERO DESCUENTOS)\n${objText}\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 06. Connecting External Sales & Objection Playbook for ${meta.businessName}.\n\nFIRST-RESPONSE TEMPLATES\n${triageText}\n\nZERO-DISCOUNT OBJECTION COUNTERS\n${objText}\n\n— Sorted Ventures`;
  } else if (result.kind === 'protection') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu lista de 07. Protección — ${meta.businessName} | Sorted Ventures`
      : `Your 07. Protection checklist — ${meta.businessName} | Sorted Ventures`;

    const checkText = d.entityAndBankingChecklist.map((c) => `[ ] ${c}`).join('\n');
    const partnersText = d.vipPartnerHandoffPlan
      .map((p) => `- ${p.partnerNode} (${p.priority}): ${p.triggerReason}`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu lista de revisión (07. Protección) para ${meta.businessName}.\n\nENTIDAD Y SEPARACIÓN BANCARIA\n${checkText}\n\nESPECIALISTAS QUE PUEDES CONSULTAR\n${partnersText}\n\nREGLA DE MARKETING\n${d.marketingGateReminder}\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 07. Protection checklist for ${meta.businessName}.\n\nENTITY & BANKING CHECKLIST\n${checkText}\n\nSPECIALISTS TO CONSIDER\n${partnersText}\n\nMARKETING ACTIVATION GATE\n${d.marketingGateReminder}\n\n— Sorted Ventures`;
  } else if (result.kind === 'scorecard') {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Tablero Ejecutivo 08. Tablero — ${meta.businessName} | Sorted Ventures`
      : `Your 08. Scorecard Executive Steering Sheet — ${meta.businessName} | Sorted Ventures`;

    const metricsText = d.metrics
      .map((m) => `- [${m.lens}] ${m.metricName}: ${m.targetBenchmark} (${m.dataSource})`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\nAquí tienes tu Tablero Ejecutivo (08. Tablero · ${d.scorecardMode}) para ${meta.businessName}.\n\nRUTINA SEMANAL\n${d.weeklyCadenceSummary}\n\nMÉTRICAS CLAVE\n${metricsText}\n\nESPECIFICACIÓN CONTABLE / CPA\n${d.qboAndCpaHandoffSpec}\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nHere is your finished 08. Scorecard Executive Steering Sheet (${d.scorecardMode}) for ${meta.businessName}.\n\nWEEKLY CADENCE\n${d.weeklyCadenceSummary}\n\nCORE METRICS\n${metricsText}\n\nBOOKKEEPING / CPA HANDOFF SPEC\n${d.qboAndCpaHandoffSpec}\n\n— Sorted Ventures`;
  } else {
    const d = result.deliverable;
    subject = isEs
      ? `Tu Hoja de Ruta de Graduación Horizonte — ${meta.businessName} | Sorted Ventures`
      : `Your Horizon 12-Month Graduation Roadmap — ${meta.businessName} | Sorted Ventures`;

    const roadmapText = d.capacityAndHiringRoadmap
      .map((r) => `- ${r.triggerThreshold}: ${r.raiseRatesOrHireAction} (${r.targetRoleOrShift})`)
      .join('\n');

    body = isEs
      ? `Hola ${meta.fullName},\n\n¡Felicidades por completar la Espiral! Aquí tienes tu Hoja de Ruta Horizonte a 12 Meses para ${meta.businessName}.\n\nMETA NORTE A 12 MESES\n${d.twelveMonthNorthStar}\n\nDETONANTES DE TARIFAS Y CONTRATACIÓN\n${roadmapText}\n\nMENSAJE DE REFERIDOS (3 COLEGAS)\n"${d.referralReciprocityPrompt.introMessageTemplate}"\n\n— Equipo Sorted Ventures`
      : `Hi ${meta.fullName},\n\nCongratulations on completing the Spiral! Here is your Horizon 12-Month Graduation Roadmap for ${meta.businessName}.\n\n12-MONTH NORTH STAR\n${d.twelveMonthNorthStar}\n\nCAPACITY & HIRING TRIGGERS\n${roadmapText}\n\n3-REFERRAL INTRO TEMPLATE\n"${d.referralReciprocityPrompt.introMessageTemplate}"\n\n— Sorted Ventures`;
  }

  const mailtoHref = `mailto:${encodeURIComponent(meta.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, mailtoHref };
}
