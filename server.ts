import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { formatBundlesForAIPrompt } from './src/config/bundles.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Simple per-IP sliding window rate limiter for /api/deliverables/generate
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 25;
const rateBucket = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBucket.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBucket.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBucket.set(ip, timestamps);
  return false;
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanStrArray(val: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxItemLen));
}

const LAUNCHPAD_SCHEMA = {
  type: 'object',
  properties: {
    documentTitle: { type: 'string' },
    executiveSnapshot: { type: 'string' },
    discoveredBuyerSegments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          segment: { type: 'string' },
          buyingTrigger: { type: 'string' },
          marginPotential: { type: 'string' },
        },
        required: ['segment', 'buyingTrigger', 'marginPotential'],
      },
    },
    redZoneBottlenecks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          blockName: { type: 'string' },
          brickName: { type: 'string' },
          leakDiagnosis: { type: 'string' },
          whyInternalFirst: { type: 'string' },
        },
        required: ['blockName', 'brickName', 'leakDiagnosis', 'whyInternalFirst'],
      },
    },
    prescribedBundle: {
      type: 'object',
      properties: {
        bundleName: { type: 'string' },
        price: { type: 'string' },
        rationale: { type: 'string' },
        includedBricks: { type: 'array', items: { type: 'string' } },
        parallelProtectionNeeded: { type: 'boolean' },
        parallelProtectionNote: { type: 'string' },
      },
      required: [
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
    'executiveSnapshot',
    'discoveredBuyerSegments',
    'redZoneBottlenecks',
    'prescribedBundle',
    'immediateActions',
    'triageCallQuestions',
    'consultantQaFlags',
  ],
};

const POSITIONING_SCHEMA = {
  type: 'object',
  properties: {
    documentTitle: { type: 'string' },
    specialistIdentityStatement: { type: 'string' },
    signatureStandardStatement: { type: 'string' },
    valuePromiseTable: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          buyerType: { type: 'string' },
          whatWeDo: { type: 'string' },
          whyTheyValueIt: { type: 'string' },
        },
        required: ['buyerType', 'whatWeDo', 'whyTheyValueIt'],
      },
    },
    whatWeDoList: { type: 'array', items: { type: 'string' } },
    whatWeDoNotDoList: { type: 'array', items: { type: 'string' } },
    antiAvatarChecklist: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          redFlag: { type: 'string' },
          phoneFilterCue: { type: 'string' },
        },
        required: ['redFlag', 'phoneFilterCue'],
      },
    },
    twoStrikeRuleSummary: { type: 'string' },
    politeDeclineScript: { type: 'string' },
    consultantQaFlags: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'documentTitle',
    'specialistIdentityStatement',
    'signatureStandardStatement',
    'valuePromiseTable',
    'whatWeDoList',
    'whatWeDoNotDoList',
    'antiAvatarChecklist',
    'twoStrikeRuleSummary',
    'politeDeclineScript',
    'consultantQaFlags',
  ],
};

const MENU_SCHEMA = {
  type: 'object',
  properties: {
    documentTitle: { type: 'string' },
    commodityKillList: { type: 'array', items: { type: 'string' } },
    tiers: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tierLabel: { type: 'string' },
          packageName: { type: 'string' },
          idealFor: { type: 'string' },
          inclusions: { type: 'array', items: { type: 'string' } },
          scopeFence: { type: 'string' },
        },
        required: ['tierLabel', 'packageName', 'idealFor', 'inclusions', 'scopeFence'],
      },
    },
    bespokeDecoyAnchor: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        positioningNote: { type: 'string' },
        startingAnchor: { type: 'string' },
      },
      required: ['name', 'positioningNote', 'startingAnchor'],
    },
    recurringOffer: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        cadence: { type: 'string' },
        valueHook: { type: 'string' },
      },
      required: ['name', 'cadence', 'valueHook'],
    },
    consultantQaFlags: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'documentTitle',
    'commodityKillList',
    'tiers',
    'bespokeDecoyAnchor',
    'recurringOffer',
    'consultantQaFlags',
  ],
};

