import { BUNDLE_MAP, SHARED_PRESCRIBED_BUNDLE_OPTIONS } from '../config/bundles';

export type SpiralBlockId = 'identity' | 'curate' | 'cashflow' | 'ownership';

export interface SpiralBrick {
  id: string;
  number: string;
  blockId: SpiralBlockId;
  blockLabel: string;
  role: 'Internal' | 'External' | 'Internal → External' | 'Parallel Protection';
  title: string;
  hook: string;
  deliverable: string;
  problemSolved: string;
  bundles: string[];
}

export interface SpiralBlock {
  id: SpiralBlockId;
  ringNumber: number;
  name: string;
  label: string;
  roleLabel: string;
  summary: string;
  soloRedZone: boolean;
  tradeRedZone: boolean;
  soloLeakNote: string;
  tradeLeakNote: string;
}

export interface CoreValueItem {
  number: string;
  title: string;
  statement: string;
}

export interface OperatorTrack {
  id: string;
  index: string;
  title: string;
  audience: string;
  examples: string;
  problemTitle: string;
  problems: string[];
  outcomeTitle: string;
  outcomes: string[];
  recommendedPath: string;
}

export interface PricingTier {
  id: string;
  tierLabel: string;
  name: string;
  price: string;
  turnaround: string;
  audience: string;
  bricksIncluded: string;
  highlights: string[];
  featured?: boolean;
}

export interface LaunchpadQuestion {
  key:
    | 'q1WhoPays'
    | 'q2WhyPickYou'
    | 'q3FindAndBook'
    | 'q4Communication'
    | 'q5HowPaid'
    | 'q6ToolsAndWork'
    | 'q7HelpAndMoney'
    | 'q8Goal';
  number: string;
  part: 1 | 2 | 3;
  title: string;
  prompt: string;
  placeholder: string;
  byIndustry?: Partial<Record<LaunchpadIndustryPreset, string>>;
}

export type LaunchpadIndustryPreset =
  | 'mixed'
  | 'bartending'
  | 'beauty'
  | 'detailing'
  | 'creative'
  | 'coaching'
  | 'cleaning'
  | 'trades';

export const LAUNCHPAD_INDUSTRY_PRESETS: {
  id: LaunchpadIndustryPreset;
  label: string;
  sampleTrade: string;
}[] = [
  { id: 'mixed', label: 'All Service Businesses', sampleTrade: '' },
  { id: 'bartending', label: 'Private Bartending & Events', sampleTrade: 'Private Bartending / Mobile Bar' },
  { id: 'beauty', label: 'Lash, Hair & Esthetics', sampleTrade: 'Lash & Bridal Beauty Studio' },
  { id: 'detailing', label: 'Mobile Detailing', sampleTrade: 'Mobile Auto Detailing' },
  { id: 'creative', label: 'Photography & Creative', sampleTrade: 'Event & Brand Photography' },
  { id: 'coaching', label: 'Solo Coach / Consultant', sampleTrade: 'Executive / Career Coaching' },
  { id: 'cleaning', label: 'Cleaning & Property Care', sampleTrade: 'Residential & Commercial Cleaning' },
  { id: 'trades', label: 'Trades & Contracting', sampleTrade: 'Painting / Flooring / Remodeling' },
];

export const OWNER_QUESTIONS = [
  { question: 'You’re fully booked. Which jobs were worth repeating?', change: 'Compare payments and costs for each job on a weekly scorecard.' },
  { question: 'Are you rewriting the same quote every night?', change: 'Show what each service includes and where the work stops.' },
  { question: 'Does extra work get done before anyone approves the price?', change: 'A crew checklist names who asks for approval and who updates the invoice.' },
];

