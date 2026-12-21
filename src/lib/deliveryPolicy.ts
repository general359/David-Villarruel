import {horizonPrefix} from './fieldwork.ts';
import { readMenu } from './menuIntake.ts';
import type { MenuInputPayload } from './deliverables';

// Keep the generation boundary independent of the browser and Firestore.
const requiredText = {
  launchpad: ['industry','revenueTier','q1WhoPays','q2WhyPickYou','q3FindAndBook','q4Communication','q5HowPaid','q6ToolsAndWork','q7HelpAndMoney','q8Goal'],
  positioning: ['oneLineSummary','q1CoreFocus','q2CommodityTrap','q5DreamState','q6SignatureStandard'],
  menu: ['q1KeepServices','q2KillList','q3TierIdeas','q4ScopeCreepFences','q5DecoyAndRecurring'],
  journey: ['q1BookingToStart','q2PrepConfusion','q3DeliveryTouchpoints','q4UpdateChasing','q5PostJobCloseout'],
  systems: ['q1TargetService','q2LoadoutPrep','q3DeliveryRhythm','q4FinalQaWalkaway','q5DayOneHireRules'],
  pricing: ['q1DirectCosts','q2TimeAndOverhead','q3CurrentRatesAndFloor','q4ComplexityTriggers','q5DepositAndTerms'],
  connecting: ['q1LeadChannels','q2FirstQuestions','q3TopObjections','q4WhereLeadsGhost','q5BookingGoal'],
  protection: ['q1EntityStructure','q2BankingSeparation','q3InsuranceCoverage','q4ContractsAndDeposits','q5NeededAdvisors'],
  scorecard: ['q1CurrentTracking','q2WeeklyTargets','q3JobMarginVisibility','q4FinancialBlindSpots','q5CadenceAndCpa'],
  horizon: ['q1WorkloadCeiling','q2TwelveMonthGoal','q3NextHireRole','q4DelegationBlockers','q5PeerReferralNetwork'],
};

const text = (v: unknown, min = 1, max = 2000) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;

export function completeInput(kind: keyof typeof requiredText, data: Record<string, unknown>) {
  if (!text(data.fullName, 2, 120) || !text(data.businessName, 1, 140)) return false;
  if (!requiredText[kind].every(key => text(data[key], key === 'industry' || key === 'revenueTier' ? 2 : 5))) return false;
  if (kind === 'menu') {
    try { readMenu(data as unknown as MenuInputPayload); return true; }
    catch { return false; }
  }
  if(kind==='horizon'&&String(data.q5PeerReferralNetwork).startsWith(horizonPrefix)){
    return text(String(data.q5PeerReferralNetwork).slice(horizonPrefix.length),5);
  }
  if (kind === 'scorecard') return data.operatorMode === 'Solo Operator' || data.operatorMode === 'Multi-Crew Shop';
  if (kind !== 'positioning') return true;
  const buyers = data.q3BuyerProfiles;
  const selected = (list: unknown, other: unknown) =>
    Array.isArray(list) && list.length <= 10 && list.every(item => text(item, 1, 200)) &&
    (other == null || text(other, 0, 1000)) && (list.length > 0 || text(other, 3, 1000));
  return text(data.oneLineSummary, 5, 300) && Array.isArray(buyers) && buyers.length >= 1 && buyers.length <= 3 &&
    buyers.every(b => b && text(b.whoWritesCheck, 2, 300) && text(b.trigger, 2, 500) && text(b.whyHighProfit, 2, 500)) &&
    selected(data.q4PainsSelected, data.q4PainsOther) &&
    selected(data.q7AntiAvatarSelected, data.q7AntiAvatarOther);
}

type Schema = {
  type: string;
  properties?: Record<string, Schema>;
  items?: Schema;
  enum?: string[];
};

// Project only fields declared by the module schema, including nested objects.
// Operator annotations never belong in the anonymous response.
export function publicFields(value: unknown, schema: Schema): unknown {
  if (schema.type === 'object' && schema.properties && value && typeof value === 'object' && !Array.isArray(value)) {
    const output: Record<string, unknown> = {};
    for (const [name, child] of Object.entries(schema.properties)) {
      if (name !== 'consultantQaFlags') output[name] = publicFields((value as Record<string, unknown>)[name], child);
    }
    return output;
  }
  if (schema.type === 'array' && schema.items && Array.isArray(value)) {
    return value.map(item => publicFields(item, schema.items!));
  }
  if (schema.type === 'string' && typeof value === 'string' && (!schema.enum || schema.enum.includes(value))) return value;
  if (schema.type === 'boolean' && typeof value === 'boolean') return value;
  throw new Error('Incomplete deliverable');
}