const SYSTEMS_SCHEMA = {
  type: 'object',
  properties: {
    documentTitle: { type: 'string' },
    serviceStandardSummary: { type: 'string' },
    phases: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          phaseLabel: { type: 'string' },
          checklistItems: { type: 'array', items: { type: 'string' } },
        },
        required: ['phaseLabel', 'checklistItems'],
      },
    },
    closeoutAndReviewTrigger: { type: 'string' },
    dayOneHireFieldGuide: { type: 'array', items: { type: 'string' } },
    consultantQaFlags: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'documentTitle',
    'serviceStandardSummary',
    'phases',
    'closeoutAndReviewTrigger',
    'dayOneHireFieldGuide',
    'consultantQaFlags',
  ],
};

const PRICING_SCHEMA = {
  type: 'object',
  properties: {
    documentTitle: { type: 'string' },
    walkAwayMinimumFloor: { type: 'string' },
    depositAndPaymentRule: { type: 'string' },
    corePricingMatrix: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tierOrItem: { type: 'string' },
          scopeSummary: { type: 'string' },
          multiplier: { type: 'string' },
          targetGrossMargin: { type: 'string' },
          pricingRule: { type: 'string' },
        },
        required: ['tierOrItem', 'scopeSummary', 'multiplier', 'targetGrossMargin', 'pricingRule'],
      },
    },
    complexityMultipliers: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          surcharge: { type: 'string' },
          trigger: { type: 'string' },
        },
        required: ['label', 'surcharge', 'trigger'],
      },
    },
    quickQuoteScript: { type: 'string' },
    consultantQaFlags: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'documentTitle',
    'walkAwayMinimumFloor',
    'depositAndPaymentRule',
    'corePricingMatrix',
    'complexityMultipliers',
    'quickQuoteScript',
    'consultantQaFlags',
  ],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildLaunchpadPrompt(raw: Record<string, unknown>, lang: 'en' | 'es'): {
  systemInstruction: string;
  userPrompt: string;
} {
  const fullName = cleanStr(raw.fullName, 120);
  const businessName = cleanStr(raw.businessName, 140);
  const industry = cleanStr(raw.industry, 120);
  const revenueTier = cleanStr(raw.revenueTier, 40);
  const teamSize = cleanStr(raw.teamSize, 40);
  const webOrSocial = cleanStr(raw.webOrSocial, 200);
  const q1 = cleanStr(raw.q1WhoPays, 2000);
  const q2 = cleanStr(raw.q2WhyPickYou, 2000);
  const q3 = cleanStr(raw.q3FindAndBook, 2000);
  const q4 = cleanStr(raw.q4Communication, 2000);
  const q5 = cleanStr(raw.q5HowPaid, 2000);
  const q6 = cleanStr(raw.q6ToolsAndWork, 2000);
  const q7 = cleanStr(raw.q7HelpAndMoney, 2000);
  const q8 = cleanStr(raw.q8Goal, 2000);

  const langDirective =
    lang === 'es'
      ? 'Write EVERY field value in sharp, plain-spoken, executive-grade Spanish (Español). Zero corporate fluff, zero academic jargon.'
      : 'Write EVERY field value in sharp, plain-spoken, executive-grade English. Zero corporate fluff, zero academic jargon.';

  const systemInstruction = `You are a senior General Manager and operational architect at Sorted Ventures.
You execute Launchpad ($195 Spiral Diagnostic Roadmap) using the official Inside-Out 4-Block Noun Architecture (NEVER use "Step 0–8", "Gateway", or academic titles):
- Center: Launchpad ($195)
- Block 1: Identity (01. Positioning, 02. Menu) [Internal]
- Block 2: Curate (03. Journey, 04. Systems) [Internal]
- Block 3: Cashflow (05. Pricing [Internal], 06. Connecting [External])
- Block 4: Ownership (07. Protection [Parallel VIP Partner Handoffs], 08. Scorecard)
- Outer Ring: Horizon (12-Month Graduation Close)

Flat-Fee Bundles you can prescribe (ONLY use these exact names, prices, and included bricks):
${formatBundlesForAIPrompt()}

Rules:
- ${langDirective}
- Identify exactly 2 discoveredBuyerSegments, 2 redZoneBottlenecks (mapped to exact Block & Brick names), 3 immediateActions (7-day quick wins), 3 triageCallQuestions, and 2–3 consultantQaFlags.
- Always explain clearly why internal bricks (01–05) must lock in before scaling external sales (06. Connecting).
- Ground every diagnosis in the operator's actual business, service type, and raw answers. Never invent fake numbers they didn't state.`;

  const userPrompt = [
    `Operator: ${fullName}`,
    `Business: ${businessName}`,
    `Industry / Service: ${industry}`,
    `Revenue Tier: ${revenueTier || 'Solo Operator'}`,
    teamSize ? `Team Size: ${teamSize}` : null,
    webOrSocial ? `Website / Social: ${webOrSocial}` : null,
    '',
    `Q1 (Who pays you?): ${q1}`,
    `Q2 (Why do they pick you?): ${q2}`,
    `Q3 (How do they find & book you?): ${q3}`,
    `Q4 (How do you communicate outside the job?): ${q4}`,
    `Q5 (How do you get paid?): ${q5}`,
    `Q6 (What tools & daily work keep doors open?): ${q6}`,
    `Q7 (Who helps you & where does money go?): ${q7}`,
    `Q8 (Main goal for next 6–12 months?): ${q8}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return { systemInstruction, userPrompt };
}

function buildPositioningPrompt(raw: Record<string, unknown>, lang: 'en' | 'es'): {
  systemInstruction: string;
  userPrompt: string;
} {
  const fullName = cleanStr(raw.fullName, 120);
  const businessName = cleanStr(raw.businessName, 140);
  const oneLineSummary = cleanStr(raw.oneLineSummary, 300);
  const q1 = cleanStr(raw.q1CoreFocus, 2000);
  const q2 = cleanStr(raw.q2CommodityTrap, 2000);
  const q4Selected = cleanStrArray(raw.q4PainsSelected, 10, 200);
  const q4Other = cleanStr(raw.q4PainsOther, 1000);
  const q5 = cleanStr(raw.q5DreamState, 2000);
  const q6 = cleanStr(raw.q6SignatureStandard, 2000);
  const q7Selected = cleanStrArray(raw.q7AntiAvatarSelected, 10, 200);
  const q7Other = cleanStr(raw.q7AntiAvatarOther, 1000);

  const buyersRaw = Array.isArray(raw.q3BuyerProfiles) ? raw.q3BuyerProfiles.slice(0, 3) : [];
  const buyerLines = buyersRaw
    .map((b, idx) => {
      if (!b || typeof b !== 'object') return null;
      const obj = b as Record<string, unknown>;
      return `Buyer Type ${idx + 1}:
  - Who writes the check: ${cleanStr(obj.whoWritesCheck, 300)}
  - Trigger: ${cleanStr(obj.trigger, 500)}
  - Why highest-profit / lowest-stress: ${cleanStr(obj.whyHighProfit, 500)}`;
    })
    .filter(Boolean)
    .join('\n');

  const langDirective =
    lang === 'es'
      ? 'Write EVERY field value in sharp, plain-spoken, executive-grade Spanish (Español). Zero academic jargon.'
      : 'Write EVERY field value in sharp, plain-spoken, executive-grade English. Zero academic jargon.';

  const systemInstruction = `You are a senior operational architect at Sorted Ventures executing Block 1: Identity — 01. Positioning.
Translate the independent operator's raw conversational intake into a crisp, printable, 1-page client-facing Strategic Positioning Charter + 5-Point Anti-Avatar Red Flag Checklist.

Rules:
- ${langDirective}
- specialistIdentityStatement: Crisp 1-sentence positioning statement ("We specialize strictly in [Core Service] for [Ideal Buyer] who want [10/10 Dream Outcome]—backed by [Signature Standard].").
- signatureStandardStatement: Concrete 1–2 sentence non-negotiable standard competitors cut corners on.
- valuePromiseTable: 1 row per target buyer type (1–3 rows) translating technical craft ("whatWeDo") into emotional/financial pain relief & dream outcome ("whyTheyValueIt").
- whatWeDoList: 4–5 concrete services inside the core focus.
- whatWeDoNotDoList: 4–5 concrete low-margin commodity trap items officially eliminated.
- antiAvatarChecklist: Exactly 5 sharp, phone-side red flags (each with "redFlag" and "phoneFilterCue" showing what the prospect says on the phone/text).
- twoStrikeRuleSummary: Clear 1-sentence 2-Strike enforcement rule.
- politeDeclineScript: Firm, warm, 2-sentence script to turn away bad-fit leads without burning bridges.
- consultantQaFlags: 2–3 internal QA checks for the Sorted Ventures operator to confirm before final sign-off.`;

  const userPrompt = [
    `Client: ${fullName}`,
    `Business: ${businessName}`,
    `1-Sentence Summary: ${oneLineSummary}`,
    '',
    `Q1 Core Focus: ${q1}`,
    `Q2 Commodity Trap: ${q2}`,
    '',
    'Q3 Ideal Buyer Profiles:',
    buyerLines || 'Not specified',
    '',
    `Q4 Customer Pains: ${[...q4Selected, q4Other ? `Other: ${q4Other}` : null].filter(Boolean).join('; ')}`,
    `Q5 10/10 Dream State: ${q5}`,
    `Q6 Non-Negotiable Signature Standard: ${q6}`,
    `Q7 Anti-Avatar Red Flags: ${[...q7Selected, q7Other ? `Other: ${q7Other}` : null].filter(Boolean).join('; ')}`,
  ].join('\n');

  return { systemInstruction, userPrompt };
}

function buildMenuPrompt(raw: Record<string, unknown>, lang: 'en' | 'es'): {
  systemInstruction: string;
  userPrompt: string;
} {
  const fullName = cleanStr(raw.fullName, 120);
  const businessName = cleanStr(raw.businessName, 140);
  const q1 = cleanStr(raw.q1KeepServices, 2000);
  const q2 = cleanStr(raw.q2KillList, 2000);
  const q3 = cleanStr(raw.q3TierIdeas, 2000);
  const q4 = cleanStr(raw.q4ScopeCreepFences, 2000);
  const q5 = cleanStr(raw.q5DecoyAndRecurring, 2000);

  const langDirective =
    lang === 'es'
      ? 'Write EVERY field value in sharp, plain-spoken, executive-grade Spanish (Español). Zero corporate fluff, zero academic jargon.'
      : 'Write EVERY field value in sharp, plain-spoken, executive-grade English. Zero corporate fluff, zero academic jargon.';

  const systemInstruction = `You are a senior operational architect at Sorted Ventures executing Block 1: Identity — 02. Menu.
Translate the independent operator's raw intake answers into a sharp, printable, 1-page Tiered Productized Service Menu that eliminates custom quoting chaos and stops scope creep.

Rules:
- ${langDirective}
- commodityKillList: 4–5 concrete low-margin custom tasks or nuisance jobs officially eliminated (80/20 trim).
- tiers: Exactly 3 fixed-scope packages with tierLabel "${lang === 'es' ? 'Bueno / Mejor / Óptimo' : 'Good / Better / Best'}" (specifically one each for ${lang === 'es' ? 'Bueno, Mejor, Óptimo' : 'Good, Better, Best'}). Each tier must have a sharp packageName, idealFor, 3–5 concrete inclusions, and 1 unmistakable scopeFence blocking unpaid extras.
- bespokeDecoyAnchor: 1 high-ticket custom/white-glove anchor package (name, positioningNote explaining how it makes the middle/top standard tiers feel like an obvious value, and startingAnchor grounded in their business without inventing fake past revenue).
- recurringOffer: 1 continuity / maintenance offer (name, cadence, valueHook) that converts one-off buyers into predictable repeat cashflow.
- consultantQaFlags: 2–3 internal QA checks for the Sorted Ventures operator to verify before final sign-off.`;

  const userPrompt = [
    `Client: ${fullName}`,
    `Business: ${businessName}`,
    '',
    `Q1 Top Repeatable Services to Package: ${q1}`,
    `Q2 80/20 Low-Margin Custom Tasks to Eliminate (Kill List): ${q2}`,
    `Q3 Good / Better / Best Scope Differences: ${q3}`,
    `Q4 Most Common Unpaid Extras / Scope-Creep Fences: ${q4}`,
    `Q5 High-Ticket Bespoke Anchor & Recurring / Maintenance Idea: ${q5}`,
  ].join('\n');

  return { systemInstruction, userPrompt };
}

function buildSystemsPrompt(raw: Record<string, unknown>, lang: 'en' | 'es'): {
  systemInstruction: string;
  userPrompt: string;
} {
  const fullName = cleanStr(raw.fullName, 120);
  const businessName = cleanStr(raw.businessName, 140);
  const q1 = cleanStr(raw.q1TargetService, 2000);
  const q2 = cleanStr(raw.q2LoadoutPrep, 2000);
  const q3 = cleanStr(raw.q3DeliveryRhythm, 2000);
  const q4 = cleanStr(raw.q4FinalQaWalkaway, 2000);
  const q5 = cleanStr(raw.q5DayOneHireRules, 2000);

  const langDirective =
    lang === 'es'
      ? 'Write EVERY field value in sharp, plain-spoken, field-ready Spanish (Español). Zero corporate fluff, zero academic jargon.'
      : 'Write EVERY field value in sharp, plain-spoken, field-ready English. Zero corporate fluff, zero academic jargon.';

  const systemInstruction = `You are a senior operational architect at Sorted Ventures executing Block 2: Curate — 04. Systems.
Translate the operator's raw intake into a crisp, laminated-sheet-ready 1-page Standard Operating Checklist & Day-One Hire Field Guide so anyone on the crew delivers the exact same 10/10 standard every time.

Rules:
- ${langDirective}
- serviceStandardSummary: Crisp 1–2 sentence definition of the target service and what "10/10 done right" means.
- phases: Exactly 3 phases in order:
  1) "${lang === 'es' ? 'Fase 1: Carga y Preparación' : 'Phase 1: Loadout & Prep'}"
  2) "${lang === 'es' ? 'Fase 2: Llegada y Ritmo de Ejecución' : 'Phase 2: Arrival & Battle Rhythm'}"
  3) "${lang === 'es' ? 'Fase 3: Control Final y Cierre' : 'Phase 3: Final QA & Walkaway'}"
  Each phase must have 4–6 concrete, action-verb checklistItems grounded in the client's actual tools, materials, site protection, and workflow.
