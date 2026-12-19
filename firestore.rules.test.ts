/**
 * Phase 0 Security Test Specification for Sorted Ventures Firestore Rules.
 * Verifies all "Dirty Dozen" adversarial payloads are rejected by firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'diagnosticSubmissions' | 'partnerApplications' | 'admins';
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  authContext: 'unauthenticated' | 'non_admin_verified' | 'admin_unverified' | 'admin_verified';
  payload?: Record<string, unknown>;
  docId: string;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Create',
    collection: 'diagnosticSubmissions',
    operation: 'create',
    authContext: 'unauthenticated',
    docId: 'sub_shadow_01',
    payload: {
      fullName: 'Alex Mercer',
      businessName: 'Mercer Paint Co',
      industry: 'Painting',
      revenueTier: 'Solo Operator',
      email: 'alex@mercerpaint.example',
      phone: '555-0101',
      q1WhoPays: 'Residential homeowners in suburbs',
      q2WhyPickYou: 'Clean prep work and zero mess',
      q3FindAndBook: 'Referrals and text messages',
      q4Communication: 'Direct SMS before arrival',
      q5HowPaid: 'Half upfront half on completion',
      q6ToolsAndWork: 'Sprayers, ladders, and van',
      q7HelpAndMoney: 'Paint supplier and occasional helper',
      q8Goal: 'Consistent 50% gross margin',
      status: 'New',
      isVerified: true
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 2,
    name: 'Status Spoofing on Create',
    collection: 'diagnosticSubmissions',
    operation: 'create',
    authContext: 'unauthenticated',
    docId: 'sub_status_02',
    payload: {
      status: 'Upgraded'
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 3,
    name: 'Client Timestamp Forgery',
    collection: 'diagnosticSubmissions',
    operation: 'create',
    authContext: 'unauthenticated',
    docId: 'sub_time_03',
    payload: {
      createdAt: '2020-01-01T00:00:00Z'
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 4,
    name: 'Oversized / Malformed Document ID Poisoning',
    collection: 'diagnosticSubmissions',
    operation: 'create',
    authContext: 'unauthenticated',
    docId: 'bad$id_'.repeat(30),
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 5,
    name: 'Denial-of-Wallet Payload Bloat (>2000 chars)',
    collection: 'diagnosticSubmissions',
    operation: 'create',
    authContext: 'unauthenticated',
    docId: 'sub_bloat_05',
    payload: {
      q1WhoPays: 'A'.repeat(2500)
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 6,
    name: 'Invalid Email Format Bypass',
    collection: 'diagnosticSubmissions',
    operation: 'create',
    authContext: 'unauthenticated',
    docId: 'sub_email_06',
    payload: {
      email: 'not-a-valid-email'
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 7,
    name: 'Anonymous PII Read Scrape',
    collection: 'diagnosticSubmissions',
    operation: 'list',
    authContext: 'unauthenticated',
    docId: 'any',
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 8,
    name: 'Authenticated Non-Admin PII Read Scrape',
    collection: 'partnerApplications',
    operation: 'get',
    authContext: 'non_admin_verified',
    docId: 'partner_01',
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 9,
    name: 'Unverified Admin Email Spoof Attack',
    collection: 'diagnosticSubmissions',
    operation: 'list',
    authContext: 'admin_unverified',
    docId: 'any',
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 10,
    name: 'Self-Assigned Admin Role Escalation',
    collection: 'admins',
    operation: 'create',
    authContext: 'non_admin_verified',
    docId: 'attacker_uid',
    payload: {
      email: 'attacker@example.com',
      role: 'admin'
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 11,
    name: 'Non-Admin Status Tampering on Update',
    collection: 'diagnosticSubmissions',
    operation: 'update',
    authContext: 'non_admin_verified',
    docId: 'sub_01',
    payload: {
      status: 'Reviewed'
    },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 12,
    name: 'Admin Immutable Field Corruption & Value Poisoning',
    collection: 'diagnosticSubmissions',
    operation: 'update',
    authContext: 'admin_verified',
    docId: 'sub_01',
    payload: {
      status: 'HackedStatus',
      createdAt: '2020-01-01T00:00:00Z'
    },
    expectedResult: 'PERMISSION_DENIED'
  }
];