export const OPERATOR_TRACKS: OperatorTrack[] = [
  {
    id: 'independent',
    index: 'Track 01',
    title: 'Independent Service Providers & Solo Pros',
    audience: 'Solo Operators & 1–2 Helper Teams',
    examples:
      'Private bartenders & event mixologists, lash/beauty techs, mobile detailers, photographers, solo coaches/consultants, cleaners, personal trainers, and independent trades',
    problemTitle: 'Where Margin Leaks Today',
    problems: [
      'Exhausted from custom-quoting every inquiry and getting ghosted',
      'Scope creep and unpaid extras with zero written boundaries or deposits',
      'Commingled personal and business bank accounts—guessing your real take-home pay',
      'Saying yes to low-margin, high-stress clients just to stay busy',
    ],
    outcomeTitle: 'Optional tools we can build',
    outcomes: [
      'A buyer menu showing what is included and what needs separate approval (02. Menu)',
      'A quote sheet and scripts for handling new inquiries (05. Pricing, 06. Connecting)',
      'A checklist of banking, insurance and contract questions for your advisers (07. Protection)',
      'A customer profile and questions to decide which jobs to quote (01. Positioning)',
    ],
    recommendedPath: 'Profit & Quoting Engine ($795) or Business-in-a-Box ($1,495)',
  },
  {
    id: 'tradeshops',
    index: 'Track 02',
    title: 'Growing Trade & Service Shops ($500k–$2M)',
    audience: '2–3 Crews & Field Leads',
    examples:
      'Flooring, residential remodeling, painting, HVAC, commercial cleaning, multi-van detailing, and specialty contracting',
    problemTitle: 'Where Growth Stalls Today',
    problems: [
      'QuickBooks Online SKU bloat and inconsistent estimating math across bids',
      'Margin slippage on complex prep work, rush requests, and undocumented change orders',
      'Tribal knowledge trapped in the owner’s head—doing paperwork at 11:00 PM',
      'Bank-balance accounting with zero weekly visibility into job profitability',
    ],
    outcomeTitle: 'Optional tools we can build',
    outcomes: [
      'A pricing matrix with proposed adjustments for rush work, preparation and access (05. Pricing)',
      'Checklists for loading, doing the work and inspecting the finished job (04. Systems)',
      'A first-day guide that spells out what new hires can do and when to ask for help (04. Systems)',
      'A weekly scorecard with figures to pull from your records and review with your accountant (08. Scorecard)',
    ],
    recommendedPath: 'B2B Commercial Scaling Sprint ($2,495) or On-Site Fractional GM ($5,500+)',
  },
];

export const DISQUALIFIER_LIST = [
  'E-commerce or dropshipping storefronts',
  'Venture-backed SaaS or tech startups',
  'MLMs or network marketing schemes',
  'Anyone seeking passive “get rich quick” hacks or hourly mindset coaching',
];

export const SPIRAL_CENTER = {
  id: 'launchpad',
  zoneLabel: 'First step',
  name: 'Launchpad',
  price: '$195 · 1–2 business days',
  summary: 'We review your answers and flag what to check first and what still needs confirmation. You decide whether you want help putting the plan to work.',
  deliverable: 'A one-page plan and a 30-minute review call.',
};

export const SPIRAL_OUTER = {
  id: 'horizon',
  zoneLabel: 'Included with every bundle',
  name: 'Horizon',
  price: 'Built Into Every Bundle',
  summary:
    'We finish each bundle by reviewing how much work your team can handle and when to consider hiring.',
  deliverable:
    'A 12-month plan for delegating and hiring, questions for specialists and a referral template.',
};