- closeoutAndReviewTrigger: Concrete 2-sentence closeout protocol covering photo proof, client walkthrough, final balance collection, and asking for the Google review on-site.
- dayOneHireFieldGuide: 5 crisp, non-negotiable standards a new helper or crew member must follow on Day One without being reminded.
- consultantQaFlags: 2–3 internal QA checks for the Sorted Ventures operator to verify before final sign-off.`;

  const userPrompt = [
    `Client: ${fullName}`,
    `Business: ${businessName}`,
    '',
    `Q1 Core Service to Systematize: ${q1}`,
    `Q2 Loadout / Prep Items Often Forgotten: ${q2}`,
    `Q3 Arrival, Protection & Step-by-Step Delivery Rhythm: ${q3}`,
    `Q4 Final Inspection, Cleanup, Photo Proof & Payment/Review Closeout: ${q4}`,
    `Q5 Non-Negotiable Day-One Hire Standards: ${q5}`,
  ].join('\n');

  return { systemInstruction, userPrompt };
}

function buildPricingPrompt(raw: Record<string, unknown>, lang: 'en' | 'es'): {
  systemInstruction: string;
  userPrompt: string;
} {
  const fullName = cleanStr(raw.fullName, 120);
  const businessName = cleanStr(raw.businessName, 140);
  const q1 = cleanStr(raw.q1DirectCosts, 2000);
  const q2 = cleanStr(raw.q2TimeAndOverhead, 2000);
  const q3 = cleanStr(raw.q3CurrentRatesAndFloor, 2000);
  const q4 = cleanStr(raw.q4ComplexityTriggers, 2000);
  const q5 = cleanStr(raw.q5DepositAndTerms, 2000);

  const langDirective =
    lang === 'es'
      ? 'Write EVERY field value in sharp, plain-spoken, executive-grade Spanish (Español). Zero corporate fluff, zero academic jargon.'
      : 'Write EVERY field value in sharp, plain-spoken, executive-grade English. Zero corporate fluff, zero academic jargon.';

  const systemInstruction = `You are a senior operational architect at Sorted Ventures executing Block 3: Cashflow — 05. Pricing.
