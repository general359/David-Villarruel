/**
 * Sorted Ventures — Single Source of Truth for Flat-Fee Bundles, Prices & Included Bricks.
 * Shared across server-side AI prompt generation (server.ts), EN/ES Pricing cards,
 * manual AI prompt wrappers, and Operator Admin selectors.
 */

export type SortedBundleId =
  | 'single-brick'
  | 'profit-quoting'
  | 'business-in-a-box'
  | 'b2b-scaling'
  | 'fractional-gm';

export interface SortedBundleSpec {
  id: SortedBundleId;
  name: string;
  nameEs: string;
  price: string;
  optionLabel: string;
  bricksIncluded: string;
  bricksIncludedEs: string;
  aiPromptLine: string;
  isDecoyAnchor?: boolean;
}

export const SORTED_BUNDLES: readonly SortedBundleSpec[] = [
  {
    id: 'single-brick',
    name: 'Single Brick',
    nameEs: 'Pieza Individual',
    price: '$250',
    optionLabel: 'Single Brick ($250)',
    bricksIncluded: 'Any 1 brick (01–08)',
    bricksIncludedEs: 'Cualquier pieza individual (01–08)',
    aiPromptLine: '- Single Brick ($250): Any 1 brick (01–08)',
  },
  {
    id: 'profit-quoting',
    name: 'Profit & Quoting Engine',
    nameEs: 'Motor de Ganancia y Cotización',
    price: '$795',
    optionLabel: 'Profit & Quoting Engine ($795)',
    bricksIncluded: '01. Positioning · 02. Menu · 04. Systems · 05. Pricing + Horizon',
    bricksIncludedEs: '01. Posicionamiento · 02. Menú · 04. Sistemas · 05. Precios + Horizonte',
    aiPromptLine:
      '- Profit & Quoting Engine ($795): 01. Positioning, 02. Menu, 04. Systems, 05. Pricing + Horizon',
  },
  {
    id: 'business-in-a-box',
    name: 'Business-in-a-Box',
    nameEs: 'Negocio Llave en Mano',
    price: '$1,495',
    optionLabel: 'Business-in-a-Box ($1,495)',
    bricksIncluded: 'All 4 Blocks (Bricks 01–08) + VIP Partner Handoffs + Horizon',
    bricksIncludedEs: 'Los 4 Bloques (Piezas 01–08) + Aliados VIP + Horizonte',
    aiPromptLine:
      '- Business-in-a-Box ($1,495): All 4 Blocks (Bricks 01–08) + VIP Partner Handoffs + Horizon',
  },
  {
    id: 'b2b-scaling',
    name: 'B2B Commercial Scaling Sprint',
    nameEs: 'Sprint de Escalamiento Comercial B2B',
    price: '$2,495',
    optionLabel: 'B2B Commercial Scaling Sprint ($2,495)',
    bricksIncluded:
      '02. Menu · 04. Systems · 05. Pricing (QBO 5-Filter Audit) · 08. Scorecard (3-Lens Adaptive) + Horizon',
    bricksIncludedEs:
      '02. Menú · 04. Sistemas · 05. Precios (Auditoría QBO 5 Filtros) · 08. Tablero (3 Lentes) + Horizonte',
    aiPromptLine:
      '- B2B Commercial Scaling Sprint ($2,495): 02. Menu, 04. Systems, 05. Pricing (QBO 5-Filter Audit), 08. Scorecard (3-Lens Adaptive) + Horizon',
  },
  {
    id: 'fractional-gm',
    name: 'On-Site Fractional GM Overhaul',
    nameEs: 'Transformación GM Fraccional en Sitio',
    price: '$5,500+',
    optionLabel: 'On-Site Fractional GM Overhaul ($5,500+)',
    bricksIncluded:
      'Decoy Anchor · Custom multi-week on-site engagement (In-Person Shadowing + Custom ERP & Leadership Rollout)',
    bricksIncludedEs:
      'Ancla Empresarial · Implementación presencial multi-semana (Acompañamiento en Sitio + ERP y Liderazgo)',
    aiPromptLine:
      '- On-Site Fractional GM Overhaul ($5,500+): Custom multi-week on-site engagement (Decoy Anchor)',
    isDecoyAnchor: true,
  },
] as const;

export const BUNDLE_MAP: Record<SortedBundleId, SortedBundleSpec> = {
  'single-brick': SORTED_BUNDLES[0],
  'profit-quoting': SORTED_BUNDLES[1],
  'business-in-a-box': SORTED_BUNDLES[2],
  'b2b-scaling': SORTED_BUNDLES[3],
  'fractional-gm': SORTED_BUNDLES[4],
};

export const SHARED_PRESCRIBED_BUNDLE_OPTIONS: string[] = [
  'Undecided / In Triage',
  ...SORTED_BUNDLES.map((b) => b.optionLabel),
];

export function formatBundlesForAIPrompt(): string {
  return SORTED_BUNDLES.map((b) => b.aiPromptLine).join('\n');
}
