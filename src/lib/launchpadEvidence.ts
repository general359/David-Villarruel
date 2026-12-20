import { publicFields } from './deliveryPolicy.ts';
import type { LaunchpadDeliverable, LaunchpadEvidence } from './deliverables.ts';

const answerFields = {
  Q1: 'q1WhoPays',
  Q2: 'q2WhyPickYou',
  Q3: 'q3FindAndBook',
  Q4: 'q4Communication',
  Q5: 'q5HowPaid',
  Q6: 'q6ToolsAndWork',
  Q7: 'q7HelpAndMoney',
  Q8: 'q8Goal',
} as const;

const evidenceSchema = {
  type: 'object',
  properties: {
    question: { type: 'string', enum: Object.keys(answerFields) },
    excerpt: { type: 'string' },
    confirm: { type: 'string' },
  },
  required: ['question', 'excerpt', 'confirm'],
};

export const LAUNCHPAD_SCHEMA = {
  type: 'object',
  properties: {
    documentTitle: { type: 'string' },
    snapshotEvidence: evidenceSchema,
    executiveSnapshot: { type: 'string' },
    discoveredBuyerSegments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          evidence: evidenceSchema,
          segment: { type: 'string' },
          buyingTrigger: { type: 'string' },
          marginPotential: { type: 'string' },
        },
        required: ['evidence', 'segment', 'buyingTrigger', 'marginPotential'],
      },
    },
    redZoneBottlenecks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          evidence: evidenceSchema,
          blockName: { type: 'string' },
          brickName: { type: 'string' },
          leakDiagnosis: { type: 'string' },
          whyInternalFirst: { type: 'string' },
        },
        required: ['evidence', 'blockName', 'brickName', 'leakDiagnosis', 'whyInternalFirst'],
      },
    },
    prescribedBundle: {
      type: 'object',
      properties: {
        evidence: evidenceSchema,
        bundleName: { type: 'string' },
        price: { type: 'string' },
        rationale: { type: 'string' },
        includedBricks: { type: 'array', items: { type: 'string' } },
        parallelProtectionNeeded: { type: 'boolean' },
        parallelProtectionNote: { type: 'string' },
      },
      required: [
        'evidence',
        'bundleName',
        'price',
        'rationale',
        'includedBricks',
        'parallelProtectionNeeded',
        'parallelProtectionNote',
      ],
    },
    immediateActions: {
      type: 'array',
      items: { type: 'string' },
    },
    triageCallQuestions: {
      type: 'array',
      items: { type: 'string' },
    },
    consultantQaFlags: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'documentTitle',
    'snapshotEvidence',
    'executiveSnapshot',
    'discoveredBuyerSegments',
    'redZoneBottlenecks',
    'prescribedBundle',
    'immediateActions',
    'triageCallQuestions',
    'consultantQaFlags',
  ],
};

const normalize = (text: string) => text.trim().replace(/\s+/g, ' ');

// Compare only with the specified answer. A matching quote still needs a human
// to check whether the interpretation follows from it.
export function parseLaunchpad(raw: unknown, answers: Record<string, unknown>, lang: 'en' | 'es' = 'en') {
  const plan = publicFields(raw, LAUNCHPAD_SCHEMA) as LaunchpadDeliverable;
  function check(source: LaunchpadEvidence | undefined, ...claims: string[]) {
    if (!source) throw new Error('Missing Launchpad evidence');
    const answer = answers[answerFields[source.question]];
    const quote = normalize(source.excerpt);
    if (typeof answer !== 'string' || quote.length < 5 || quote.length > 140 ||
        !normalize(answer).includes(quote) || !source.confirm.trim() ||
        claims.some(claim => !claim.trim())) {
      throw new Error('Incomplete Launchpad finding');
    }
    source.excerpt = quote;
  }

  const { redZoneBottlenecks, discoveredBuyerSegments, prescribedBundle } = plan;
  if (redZoneBottlenecks.length > 2 || discoveredBuyerSegments.length > 2) {
    throw new Error('Too many Launchpad findings');
  }
  check(plan.snapshotEvidence, plan.executiveSnapshot);
  for (const priority of redZoneBottlenecks) {
    check(priority.evidence, priority.blockName, priority.brickName, priority.leakDiagnosis, priority.whyInternalFirst);
  }
  for (const group of discoveredBuyerSegments) {
    check(group.evidence, group.segment, group.buyingTrigger, group.marginPotential);
  }
  check(prescribedBundle.evidence, prescribedBundle.rationale);
  if (!redZoneBottlenecks.length || !prescribedBundle.bundleName.trim()) {
    // A model may still pitch a product in the rationale even without a name.
    prescribedBundle.rationale = lang === 'es'
      ? 'Revisemos esta respuesta antes de decidir si necesitas algún servicio adicional.'
      : 'Let’s review this answer before deciding whether you need any additional service.';
    prescribedBundle.bundleName = '';
    prescribedBundle.price = '';
    prescribedBundle.includedBricks = [];
    prescribedBundle.parallelProtectionNeeded = false;
    prescribedBundle.parallelProtectionNote = '';
  }
  return plan;
}