Translate the operator's raw cost, time, margin, and complexity answers into a 1-page Flat-Rate Pricing & Complexity Quoting Engine targeting 50%+ gross margin with zero hourly haggling.

Rules:
- ${langDirective}
- walkAwayMinimumFloor: Clear 1-sentence minimum job/visit floor grounded in their stated numbers and overhead so no small job loses money.
- depositAndPaymentRule: Clear 1–2 sentence deposit %, booking lock rule, and final balance collection rule (zero Net-30 chasing).
- corePricingMatrix: 3–4 rows covering their core flat-rate packages/items (each with tierOrItem, scopeSummary, multiplier such as "1.0x Base" / "1.35x" / "1.75x", targetGrossMargin such as "50%–55%+", and concrete pricingRule grounded in their direct costs and hours — never fabricate past revenue they didn't state).
- complexityMultipliers: Exactly 3 explicit surcharge rows:
  1) Rush / Short-Notice (<72h) with surcharge "+50%"
  2) Heavy Prep / Restoration / Severe Condition with surcharge "+75%"
  3) After-Hours / Weekend / Difficult Site Access with surcharge "+100%"
  Each row must include concrete, observable triggers tailored to the client's trade/service.
- quickQuoteScript: Confident 2–3 sentence flat-rate quoting script the operator can read or text verbatim without breaking down hourly labor or apologizing for the price.
- consultantQaFlags: 2–3 internal QA checks (e.g., direct-cost math verification, hidden consumables, margin floor check) for the Sorted Ventures operator to verify before final sign-off.`;

  const userPrompt = [
    `Client: ${fullName}`,
    `Business: ${businessName}`,
    '',
    `Q1 Direct Costs Per Job (Materials, Consumables, COI/Permits, Helper): ${q1}`,
    `Q2 Time & Overhead (Prep, Travel, Delivery, Cleanup Hours): ${q2}`,
    `Q3 Current Rates, 50%+ Gross Margin Target & Walk-Away Floor: ${q3}`,
    `Q4 Complexity Triggers (Rush <72h, Heavy Prep, After-Hours, Difficult Site): ${q4}`,
    `Q5 Deposit % & Final Balance Collection Rules: ${q5}`,
  ].join('\n');

  return { systemInstruction, userPrompt };
}

type SupportedDeliverableKind = 'launchpad' | 'positioning' | 'menu' | 'systems' | 'pricing';

function parseDeliverableKind(value: unknown): SupportedDeliverableKind | null {
  if (
    value === 'launchpad' ||
    value === 'positioning' ||
    value === 'menu' ||
    value === 'systems' ||
    value === 'pricing'
  ) {
    return value;
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/deliverables/generate', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many deliverable generation requests. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const kind = parseDeliverableKind(body?.kind);
    const lang: 'en' | 'es' = body?.lang === 'es' ? 'es' : 'en';
    const data = body?.data && typeof body.data === 'object' ? (body.data as Record<string, unknown>) : null;

    if (!kind || !data) {
      res.status(400).json({ error: 'Invalid request payload. Specify kind and questionnaire data.' });
      return;
    }

    const businessName = cleanStr(data.businessName, 140);
    const fullName = cleanStr(data.fullName, 120);
    if (businessName.length < 1 || fullName.length < 2) {
      res.status(400).json({ error: 'Full name and business name are required to build the deliverable.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Automated deliverable generation is temporarily unavailable. Please try again shortly.',
      });
      return;
    }

    try {
      let promptPair: { systemInstruction: string; userPrompt: string };
      let schema: Record<string, unknown>;

      switch (kind) {
        case 'launchpad':
          promptPair = buildLaunchpadPrompt(data, lang);
          schema = LAUNCHPAD_SCHEMA;
          break;
        case 'positioning':
          promptPair = buildPositioningPrompt(data, lang);
          schema = POSITIONING_SCHEMA;
          break;
        case 'menu':
          promptPair = buildMenuPrompt(data, lang);
          schema = MENU_SCHEMA;
          break;
        case 'systems':
          promptPair = buildSystemsPrompt(data, lang);
          schema = SYSTEMS_SCHEMA;
          break;
        case 'pricing':
          promptPair = buildPricingPrompt(data, lang);
          schema = PRICING_SCHEMA;
          break;
      }

      const { systemInstruction, userPrompt } = promptPair;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The deliverable engine returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      res.json({
        kind,
        lang,
        generatedAt: new Date().toISOString(),
        deliverable: parsed,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected generation error';
      console.error('Deliverable generation error:', message);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(503).json({
          error: 'Automated deliverable generation is currently unavailable. Please try again shortly.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Deliverable generation is busy right now. Please wait a moment and try again.',
        });
        return;
      }

      res.status(500).json({
        error: 'Could not generate the operational deliverable right now. Please try again.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sorted Ventures server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