export const SPIRAL_BLOCKS: SpiralBlock[] = [
  {
    id: 'identity',
    ringNumber: 1,
    name: 'Identity',
    label: 'Block 1: Identity',
    roleLabel: 'Internal · Who you are & what you offer',
    summary:
      'Lock down who you serve, who you decline, and what is on your turnkey menu before touching a single price tag.',
    soloRedZone: true,
    tradeRedZone: false,
    soloLeakNote:
      'Common Solo Red-Zone: Saying yes to every custom request—like bespoke cocktail lists, cheap rush fills, or one-off calls—drains hours and invites haggling.',
    tradeLeakNote:
      'Trade Shop Check: Defines exact commercial vs. residential focus and packages repeatable scopes before estimators price a job.',
  },
  {
    id: 'curate',
    ringNumber: 2,
    name: 'Curate',
    label: 'Block 2: Curate',
    roleLabel: 'Internal · How clients experience you & how you deliver every time',
    summary:
      'Map every client touchpoint from booking to walkaway and move delivery quality out of your head onto laminated checklists.',
    soloRedZone: false,
    tradeRedZone: true,
    soloLeakNote:
      'Solo Stability: Replaces scattered texts and forgotten prep notes with a calm client expectations map and station loadout checklist.',
    tradeLeakNote:
      'Common Trade Shop Red-Zone: Quality depends on the owner standing on site; crews miss prep steps, rework eats margin, and paperwork drags past 11:00 PM.',
  },
  {
    id: 'cashflow',
    ringNumber: 3,
    name: 'Cashflow',
    label: 'Block 3: Cashflow',
    roleLabel: 'Internal Pricing → External Sales',
    summary:
      'Compare prices with costs and use reply templates to explain the quote to a customer.',
    soloRedZone: true,
    tradeRedZone: true,
    soloLeakNote:
      'Solo review · Check whether your quote includes prep, travel and insurance costs.',
    tradeLeakNote:
      'Crew review · Compare how estimators price the same prep work or rush request.',
  },
  {
    id: 'ownership',
    ringNumber: 4,
    name: 'Ownership',
    label: 'Block 4: Ownership',
    roleLabel: 'Protection & Steering',
    summary:
      'Kick off legal, banking, and insurance protection early in parallel, then steer weekly by a clean financial scorecard.',
    soloRedZone: false,
    tradeRedZone: false,
    soloLeakNote:
      'List questions about account separation and coverage for your accountant and insurance broker.',
    tradeLeakNote:
      'Use a weekly scorecard to review collections and job costs with your accountant.',
  },
];

