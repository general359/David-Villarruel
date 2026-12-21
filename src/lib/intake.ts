import type {OfferPlan} from './menu';
export type ApprovedServices=Pick<OfferPlan,'entry'|'offers'|'changes'>&{
  components:Pick<OfferPlan['assets'][number],'name'|'role'|'unit'|'delegate'>[]
};
// A case reference is a correlation key only. It never grants read access.
export interface ClientParams {
  name?: string;
  business?: string;
  email?: string;
  caseId?: string;
  practice?: boolean;
  selectedBuyers?: {segment:string; buyingTrigger:string}[];
  path?: import('./servicePath').Path;
  offerIndex?: number;
  approvedServices?: ApprovedServices;
  menuNeeds?: {buyer:string; need:string; outcome:string; evidence:string; source:string}[];
  menuDecisions?: Partial<Record<'q1KeepServices' | 'q2KillList' | 'q4ScopeCreepFences', string>>;
}

export function caseRef(value?: string | null) {
  return value && /^diag_[A-Za-z0-9_-]{1,59}$/.test(value) ? value : undefined;
}

// Keep the existing Firestore document shape and create-only rules. The suffix
// follows the unique intake ID and survives later links created by the console.
export function caseFromId(id: string) {
  return caseRef(id) || caseRef(id.split('__case_')[1]);
}

export function intakeIdWithCase(uniqueId: string, ref?: string) {
  const id = caseRef(ref);
  if (!id) return uniqueId;
  const combined = uniqueId + '__case_' + id;
  if (combined.length > 128) throw new Error('Invalid intake reference');
  return combined;
}

type Contact = { id: string; email: string; businessName: string };
const normalize = (text: string) => text.trim().toLowerCase();

export function linkedCase<T extends Contact>(intake: Contact, leads: T[]) {
  const id = caseFromId(intake.id);
  if (!id) return undefined;
  return leads.find(lead => lead.id === id &&
    normalize(lead.email) === normalize(intake.email) &&
    normalize(lead.businessName) === normalize(intake.businessName));
}

export function clientLink(origin: string, route: string, id: string, lang: 'en' | 'es') {
  const ref = caseFromId(id);
  const query = new URLSearchParams({ lang });
  if (ref) query.set('case', ref);
  return origin + '/#' + route + '?' + query;
}

export function draftIdentity(params: ClientParams) {
  return JSON.stringify([params.caseId || '', normalize(params.email || ''),
    params.name?.trim() || '', params.business?.trim() || '', !!params.practice]);
}

type Draft = { fullName: string; businessName: string; email: string };

export function readDraft<T extends Draft>(store: Storage, key: string, prefix: string,
  params: ClientParams, base: T): T | undefined {
  const mail = normalize(params.email || '');
  const legacy = mail.replace(/[^a-z0-9]/g, '_').slice(0, 48);
  const keys = [key];
  if (mail && !params.caseId) {
    keys.push(prefix + legacy);
    if (prefix === 'sorted_positioning_draft_v1_') keys.push('sorted_step1_draft_v1_' + legacy);
  }
  for (const candidate of keys) {
    const raw = store.getItem(candidate);
    if (raw === null) continue;
    // A tombstone for a cleared/migrated draft prevents old v1 data resurfacing.
    if (raw === 'null') return;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return;
    if (mail && (typeof data.email !== 'string' || normalize(data.email) !== mail)) return;
    if (candidate !== key && ((params.name && params.name !== data.fullName) ||
      (params.business && params.business !== data.businessName))) return;
    const restored = { ...base };
    for (const [field, initial] of Object.entries(base)) {
      const value = data[field];
      if (value === undefined) continue;
      if (Array.isArray(initial)) {
        if (!Array.isArray(value)) return;
        if (field === 'q3BuyerProfiles') {
          if (!value.length || value.length > 3 || !value.every(b =>
            b && ['whoWritesCheck', 'trigger', 'whyHighProfit'].every(k => typeof b[k] === 'string') &&
            ['roles','economics'].every(k => b[k] === undefined || typeof b[k] === 'string'))) return;
        } else if (!value.every(v => typeof v === 'string')) return;
      } else if (field === 'answers') {
        if (!value || typeof value !== 'object' || Array.isArray(value) ||
          !Object.values(value).every(v => typeof v === 'string')) return;
      } else if (field === 'selectedMode') {
        if (value !== 'Solo Operator' && value !== 'Multi-Crew Shop') return;
      } else if (typeof value !== 'string') return;
      Object.assign(restored, { [field]: value });
    }
    return restored;
  }
}
