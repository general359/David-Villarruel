import type { Lang } from '../lib/i18n';
import {
  CLIENT_STRESS_QUOTES,
  CORE_VALUES,
  DELIVERABLE_PREVIEWS,
  DISQUALIFIER_LIST,
  LAUNCHPAD_INDUSTRY_PRESETS,
  LAUNCHPAD_QUESTIONS,
  OPERATOR_TRACKS,
  PARTNER_ECOSYSTEM,
  PARTNER_VETTING_STANDARDS,
  POSITIONING_ANTI_AVATAR_FLAGS,
  POSITIONING_CUSTOMER_PAINS,
  PRICING_TIERS,
  SPIRAL_BLOCKS,
  SPIRAL_BRICKS,
  SPIRAL_CENTER,
  SPIRAL_OUTER,
} from './sortedContent';
import {
  CLIENT_STRESS_QUOTES_ES,
  CORE_VALUES_ES,
  DELIVERABLE_PREVIEWS_ES,
  DISQUALIFIER_LIST_ES,
  LAUNCHPAD_INDUSTRY_PRESETS_ES,
  LAUNCHPAD_QUESTIONS_ES,
  OPERATOR_TRACKS_ES,
  PARTNER_ECOSYSTEM_ES,
  PARTNER_VETTING_STANDARDS_ES,
  POSITIONING_ANTI_AVATAR_FLAGS_ES,
  POSITIONING_CUSTOMER_PAINS_ES,
  PRICING_TIERS_ES,
  SPIRAL_BLOCKS_ES,
  SPIRAL_BRICKS_ES,
  SPIRAL_CENTER_ES,
  SPIRAL_OUTER_ES,
} from './sortedContentEs';

export function getSortedContent(lang: Lang) {
  if (lang === 'es') {
    return {
      industryPresets: LAUNCHPAD_INDUSTRY_PRESETS_ES,
      stressQuotes: CLIENT_STRESS_QUOTES_ES,
      operatorTracks: OPERATOR_TRACKS_ES,
      disqualifiers: DISQUALIFIER_LIST_ES,
      spiralCenter: SPIRAL_CENTER_ES,
      spiralOuter: SPIRAL_OUTER_ES,
      spiralBlocks: SPIRAL_BLOCKS_ES,
      spiralBricks: SPIRAL_BRICKS_ES,
      deliverablePreviews: DELIVERABLE_PREVIEWS_ES,
      coreValues: CORE_VALUES_ES,
      pricingTiers: PRICING_TIERS_ES,
      partnerEcosystem: PARTNER_ECOSYSTEM_ES,
      partnerVettingStandards: PARTNER_VETTING_STANDARDS_ES,
      launchpadQuestions: LAUNCHPAD_QUESTIONS_ES,
      positioningPains: POSITIONING_CUSTOMER_PAINS_ES,
      positioningAntiAvatarFlags: POSITIONING_ANTI_AVATAR_FLAGS_ES,
    };
  }

  return {
    industryPresets: LAUNCHPAD_INDUSTRY_PRESETS,
    stressQuotes: CLIENT_STRESS_QUOTES,
    operatorTracks: OPERATOR_TRACKS,
    disqualifiers: DISQUALIFIER_LIST,
    spiralCenter: SPIRAL_CENTER,
    spiralOuter: SPIRAL_OUTER,
    spiralBlocks: SPIRAL_BLOCKS,
    spiralBricks: SPIRAL_BRICKS,
    deliverablePreviews: DELIVERABLE_PREVIEWS,
    coreValues: CORE_VALUES,
    pricingTiers: PRICING_TIERS,
    partnerEcosystem: PARTNER_ECOSYSTEM,
    partnerVettingStandards: PARTNER_VETTING_STANDARDS,
    launchpadQuestions: LAUNCHPAD_QUESTIONS,
    positioningPains: POSITIONING_CUSTOMER_PAINS,
    positioningAntiAvatarFlags: POSITIONING_ANTI_AVATAR_FLAGS,
  };
}
