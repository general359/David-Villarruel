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

export const CLIENT_STRESS_QUOTES = [
  '“I’m working 60 hours a week and checking my bank account on Friday hoping I made money.”',
  '“I’m exhausted from custom-quoting every job and dealing with scope creep.”',
  '“I’m doing paperwork at 11:00 PM because everything lives in my head.”',
];

export const OPERATOR_TRACKS: OperatorTrack[] = [
  {
    id: 'independent',
    index: 'Track 01 · ~75% of Clients',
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
    outcomeTitle: 'Finished Operational Assets',
    outcomes: [
      'Standardized Good / Better / Best Menu with airtight scope fences (02. Menu)',
      'Print-ready 60-second Quick-Quote Sheet & 15-Second Phone Triage scripts (05. Pricing, 06. Connecting)',
      'LLC/banking separation & GL/Liquor/E&O coverage audit via warm local partner intros (07. Protection)',
      'Clear buyer boundaries that book high-margin clients at full price without discounting (01. Positioning)',
    ],
    recommendedPath: 'Profit & Quoting Engine ($795) or Business-in-a-Box ($1,495)',
  },
  {
    id: 'tradeshops',
    index: 'Track 02 · ~25% of Clients',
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
    outcomeTitle: 'Finished Operational Assets',
    outcomes: [
      'Clean 6-Core + À La Carte QBO pricing engine with 50% / 75% / 100% complexity markups (05. Pricing)',
      'High-contrast laminated 3-phase checklists for Loadout, Battle Rhythm, and QA Walkaway (04. Systems)',
      'Day-One Hire Field Guide so crews deliver your signature standard without babysitting (04. Systems)',
      '3-Lens Adaptive Financial Scorecard wired for weekly QBO & CPA visibility (08. Scorecard)',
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
  zoneLabel: 'Center · Mandatory Entry',
  name: 'Launchpad',
  price: '$195 Flat Fee · 1–2 Business Days',
  summary:
    'Mandatory starting point before a single asset is built. We extract your real operation in plain English, expose your 1–2 Red-Zone leaks across the 4 Blocks, and prescribe only the modular bricks you need.',
  deliverable:
    '1-Page Spiral Diagnostic Roadmap, Red-Zone Leak Analysis & Custom Bundle Prescription (100% credited toward any bundle within 7 days).',
};

export const SPIRAL_OUTER = {
  id: 'horizon',
  zoneLabel: 'Outer Ring · Built-In Graduation Close',
  name: 'Horizon',
  price: 'Built Into Every Bundle',
  summary:
    'Completed during the final 15 minutes of every bundled build so your systems outlast our engagement. You graduate with exact capacity, burnout, and hiring math.',
  deliverable:
    '1-Page 12-Month Capacity & Hiring Trigger Roadmap, permanent Sorted Alumni VIP partner access, and our 3-Referral Reciprocity Loop.',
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
      'Price every ingredient to the penny first, then deploy plain-spoken scripts so every new lead scales profit instead of burnout.',
    soloRedZone: true,
    tradeRedZone: true,
    soloLeakNote:
      'Common Solo Red-Zone: Guesswork quotes ignore hidden prep, travel, and COI costs—and slow custom replies cause good leads to ghost.',
    tradeLeakNote:
      'Common Trade Shop Red-Zone: Bloated QBO item lists and unpriced prep/rush complexity quietly compress crew gross margins below 35%.',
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
      'Parallel Protection: Separates personal and business bank accounts early and fixes GL/Liquor/E&O coverage gaps via warm local partner intros.',
    tradeLeakNote:
      'Executive Steering: Replaces Friday bank-balance guessing with a weekly 3-Lens Scorecard synced to QBO and your CPA.',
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
    hook: 'Name your highest-profit craft, lock in your ideal buyer profiles, and draw a hard line against nightmare clients.',
    deliverable:
      '1-Page Strategic Positioning Charter, Segmented X → Y Value Promise Table, What We Do / Do Not Do Matrix, and Printable 5-Point Anti-Avatar Red Flag Filter.',
    problemSolved:
      'Stops you from competing on price with bargain hunters and filters out high-headache inquiries before they land on your calendar.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-02',
    number: '02',
    blockId: 'identity',
    blockLabel: 'Block 1: Identity',
    role: 'Internal',
    title: '02. Menu',
    hook: 'Turn messy custom work into crisp Good / Better / Best turnkey packages with airtight scope fences—before adding price math.',
    deliverable:
      '80/20 Commodity Kill List, Good / Better / Best Service Menu with Rate Fences, Bespoke Decoy Anchor, and Recurring B2B / Continuity Offer.',
    problemSolved:
      'Ends custom-quoting exhaustion and scope creep by making buyers self-select clear tiers instead of negotiating every detail.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
  {
    id: 'brick-03',
    number: '03',
    blockId: 'curate',
    blockLabel: 'Block 2: Curate',
    role: 'Internal',
    title: '03. Journey',
    hook: 'Choreograph every handoff from deposit to wrap-up so clients feel taken care of without chasing you for updates.',
    deliverable:
      '4-Stage Operational Journey Blueprint (Booking → Prep → Delivery → Closeout) + Branded Client-Facing Expectations Map PDF.',
    problemSolved:
      'Eliminates dropped handoffs, unprepared clients, missed deposits, and endless back-and-forth text threads.',
    bundles: ['Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-04',
    number: '04',
    blockId: 'curate',
    blockLabel: 'Block 2: Curate',
    role: 'Internal',
    title: '04. Systems',
    hook: 'Pull your signature quality out of your head onto waterproof, high-contrast checklists any helper or crew can follow.',
    deliverable:
      'Print-Ready Laminated 3-Phase Execution Checklists (Loadout/Prep, Delivery Rhythm, Final QA Walkaway) + Day-One Hire Field Guide.',
    problemSolved:
      'Eliminates rework and lets assistants or field crews hit your exact 10/10 standard without constant babysitting.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
  {
    id: 'brick-05',
    number: '05',
    blockId: 'cashflow',
    blockLabel: 'Block 3: Cashflow',
    role: 'Internal',
    title: '05. Pricing',
    hook: 'Price every ingredient, prep hour, and complexity multiplier to the penny so you quote in 60 seconds at 50%+ gross margin.',
    deliverable:
      '6-Core + À La Carte QBO Pricing Matrix (with 5-Filter Audit for B2B), 50%/75%/100% Complexity Markups, Walk-Away Minimum Floor, and Laminated Quick-Quote Sheet.',
    problemSolved:
      'Replaces gut-feel pricing and QuickBooks SKU bloat with mathematically protected gross margins on every job.',
    bundles: ['Profit & Quoting Engine', 'Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
  {
    id: 'brick-06',
    number: '06',
    blockId: 'cashflow',
    blockLabel: 'Block 3: Cashflow',
    role: 'External',
    title: '06. Connecting',
    hook: 'Respond to inquiries in 15 seconds and hold full price calmly using word-for-word consultative scripts.',
    deliverable:
      '4-Phase Consultative Sales Playbook, 15-Second Phone/DM Triage Auto-Responder Shortcuts, and Price Objection Counter Cards.',
    problemSolved:
      'Stops lead ghosting and panic discounting—moving qualified buyers straight to a paid deposit.',
    bundles: ['Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-07',
    number: '07',
    blockId: 'ownership',
    blockLabel: 'Block 4: Ownership',
    role: 'Parallel Protection',
    title: '07. Protection',
    hook: 'Triggered early in parallel right after Launchpad or 01. Positioning so entity, banking, and insurance setup never slows your build.',
    deliverable:
      'LLC/DBA & Profit First Bank Separation Checklist, GL / Liquor / E&O Insurance Gap Audit, and Warm Concierge Intros to Vetted Local Partners.',
    problemSolved:
      'Protects personal assets and saves weeks by running attorney, broker, and CPA handoffs alongside Blocks 1–3.',
    bundles: ['Business-in-a-Box', 'Single Brick ($250)'],
  },
  {
    id: 'brick-08',
    number: '08',
    blockId: 'ownership',
    blockLabel: 'Block 4: Ownership',
    role: 'Internal',
    title: '08. Scorecard',
    hook: 'Trade Friday bank-balance anxiety for a 15-minute weekly pulse on real gross margin, bookings, and cash.',
    deliverable:
      'Weekly 3–5 Metric Solo Scorecard or 3-Lens Adaptive Financial Scorecard (Cash, Margin & Utilization) + QBO/CPA Handoff Spec.',
    problemSolved:
      'Gives you clear weekly numbers so hiring, pricing, and cash decisions are backed by facts rather than gut feel.',
    bundles: ['Business-in-a-Box', 'B2B Commercial Scaling Sprint', 'Single Brick ($250)'],
  },
];

export const DELIVERABLE_PREVIEWS = [
  {
    id: 'roadmap',
    tabLabel: 'Launchpad Roadmap',
    brickTag: 'Launchpad Output · Delivered in 1–2 Days',
    title: '1-Page Spiral Diagnostic Roadmap',
    caption:
      'Every engagement starts with a plain-spoken single-page triage sheet isolating your 1–2 Red-Zone leaks before you spend a dollar on a build.',
    rows: [
      { label: 'Client Profile', value: 'Solo Event Mixologist · $140k/yr · High inquiry ghosting' },
      { label: 'Red-Zone #1 (Block 1 · 02. Menu)', value: 'Zero standard packages; custom menus take 45 min per lead' },
      { label: 'Red-Zone #2 (Block 3 · 05. Pricing)', value: 'No travel/setup minimums or $2M liquor COI cost built into rates' },
      { label: 'Parallel Trigger (07. Protection)', value: 'Immediate warm intro to Commercial Liquor Liability Broker + Profit First banking' },
      { label: 'Prescribed Bundle', value: 'Profit & Quoting Engine ($795) — $195 Launchpad credited in full' },
    ],
  },
  {
    id: 'quick-quote',
    tabLabel: '60-Sec Quick-Quote Sheet',
    brickTag: '02. Menu & 05. Pricing Output · Laminated Card',
    title: '60-Second Field & Phone Quick-Quote Matrix',
    caption:
      'Stop losing leads while taking 3 days to write an estimate. Quote Good / Better / Best tiers with built-in complexity multipliers on the spot.',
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
    tabLabel: 'Laminated Day-One Checklist',
    brickTag: '04. Systems Output · Waterproof Field / Studio SOP',
    title: '3-Phase Execution Standard & Day-One Hire Checklist',
    caption:
      'Formatted in high-contrast typography ready to laminate for a work van, event kit, or studio station—so every job hits your 10/10 standard.',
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
      'Cutting through daily operational chaos with plain-spoken diagnostics and simple roadmaps so business owners always know their next right move.',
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
    tierLabel: 'Tier 2 · Better',
    name: 'Profit & Quoting Engine',
    price: '$795',
    turnaround: '5–7 business days · Flat-fee upfront',
    audience: 'For Solo Operators Bleeding Margin',
    bricksIncluded: '01. Positioning · 02. Menu · 04. Systems · 05. Pricing',
    highlights: [
      '01. Positioning — Strategic Charter & Anti-Avatar Red Flag Filter',
      '02. Menu — Good / Better / Best Turnkey Tiers with Scope Fences',
      '04. Systems — Laminated 3-Phase Execution Checklists & Hire Guide',
      '05. Pricing — ABC Pricing Matrix & 60-Second Quick-Quote Sheet',
      'Horizon — 12-Month Capacity & Hiring Trigger Graduation Close',
    ],
  },
  {
    id: 'business-in-a-box',
    tierLabel: 'Tier 3 · Best · Most Popular',
    name: 'Business-in-a-Box',
    price: '$1,495',
    turnaround: '5–10 business days · Full operational turnkey',
    audience: 'Complete Turnkey System for Independent Pros',
    bricksIncluded: 'All 4 Blocks (Bricks 01–08) + VIP Partner Handoffs + Horizon',
    highlights: [
      'Block 1: Identity — 01. Positioning & 02. Menu',
      'Block 2: Curate — 03. Journey & 04. Systems',
      'Block 3: Cashflow — 05. Pricing & 06. Connecting',
      'Block 4: Ownership — 07. Protection (VIP Intros) & 08. Scorecard',
      'Horizon — 12-Month Graduation Close + Alumni Partner Access',
    ],
    featured: true,
  },
  {
    id: 'b2b-scaling',
    tierLabel: 'Trade & Service Shops · 2–3 Crews',
    name: 'B2B Commercial Scaling Sprint',
    price: '$2,495',
    turnaround: '7–10 business days · Built for $500k–$2M shops',
    audience: 'For Multi-Crew Shops Fixing Estimator & Margin Drift',
    bricksIncluded: '02. Menu · 04. Systems · 05. Pricing (QBO 5-Filter Audit) · 08. Scorecard (3-Lens Adaptive) + Horizon',
    highlights: [
      '02. Menu — Commercial & Recurring B2B Maintenance Tiers',
      '04. Systems — Crew-Ready Laminated Field SOPs & Day-One Hire Guide',
      '05. Pricing — Full QBO 5-Filter SKU Audit & 6-Core Pricing Engine',
      '08. Scorecard — 3-Lens Adaptive Financial Scorecard & CPA Spec',
      'Horizon — 12-Month Crew Capacity & Hiring Trigger Roadmap',
    ],
  },
  {
    id: 'fractional-gm',
    tierLabel: 'Decoy Anchor · Multi-Crew',
    name: 'On-Site Fractional GM Overhaul',
    price: '$5,500+',
    turnaround: 'Custom multi-week on-site engagement',
    audience: 'Multi-Crew Custom Operational Buildout',
    bricksIncluded: 'Decoy Anchor · In-Person Shadowing + Custom ERP & Leadership Rollout',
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
    scope: 'LLC / S-Corp setup, airtight client service agreements, deposit clauses, lien rights, and written scope-fence protection.',
  },
  {
    role: 'Commercial Insurance Broker',
    scope: 'General Liability, commercial auto, studio/tools coverage, $2M liquor liability COIs for event pros, and E&O audits.',
  },
  {
    role: 'CPA / Bookkeeper',
    scope: 'Clean QBO chart of accounts, Profit First cash separation, job-level margin tracking, and zero-surprise quarterly taxes.',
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

export const PRESCRIBED_BUNDLE_OPTIONS = [
  'Undecided / In Triage',
  'Single Brick ($250)',
  'Profit & Quoting Engine ($795)',
  'Business-in-a-Box ($1,495)',
  'B2B Commercial Scaling Sprint ($2,495)',
  'On-Site Fractional GM Overhaul ($5,500+)',
];