export const SPIRAL_BRICKS: SpiralBrick[] = [
  {
    id: 'brick-01',
    number: '01',
    blockId: 'identity',
    blockLabel: 'Block 1: Identity',
    role: 'Internal',
    title: '01. Positioning',
    hook: 'Do you take jobs that cost more time than they are worth?',
    deliverable: 'A six-part workbook with buyer priorities, a needs map, positioning, messages, five screening questions and a ten-inquiry tracker.',
    problemSolved: 'Give the team a printable call sheet to decide when to quote, clarify, ask you or decline.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-02',
    number: '02',
    blockId: 'identity',
    blockLabel: 'Block 1: Identity',
    role: 'Internal',
    title: '02. Menu',
    hook: 'Does every request turn into a custom package?',
    deliverable: 'A buyer menu, a guide to handling changes and a list of tasks you can delegate.',
    problemSolved: 'Point to what is included and what needs a separate quote.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
  {
    id: 'brick-03',
    number: '03',
    blockId: 'curate',
    blockLabel: 'Block 2: Curate',
    role: 'Internal',
    title: '03. Journey',
    hook: 'Do clients keep asking what happens next?',
    deliverable: 'A four-stage plan for booking, preparation, delivery and closeout, plus a client guide.',
    problemSolved: 'Compare what your team needs to do with what the customer expects at each stage.',
    bundles: ['Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-04',
    number: '04',
    blockId: 'curate',
    blockLabel: 'Block 2: Curate',
    role: 'Internal',
    title: '04. Systems',
    hook: 'Do you have to be on site to check every detail?',
    deliverable: 'A printable checklist for preparation, delivery and final inspection, plus a first-day guide.',
    problemSolved: 'Give a new hire the steps and quality checks you expect them to follow.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
  {
    id: 'brick-05',
    number: '05',
    blockId: 'cashflow',
    blockLabel: 'Block 3: Cashflow',
    role: 'Internal',
    title: '05. Pricing',
    hook: 'Do estimates account for travel, setup and extra work?',
    deliverable: 'A pricing matrix, minimum job price, payment terms, adjustments for complexity and a quoting script.',
    problemSolved: 'Compare the proposed rates with your costs and margin target before sending a quote.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
  {
    id: 'brick-06',
    number: '06',
    blockId: 'cashflow',
    blockLabel: 'Block 3: Cashflow',
    role: 'External',
    title: '06. Connecting',
    hook: 'Do promising inquiries stall after you send a price?',
    deliverable: 'First-response scripts, a four-stage sales guide and replies to common objections.',
    problemSolved: 'Explain scope, answer price questions and offer a clear next step.',
    bundles: ['Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-07',
    number: '07',
    blockId: 'ownership',
    blockLabel: 'Block 4: Ownership',
    role: 'Parallel Protection',
    title: '07. Protection',
    hook: 'Who checks your contracts, accounts and coverage?',
    deliverable: 'A setup checklist, questions about insurance and contracts, and a plan for specialist referrals.',
    problemSolved: 'Identify what to discuss with your attorney, insurance broker or accountant.',
    bundles: ['Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-08',
    number: '08',
    blockId: 'ownership',
    blockLabel: 'Block 4: Ownership',
    role: 'Internal',
    title: '08. Scorecard',
    hook: 'Can you tell which numbers need attention this week?',
    deliverable: 'A weekly scorecard with data sources, suggested targets and review prompts for a solo owner or a crew.',
    problemSolved: 'Check collections, job margins and workload before deciding what to change.',
    bundles: ['Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
];

export const DELIVERABLE_PREVIEWS = [
  {
    id: 'roadmap',
    tabLabel: 'One-page plan',
    brickTag: 'Included in the $195 assessment',
    title: 'What to fix first',
    caption: 'Independent bartender booking private events',
    rows: [
      { label: 'First priority', value: 'Each custom menu takes 45 minutes. Offer standard packages before writing a custom quote.' },
      { label: 'Second priority', value: 'Travel and setup are missing from the price. Set a minimum for both and include it in each quote.' },
      { label: 'What to track', value: 'Compare time per quote and unbilled travel costs before and after the changes.' },
      { label: 'Optional help', value: 'Profit & Quoting Engine ($795) if you want us to build the packages and pricing sheet.' },
    ],
  },
  {
    id: 'quick-quote',
    tabLabel: 'Quick-quote sheet',
    brickTag: 'Optional tool · Additional cost',
    title: 'Quick-quote sheet',
    caption: 'See what each price covers and when to charge extra.',
    rows: [
      { label: 'Walk-Away Minimum Floor', value: '$450 minimum booking · 50% non-refundable deposit to lock date' },
      { label: 'GOOD · Standard Service', value: 'Core scope only · Strict 2-line boundary fence · Base rate (1.0x)' },
      { label: 'BETTER · Signature Package (Target)', value: 'Full prep, signature finish & cleanup · 54% gross margin · (1.45x)' },
      { label: 'BEST · Concierge / Turnkey', value: 'Priority scheduling, custom add-ons & zero host lift · (2.1x)' },
      { label: 'Complexity Multipliers', value: '+50% rush (<72h) · +75% heavy restoration/prep · +100% after-hours' },
    ],
  },
  {
    id: 'hire-checklist',
    tabLabel: 'Crew checklist',
    brickTag: 'Optional tool · Additional cost',
    title: 'Crew checklist',
    caption: 'What to check before leaving, on arrival and at the end of a job.',
    rows: [
      { label: 'Phase 1 · Loadout / Station Prep', value: '12-point kit verification · Zero missing consumables before departure' },
      { label: 'Phase 2 · Arrival & Battle Rhythm', value: '15-min early text · Scope re-confirmation · Surface/space protection' },
      { label: 'Phase 3 · Final QA & Walkaway', value: 'Client walkthrough sign-off · Photo proof · Leave space cleaner than found' },
      { label: 'Closeout & Review Trigger', value: 'Collect final 50% balance on site · Send 1-tap review & referral link' },
    ],
  },
];

export const CORE_VALUES: CoreValueItem[] = [
  {
    number: '01',
    title: 'Clarity',
    statement:
      'Give owners a written priority, a specific next step and a way to check progress.',
  },
  {
    number: '02',
    title: 'Stewardship',
    statement:
      'Respecting a service owner’s time, hard-earned margins, and livelihood by replacing guesswork with disciplined pricing and repeatable systems.',
  },
  {
    number: '03',
    title: 'Service',
    statement:
      'Measuring success by how well we elevate independent operators—freeing them to build stable businesses that care for their families, crews, and communities.',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'profit-quoting',
    tierLabel: 'Pricing and quotes',
    name: BUNDLE_MAP['profit-quoting'].name,
    price: BUNDLE_MAP['profit-quoting'].price,
    turnaround: '5–7 business days · Flat-fee upfront',
    audience: 'For owners who need consistent quotes and clearer scope',
    bricksIncluded: BUNDLE_MAP['profit-quoting'].bricksIncluded,
    highlights: [
      '01. Positioning — Customer strategy workbook and employee call sheet',
      '02. Menu — Service options, inclusions and limits',
      '04. Systems — Three job checklists and a first-day training guide',
      '05. Pricing — Quote sheet with minimum prices and rules for extras',
      'Horizon — 12-Month Capacity & Hiring Trigger Graduation Close',
    ],
  },
  {
    id: 'business-in-a-box',
    tierLabel: 'Full service package',
    name: BUNDLE_MAP['business-in-a-box'].name,
    price: BUNDLE_MAP['business-in-a-box'].price,
    turnaround: '5–10 business days · All eight services',
    audience: 'For owners who want the full set of tools',
    bricksIncluded: BUNDLE_MAP['business-in-a-box'].bricksIncluded,
    highlights: [
      'Block 1: Identity — 01. Positioning & 02. Menu',
      'Block 2: Curate — 03. Journey & 04. Systems',
      'Block 3: Cashflow — 05. Pricing & 06. Connecting',
      'Block 4: Ownership — 07. Protection (VIP Intros) & 08. Scorecard',
      'Horizon — A 12-month plan for delegation and hiring',
    ],
    featured: true,
  },
  {
    id: 'b2b-scaling',
    tierLabel: 'Trade & Service Shops · 2–3 Crews',
    name: BUNDLE_MAP['b2b-scaling'].name,
    price: BUNDLE_MAP['b2b-scaling'].price,
    turnaround: '7–10 business days · Built for $500k–$2M shops',
    audience: 'For crews that need consistent pricing across estimators',
    bricksIncluded: BUNDLE_MAP['b2b-scaling'].bricksIncluded,
    highlights: [
      '02. Menu — Commercial & Recurring B2B Maintenance Tiers',
      '04. Systems — Crew checklists and a first-day training guide',
      '05. Pricing — Pricing matrix and adjustments for complex jobs',
      '08. Scorecard — 3-Lens Adaptive Financial Scorecard & CPA Spec',
      'Horizon — 12-Month Crew Capacity & Hiring Trigger Roadmap',
    ],
  },
  {
    id: 'fractional-gm',
    tierLabel: 'On-site support',
    name: BUNDLE_MAP['fractional-gm'].name,
    price: BUNDLE_MAP['fractional-gm'].price,
    turnaround: 'Custom multi-week on-site engagement',
    audience: 'Multi-Crew Custom Operational Buildout',
    bricksIncluded: BUNDLE_MAP['fractional-gm'].bricksIncluded,
    highlights: [
      'On-site field crew, studio, and estimating desk shadowing',
      'Custom ERP, CRM, and QBO job-costing workflow architecture',
      'Foreman & estimator rollouts with live calibration sessions',
      'Executive 08. Scorecard cadence & full VIP advisory alignment',
      'Custom multi-quarter Horizon capacity & leadership roadmap',
    ],
  },
];

export const PARTNER_ECOSYSTEM = [
  {
    role: 'Business Attorney',
    scope: 'LLC / S-Corp setup, review of client service agreements, deposit clauses, lien rights, and written scope-fence protection.',
  },
  {
    role: 'Commercial Insurance Broker',
    scope: 'General Liability, commercial auto, studio/tools coverage, $2M liquor liability COIs for event pros, and E&O audits.',
  },
  {
    role: 'CPA / Bookkeeper',
    scope: 'Clean QBO chart of accounts, Profit First cash separation, job-level margin tracking, and quarterly tax planning.',
  },
  {
    role: 'Digital Marketer / Web Partner',
    scope: 'Local SEO, Google Business Profile optimization, and clean conversion sites—engaged only AFTER Identity, Curate, and Cashflow hold margin.',
  },
  {
    role: 'Commercial Printer',
    scope: 'Heavy-duty laminated field/studio checklists, waterproof loadout cards, laminated Quick-Quote menus, and crew binders.',
  },
];

export const PARTNER_VETTING_STANDARDS = [
  'Actively serves independent service providers and small trade/service businesses.',
  'Responds to warm Sorted Ventures client introductions within 24–48 business hours.',
  'Operates on a transparent, two-way Host-Beneficiary reciprocity mindset—zero kickbacks, zero high-pressure upsells.',
];

export const LAUNCHPAD_QUESTIONS: LaunchpadQuestion[] = [
  {
    key: 'q1WhoPays',
    number: 'Question 1',
    part: 1,
    title: 'Who pays you?',
    prompt:
      'Describe the different types of people or businesses that hire you today. Which ones are your favorite to work with, and which ones give you the biggest headaches?',
    placeholder:
      'Example: Corporate event hosts and wedding planners (private bartending), bridal clients (lash/beauty), busy professionals (mobile detailing/cleaning), or homeowners (painting/trades). Favorites respect prep and pay deposits cleanly; headaches haggle on price or text at midnight...',
    byIndustry: {
      bartending:
        'Example: Private birthday hosts, corporate mixers, and wedding planners. Corporate hosts and planners who book turnkey packages are our favorites; backyard parties asking to supply cheap mixers and haggling on hourly rates are our biggest headache.',
      beauty:
        'Example: Recurring monthly lash-fill regulars and bridal parties. Regulars who pre-book every 3 weeks are our favorites; bargain shoppers from social promos who cancel last-minute or demand discounts are our biggest headache.',
      detailing:
        'Example: Busy professionals with family SUVs and collector car owners. Monthly maintenance clients are our favorites; heavily soiled vehicles where the owner wants a $60 quick wash are our biggest headache.',
      creative:
        'Example: Local brands, founders, and wedding couples. Retainer brand clients who trust our creative direction are our favorites; low-budget one-off shoots asking for endless free re-edits are our biggest headache.',
      coaching:
        'Example: Newly promoted managers and small business founders. Committed 90-day sprint clients who execute weekly are our favorites; $50 one-off “pick your brain” calls are our biggest headache.',
      cleaning:
        'Example: Recurring bi-weekly residential homes and small medical offices. Recurring commercial accounts are our favorites; cluttered one-time move-out cleans with surprise scope are our biggest headache.',
      trades:
        'Example: Suburban homeowners upgrading kitchens/interiors and two local GCs. Homeowners who value clean prep are great; bargain hunters supplying cheap materials are our biggest headache.',
    },
  },
  {
    key: 'q2WhyPickYou',
    number: 'Question 2',
    part: 1,
    title: 'Why do they pick you?',
    prompt: 'Why do customers hire you instead of the cheapest competitor down the street?',
    placeholder:
      'Example: We show up early, carry full commercial/liquor insurance, leave zero mess behind, communicate clearly before the appointment, and deliver a consistent 10/10 finish every time...',
    byIndustry: {
      bartending:
        'Example: We bring custom seasonal menus, carry $2M liquor liability insurance, handle full bar setup/teardown cleanly, and let the host actually enjoy their own party.',
      beauty:
        'Example: Clean sanitation standards, retention that actually lasts 3+ weeks, calm studio environment, and zero rushed appointments.',
      detailing:
        'Example: We bring our own spot-free water/power to their driveway, never cut corners on interior sanitation, and finish right on schedule.',
      creative:
        'Example: Calm direction on set, fast guaranteed 5-day gallery turnaround, and clean commercial licensing without hidden fees.',
      coaching:
        'Example: Real-world executive experience instead of fluffy theory—clients leave every session with a concrete weekly action plan.',
      cleaning:
        'Example: Same vetted 2-person team every visit, consistent room-by-room QA checklist, and full bonding/insurance.',
      trades:
        'Example: Dustless prep, crisp finish lines, zero surprise change orders, and leaving the home cleaner than we found it.',
    },
  },
  {
    key: 'q3FindAndBook',
    number: 'Question 3',
    part: 2,
    title: 'How do they find and book you?',
    prompt:
      'Walk through how a stranger hears about you, gets a quote or info, and says yes. Where do leads usually ghost you?',
    placeholder:
      'Example: Instagram DMs (beauty/bartending/photography), Google reviews (detailing/cleaning), or referrals (coaching/trades). They ask “how much?”, I spend 30 minutes writing a custom quote, send a number 2 days later, and half go silent...',
  },
  {
    key: 'q4Communication',
    number: 'Question 4',
    part: 2,
    title: 'How do you communicate outside the job?',
    prompt:
      'What happens via text, Instagram DM, WhatsApp, email, or calls before, during, and after the service is complete?',
    placeholder:
      'Example: Everything is scattered across personal texts, Instagram DMs, and email—whether confirming an event bar loadout, sending lash/detailing prep reminders, or following up for reviews after a cleaning or trade job...',
  },
  {
    key: 'q5HowPaid',
    number: 'Question 5',
    part: 2,
    title: 'How do you get paid?',
    prompt:
      'Do you charge hourly, per session, per guest/square foot, or flat packages? Do you take deposits upfront or collect at the end?',
    placeholder:
      'Example: Mostly ballpark quotes in my head, hourly bar/coaching rates, or per-vehicle/square-foot estimates. Sometimes I take a small Zelle/Venmo deposit, other times I invoice at the end and chase payments...',
  },
  {
    key: 'q6ToolsAndWork',
    number: 'Question 6',
    part: 3,
    title: 'What tools and daily work keep the doors open?',
    prompt:
      'What equipment, studio/venue setup, vehicle, software, or daily admin tasks would paralyze your business if they stopped?',
    placeholder:
      'Example: My mobile bar kit, lash studio station, detailing van, camera rig, booking calendar, QuickBooks/invoicing, supply runs, and writing proposals at 11:00 PM because nothing is standardized...',
  },
  {
    key: 'q7HelpAndMoney',
    number: 'Question 7',
    part: 3,
    title: 'Who helps you and where does the money go?',
    prompt:
      'Who do you rely on (assistants, helpers, subcontractors, suppliers, advisors), and what are your biggest monthly expenses or cash leaks?',
    placeholder:
      'Example: One weekend barback, part-time assistant, second shooter, cleaning helper, or small trade crew plus wholesale suppliers. Biggest leaks are underpriced prep time, unbilled supply runs, software clutter, and empty calendar gaps...',
  },
  {
    key: 'q8Goal',
    number: 'Question 8',
    part: 3,
    title: 'What is your #1 goal for the next 6–12 months?',
    prompt: 'What are you trying to build, launch, or fix right now?',
    placeholder:
      'Example: Stop custom-quoting late at night, lock in 50%+ margins with clean flat packages (whether events, studio appointments, detailing, coaching, or trade jobs), separate finances properly, and build checklists so I can hire reliably or reclaim weekends...',
  },
];

export const POSITIONING_CUSTOMER_PAINS = [
  'Surprise bills / hidden fees',
  'No-shows or blown timelines',
  'Mess or property damage',
  'Legal / safety / liability risk',
  'Having to babysit or chase updates',
  'Shoddy work that doesn’t last',
  'Awkward or unprofessional experience',
];

export const POSITIONING_ANTI_AVATAR_FLAGS = [
  'Opens with “What’s your cheapest price?”',
  'Compares you to Facebook / Craigslist amateurs',
  'Wants to supply their own cheap materials / products',
  'Refuses to pay a deposit',
  'Haggles or asks for freebies / scope creep',
  'Texts / calls at 11 PM or ignores boundaries',
  'Unprepared site / space or liability red flags',
];

export const PRESCRIBED_BUNDLE_OPTIONS = SHARED_PRESCRIBED_BUNDLE_OPTIONS;
