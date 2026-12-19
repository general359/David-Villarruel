import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Link2,
  Loader2,
  LogOut,
  Play,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  LAUNCHPAD_QUESTIONS,
  PRESCRIBED_BUNDLE_OPTIONS,
  SPIRAL_BRICKS,
} from '../data/sortedContent';
import {
  generateAutomatedDeliverable,
  type ConnectingDeliverable,
  type GeneratedDeliverableResult,
  type HorizonDeliverable,
  type JourneyDeliverable,
  type LaunchpadDeliverable,
  type MenuDeliverable,
  type PositioningDeliverable,
  type PricingDeliverable,
  type ProtectionDeliverable,
  type ScorecardDeliverable,
  type SystemsDeliverable,
} from '../lib/deliverables';
import {
  ADMIN_ALLOWLIST_EMAILS,
  auth,
  buildPreFilledConnectingUrl,
  buildPreFilledHorizonUrl,
  buildPreFilledJourneyUrl,
  buildPreFilledMenuUrl,
  buildPreFilledPositioningUrl,
  buildPreFilledPricingUrl,
  buildPreFilledProtectionUrl,
  buildPreFilledScorecardUrl,
  buildPreFilledSystemsUrl,
  computeSevenDayExpiry,
  db,
  formatConnectingForAI,
  formatHorizonForAI,
  formatJourneyForAI,
  formatLaunchpadForAI,
  formatMenuForAI,
  formatPositioningForAI,
  formatPricingForAI,
  formatProtectionForAI,
  formatScorecardForAI,
  formatSystemsForAI,
  generateSafeId,
  googleProvider,
  handleFirestoreError,
  OperationType,
  type BrickIntakeStatus,
  type ConnectingIntakeRecord,
  type DeliverableKind,
  type DeliverableRecord,
  type DeliverableStatus,
  type DiagnosticStatus,
  type HorizonIntakeRecord,
  type JourneyIntakeRecord,
  type LaunchpadSubmissionRecord,
  type MenuIntakeRecord,
  type PartnerApplicationRecord,
  type PartnerStatus,
  type PositioningIntakeRecord,
  type PositioningStatus,
  type PricingIntakeRecord,
  type ProtectionIntakeRecord,
  type ScorecardIntakeRecord,
  type SystemsIntakeRecord,
} from '../lib/firebase';
import type { Lang } from '../lib/i18n';
import { DeliverableViewer } from './DeliverableViewer';
import { KamonMark } from './KamonMark';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onOpenPositioningPreview: () => void;
  onOpenTestSandbox: () => void;
}

const DIAGNOSTIC_STATUSES: DiagnosticStatus[] = [
  'New',
  'Paid $195',
  'Call Scheduled',
  'Roadmap Delivered',
  'Upgraded / In Build',
  'Graduated (Alumni)',
  'Archived',
];

const POSITIONING_STATUSES: PositioningStatus[] = [
  'New',
  'In Synthesis',
  'Charter Delivered',
  'Approved',
];
const BRICK_STATUSES: BrickIntakeStatus[] = [
  'New',
  'In Synthesis',
  'Asset Delivered',
  'Approved',
];
const PARTNER_STATUSES: PartnerStatus[] = ['New', 'Vetting', 'Approved', 'Declined'];

type OperationalBrickKind =
  | 'menu'
  | 'journey'
  | 'systems'
  | 'pricing'
  | 'connecting'
  | 'protection'
  | 'scorecard'
  | 'horizon';

type OperationalBrickCollection =
  | 'menuIntakes'
  | 'journeyIntakes'
  | 'systemsIntakes'
  | 'pricingIntakes'
  | 'connectingIntakes'
  | 'protectionIntakes'
  | 'scorecardIntakes'
  | 'horizonIntakes';

type SelectedOperationalBrick =
  | { kind: 'menu'; record: MenuIntakeRecord }
  | { kind: 'journey'; record: JourneyIntakeRecord }
  | { kind: 'systems'; record: SystemsIntakeRecord }
  | { kind: 'pricing'; record: PricingIntakeRecord }
  | { kind: 'connecting'; record: ConnectingIntakeRecord }
  | { kind: 'protection'; record: ProtectionIntakeRecord }
  | { kind: 'scorecard'; record: ScorecardIntakeRecord }
  | { kind: 'horizon'; record: HorizonIntakeRecord };

function formatDate(ts: LaunchpadSubmissionRecord['createdAt']): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function todayIsoDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function csvEscape(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

function deliverableRecordToResult(rec: DeliverableRecord): GeneratedDeliverableResult {
  const generatedAt =
    rec.updatedAt && typeof rec.updatedAt.toDate === 'function'
      ? rec.updatedAt.toDate().toISOString()
      : rec.createdAt && typeof rec.createdAt.toDate === 'function'
      ? rec.createdAt.toDate().toISOString()
      : new Date().toISOString();

  switch (rec.kind) {
    case 'launchpad':
      return {
        kind: 'launchpad',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as LaunchpadDeliverable,
      };
    case 'positioning':
      return {
        kind: 'positioning',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as PositioningDeliverable,
      };
    case 'menu':
      return {
        kind: 'menu',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as MenuDeliverable,
      };
    case 'journey':
      return {
        kind: 'journey',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as JourneyDeliverable,
      };
    case 'systems':
      return {
        kind: 'systems',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as SystemsDeliverable,
      };
    case 'pricing':
      return {
        kind: 'pricing',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as PricingDeliverable,
      };
    case 'connecting':
      return {
        kind: 'connecting',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as ConnectingDeliverable,
      };
    case 'protection':
      return {
        kind: 'protection',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as ProtectionDeliverable,
      };
    case 'scorecard':
      return {
        kind: 'scorecard',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as ScorecardDeliverable,
      };
    case 'horizon':
      return {
        kind: 'horizon',
        lang: rec.lang,
        generatedAt,
        deliverable: rec.deliverable as unknown as HorizonDeliverable,
      };
  }
}

export function AdminDashboard({
  onBackToSite,
  onOpenPositioningPreview,
  onOpenTestSandbox,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'launchpad' | 'positioning' | OperationalBrickKind | 'partners'
  >('launchpad');

  const [submissions, setSubmissions] = useState<LaunchpadSubmissionRecord[]>([]);
  const [positioningIntakes, setPositioningIntakes] = useState<PositioningIntakeRecord[]>([]);
  const [menuIntakes, setMenuIntakes] = useState<MenuIntakeRecord[]>([]);
  const [journeyIntakes, setJourneyIntakes] = useState<JourneyIntakeRecord[]>([]);
  const [systemsIntakes, setSystemsIntakes] = useState<SystemsIntakeRecord[]>([]);
  const [pricingIntakes, setPricingIntakes] = useState<PricingIntakeRecord[]>([]);
  const [connectingIntakes, setConnectingIntakes] = useState<ConnectingIntakeRecord[]>([]);
  const [protectionIntakes, setProtectionIntakes] = useState<ProtectionIntakeRecord[]>([]);
  const [scorecardIntakes, setScorecardIntakes] = useState<ScorecardIntakeRecord[]>([]);
  const [horizonIntakes, setHorizonIntakes] = useState<HorizonIntakeRecord[]>([]);
  const [partners, setPartners] = useState<PartnerApplicationRecord[]>([]);
  const [deliverables, setDeliverables] = useState<DeliverableRecord[]>([]);
  const [updatingDeliverableId, setUpdatingDeliverableId] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'All' | DiagnosticStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Launchpad Lead Drawer State
  const [selectedLead, setSelectedLead] = useState<LaunchpadSubmissionRecord | null>(null);
  const [profileDraft, setProfileDraft] = useState<{
    prescribedBundle: string;
    redZoneModules: string[];
    amountPaid: string;
    roadmapDeliveredAt: string;
    adminNotes: string;
  }>({
    prescribedBundle: PRESCRIBED_BUNDLE_OPTIONS[0],
    redZoneModules: [],
    amountPaid: '',
    roadmapDeliveredAt: '',
    adminNotes: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedProfileBadge, setSavedProfileBadge] = useState(false);

  // Selected 01. Positioning Intake Drawer State
  const [selectedPositioning, setSelectedPositioning] = useState<PositioningIntakeRecord | null>(
    null
  );
  const [positioningNotesDraft, setPositioningNotesDraft] = useState('');
  const [savingPositioningNotes, setSavingPositioningNotes] = useState(false);

  // Selected 02. Menu / 04. Systems / 05. Pricing Intake Drawer State
  const [selectedBrick, setSelectedBrick] = useState<SelectedOperationalBrick | null>(null);
  const [brickNotesDraft, setBrickNotesDraft] = useState('');
  const [savingBrickNotes, setSavingBrickNotes] = useState(false);

  // Automated Deliverable Generation State (inside Inspector Drawers)
  const [deliverableLang, setDeliverableLang] = useState<Lang>('en');
  const [leadDeliverable, setLeadDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingLeadDeliverable, setGeneratingLeadDeliverable] = useState(false);
  const [leadDeliverableError, setLeadDeliverableError] = useState<string | null>(null);

  const [posDeliverable, setPosDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingPosDeliverable, setGeneratingPosDeliverable] = useState(false);
  const [posDeliverableError, setPosDeliverableError] = useState<string | null>(null);

  const [brickDeliverable, setBrickDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingBrickDeliverable, setGeneratingBrickDeliverable] = useState(false);
  const [brickDeliverableError, setBrickDeliverableError] = useState<string | null>(null);

  // Clipboard feedback states
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      setPermissionDenied(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setSubmissions([]);
      setPositioningIntakes([]);
      setMenuIntakes([]);
      setJourneyIntakes([]);
      setSystemsIntakes([]);
      setPricingIntakes([]);
      setConnectingIntakes([]);
      setProtectionIntakes([]);
      setScorecardIntakes([]);
      setHorizonIntakes([]);
      setPartners([]);
      setDeliverables([]);
      return;
    }

    setLoadingData(true);
    const diagQuery = query(
      collection(db, 'diagnosticSubmissions'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const posQuery = query(
      collection(db, 'step1Intakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const menuQuery = query(
      collection(db, 'menuIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const journeyQuery = query(
      collection(db, 'journeyIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const systemsQuery = query(
      collection(db, 'systemsIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const pricingQuery = query(
      collection(db, 'pricingIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const connectingQuery = query(
      collection(db, 'connectingIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const protectionQuery = query(
      collection(db, 'protectionIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const scorecardQuery = query(
      collection(db, 'scorecardIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const horizonQuery = query(
      collection(db, 'horizonIntakes'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const partnerQuery = query(
      collection(db, 'partnerApplications'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const delivQuery = query(
      collection(db, 'deliverables'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );

    const unsubDiag = onSnapshot(
      diagQuery,
      (snap) => {
        const items: LaunchpadSubmissionRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LaunchpadSubmissionRecord, 'id'>),
        }));
        setSubmissions(items);
        setLoadingData(false);
        setPermissionDenied(false);
      },
      (err) => {
        setLoadingData(false);
        setPermissionDenied(true);
        try {
          handleFirestoreError(err, OperationType.LIST, 'diagnosticSubmissions');
        } catch {
          // Structured error logged
        }
      }
    );

    const unsubPos = onSnapshot(
      posQuery,
      (snap) => {
        const items: PositioningIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PositioningIntakeRecord, 'id'>),
        }));
        setPositioningIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'step1Intakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubPartners = onSnapshot(
      partnerQuery,
      (snap) => {
        const items: PartnerApplicationRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PartnerApplicationRecord, 'id'>),
        }));
        setPartners(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'partnerApplications');
        } catch {
          // Logged
        }
      }
    );

    const unsubDeliverables = onSnapshot(
      delivQuery,
      (snap) => {
        const items: DeliverableRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DeliverableRecord, 'id'>),
        }));
        setDeliverables(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'deliverables');
        } catch {
          // Logged
        }
      }
    );

    const unsubMenu = onSnapshot(
      menuQuery,
      (snap) => {
        const items: MenuIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MenuIntakeRecord, 'id'>),
        }));
        setMenuIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'menuIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubJourney = onSnapshot(
      journeyQuery,
      (snap) => {
        const items: JourneyIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<JourneyIntakeRecord, 'id'>),
        }));
        setJourneyIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'journeyIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubSystems = onSnapshot(
      systemsQuery,
      (snap) => {
        const items: SystemsIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SystemsIntakeRecord, 'id'>),
        }));
        setSystemsIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'systemsIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubPricing = onSnapshot(
      pricingQuery,
      (snap) => {
        const items: PricingIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PricingIntakeRecord, 'id'>),
        }));
        setPricingIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'pricingIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubConnecting = onSnapshot(
      connectingQuery,
      (snap) => {
        const items: ConnectingIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ConnectingIntakeRecord, 'id'>),
        }));
        setConnectingIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'connectingIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubProtection = onSnapshot(
      protectionQuery,
      (snap) => {
        const items: ProtectionIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProtectionIntakeRecord, 'id'>),
        }));
        setProtectionIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'protectionIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubScorecard = onSnapshot(
      scorecardQuery,
      (snap) => {
        const items: ScorecardIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ScorecardIntakeRecord, 'id'>),
        }));
        setScorecardIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'scorecardIntakes');
        } catch {
          // Logged
        }
      }
    );

    const unsubHorizon = onSnapshot(
      horizonQuery,
      (snap) => {
        const items: HorizonIntakeRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<HorizonIntakeRecord, 'id'>),
        }));
        setHorizonIntakes(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'horizonIntakes');
        } catch {
          // Logged
        }
      }
    );

    return () => {
      unsubDiag();
      unsubPos();
      unsubMenu();
      unsubJourney();
      unsubSystems();
      unsubPricing();
      unsubConnecting();
      unsubProtection();
      unsubScorecard();
      unsubHorizon();
      unsubPartners();
      unsubDeliverables();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (selectedLead) {
      setProfileDraft({
        prescribedBundle: selectedLead.prescribedBundle || PRESCRIBED_BUNDLE_OPTIONS[0],
        redZoneModules: selectedLead.redZoneModules || [],
        amountPaid:
          typeof selectedLead.amountPaid === 'number' ? String(selectedLead.amountPaid) : '',
        roadmapDeliveredAt: selectedLead.roadmapDeliveredAt || '',
        adminNotes: selectedLead.adminNotes || '',
      });
      setSavedProfileBadge(false);
      setLeadDeliverable(null);
      setLeadDeliverableError(null);
    }
  }, [selectedLead]);

  useEffect(() => {
    if (selectedPositioning) {
      setPositioningNotesDraft(selectedPositioning.adminNotes || '');
      setPosDeliverable(null);
      setPosDeliverableError(null);
    }
  }, [selectedPositioning]);

  useEffect(() => {
    if (selectedBrick) {
      setBrickNotesDraft(selectedBrick.record.adminNotes || '');
      setBrickDeliverable(null);
      setBrickDeliverableError(null);
    }
  }, [selectedBrick]);

  // Auto-link brick submissions to Launchpad records by email (fallback: businessName)
  const findLinkedLaunchpad = (intake: {
    email: string;
    businessName: string;
  }): LaunchpadSubmissionRecord | undefined => {
    const emailLower = intake.email.trim().toLowerCase();
    const bizLower = intake.businessName.trim().toLowerCase();
    return (
      submissions.find((s) => s.email.trim().toLowerCase() === emailLower) ||
      submissions.find((s) => s.businessName.trim().toLowerCase() === bizLower)
    );
  };

  const findSavedDeliverable = (
    submissionId: string,
    kind: DeliverableKind
  ): DeliverableRecord | undefined => {
    return deliverables.find((d) => d.submissionId === submissionId && d.kind === kind);
  };

  const filteredSubmissions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return submissions.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.businessName.toLowerCase().includes(q) ||
        item.industry.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [submissions, statusFilter, searchTerm]);

  const copyWithFeedback = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked by your browser.'
      );
    }
  };

  const handleStatusUpdate = async (
    lead: LaunchpadSubmissionRecord,
    nextStatus: DiagnosticStatus
  ) => {
    const path = `diagnosticSubmissions/${lead.id}`;
    const updates: Record<string, unknown> = {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    };

    if (nextStatus === 'Roadmap Delivered' && !lead.roadmapDeliveredAt) {
      updates.roadmapDeliveredAt = todayIsoDate();
    }

    try {
      await updateDoc(doc(db, 'diagnosticSubmissions', lead.id), updates);
      if (selectedLead && selectedLead.id === lead.id) {
        setSelectedLead({
          ...selectedLead,
          status: nextStatus,
          roadmapDeliveredAt:
            (updates.roadmapDeliveredAt as string | undefined) ?? selectedLead.roadmapDeliveredAt,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSaveClientProfile = async () => {
    if (!selectedLead) return;
    setSavingProfile(true);
    setSavedProfileBadge(false);
    const path = `diagnosticSubmissions/${selectedLead.id}`;
    const parsedPaid = Number(profileDraft.amountPaid);
    const amountPaid =
      profileDraft.amountPaid.trim() === '' || Number.isNaN(parsedPaid)
        ? 0
        : Math.max(0, Math.min(100000, parsedPaid));

    try {
      await updateDoc(doc(db, 'diagnosticSubmissions', selectedLead.id), {
        prescribedBundle: profileDraft.prescribedBundle.slice(0, 120),
        redZoneModules: profileDraft.redZoneModules.slice(0, 8),
        amountPaid,
        roadmapDeliveredAt: profileDraft.roadmapDeliveredAt.trim().slice(0, 40),
        adminNotes: profileDraft.adminNotes.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      setSelectedLead({
        ...selectedLead,
        prescribedBundle: profileDraft.prescribedBundle,
        redZoneModules: profileDraft.redZoneModules,
        amountPaid,
        roadmapDeliveredAt: profileDraft.roadmapDeliveredAt.trim(),
        adminNotes: profileDraft.adminNotes.trim(),
      });
      setSavedProfileBadge(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePositioningStatusUpdate = async (id: string, nextStatus: PositioningStatus) => {
    const path = `step1Intakes/${id}`;
    try {
      await updateDoc(doc(db, 'step1Intakes', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      if (selectedPositioning && selectedPositioning.id === id) {
        setSelectedPositioning({ ...selectedPositioning, status: nextStatus });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSavePositioningNotes = async () => {
    if (!selectedPositioning) return;
    setSavingPositioningNotes(true);
    const path = `step1Intakes/${selectedPositioning.id}`;
    try {
      await updateDoc(doc(db, 'step1Intakes', selectedPositioning.id), {
        adminNotes: positioningNotesDraft.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      setSelectedPositioning({ ...selectedPositioning, adminNotes: positioningNotesDraft.trim() });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setSavingPositioningNotes(false);
    }
  };

  const handlePartnerStatusUpdate = async (id: string, nextStatus: PartnerStatus) => {
    const path = `partnerApplications/${id}`;
    try {
      await updateDoc(doc(db, 'partnerApplications', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const brickCollectionFor = (kind: OperationalBrickKind): OperationalBrickCollection => {
    switch (kind) {
      case 'menu':
        return 'menuIntakes';
      case 'journey':
        return 'journeyIntakes';
      case 'systems':
        return 'systemsIntakes';
      case 'pricing':
        return 'pricingIntakes';
      case 'connecting':
        return 'connectingIntakes';
      case 'protection':
        return 'protectionIntakes';
      case 'scorecard':
        return 'scorecardIntakes';
      case 'horizon':
        return 'horizonIntakes';
    }
  };

  const handleBrickStatusUpdate = async (
    kind: OperationalBrickKind,
    id: string,
    nextStatus: BrickIntakeStatus
  ) => {
    const col = brickCollectionFor(kind);
    const path = `${col}/${id}`;
    try {
      await updateDoc(doc(db, col, id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      if (selectedBrick && selectedBrick.kind === kind && selectedBrick.record.id === id) {
        setSelectedBrick({
          ...selectedBrick,
          record: { ...selectedBrick.record, status: nextStatus },
        } as SelectedOperationalBrick);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSaveBrickNotes = async () => {
    if (!selectedBrick) return;
    setSavingBrickNotes(true);
    const col = brickCollectionFor(selectedBrick.kind);
    const path = `${col}/${selectedBrick.record.id}`;
    try {
      await updateDoc(doc(db, col, selectedBrick.record.id), {
        adminNotes: brickNotesDraft.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      setSelectedBrick({
        ...selectedBrick,
        record: { ...selectedBrick.record, adminNotes: brickNotesDraft.trim() },
      } as SelectedOperationalBrick);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setSavingBrickNotes(false);
    }
  };

  const handleDeleteRecord = async (
    collectionName:
      | 'diagnosticSubmissions'
      | 'step1Intakes'
      | OperationalBrickCollection
      | 'partnerApplications',
    id: string
  ) => {
    const path = `${collectionName}/${id}`;
    try {
      await deleteDoc(doc(db, collectionName, id));
      if (collectionName === 'diagnosticSubmissions' && selectedLead?.id === id) {
        setSelectedLead(null);
      }
      if (collectionName === 'step1Intakes' && selectedPositioning?.id === id) {
        setSelectedPositioning(null);
      }
      if (
        collectionName !== 'diagnosticSubmissions' &&
        collectionName !== 'step1Intakes' &&
        collectionName !== 'partnerApplications' &&
        selectedBrick?.record.id === id
      ) {
        setSelectedBrick(null);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleDeliverableStatusUpdate = async (
    record: DeliverableRecord,
    nextStatus: DeliverableStatus
  ) => {
    setUpdatingDeliverableId(record.id);
    const path = `deliverables/${record.id}`;
    try {
      await updateDoc(doc(db, 'deliverables', record.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setUpdatingDeliverableId(null);
    }
  };

  const handleGenerateLeadDeliverable = async (lead: LaunchpadSubmissionRecord) => {
    setGeneratingLeadDeliverable(true);
    setLeadDeliverableError(null);
    try {
      const res = await generateAutomatedDeliverable('launchpad', deliverableLang, {
        fullName: lead.fullName,
        businessName: lead.businessName,
        industry: lead.industry,
        revenueTier: lead.revenueTier,
        teamSize: lead.teamSize,
        webOrSocial: lead.webOrSocial,
        email: lead.email,
        phone: lead.phone,
        q1WhoPays: lead.q1WhoPays,
        q2WhyPickYou: lead.q2WhyPickYou,
        q3FindAndBook: lead.q3FindAndBook,
        q4Communication: lead.q4Communication,
        q5HowPaid: lead.q5HowPaid,
        q6ToolsAndWork: lead.q6ToolsAndWork,
        q7HelpAndMoney: lead.q7HelpAndMoney,
        q8Goal: lead.q8Goal,
      });
      setLeadDeliverable(res);

      const existingDeliv = findSavedDeliverable(lead.id, 'launchpad');
      if (existingDeliv) {
        try {
          await updateDoc(doc(db, 'deliverables', existingDeliv.id), {
            deliverable: res.deliverable as unknown as Record<string, unknown>,
            lang: res.lang,
            status: 'draft' as const,
            updatedAt: serverTimestamp(),
          });
        } catch (persistErr) {
          handleFirestoreError(persistErr, OperationType.UPDATE, `deliverables/${existingDeliv.id}`);
        }
      } else {
        const deliverableId = generateSafeId('deliv');
        try {
          await setDoc(doc(db, 'deliverables', deliverableId), {
            submissionId: lead.id,
            kind: 'launchpad' as const,
            lang: res.lang,
            businessName: lead.businessName.trim().slice(0, 140),
            fullName: lead.fullName.trim().slice(0, 120),
            email: lead.email.trim().slice(0, 160),
            deliverable: res.deliverable as unknown as Record<string, unknown>,
            status: 'draft' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (persistErr) {
          handleFirestoreError(persistErr, OperationType.CREATE, `deliverables/${deliverableId}`);
        }
      }
    } catch (err) {
      setLeadDeliverableError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setGeneratingLeadDeliverable(false);
    }
  };

  const handleGeneratePosDeliverable = async (intake: PositioningIntakeRecord) => {
    setGeneratingPosDeliverable(true);
    setPosDeliverableError(null);
    try {
      const res = await generateAutomatedDeliverable('positioning', deliverableLang, {
        fullName: intake.fullName,
        businessName: intake.businessName,
        email: intake.email,
        oneLineSummary: intake.oneLineSummary,
        q1CoreFocus: intake.q1CoreFocus,
        q2CommodityTrap: intake.q2CommodityTrap,
        q3BuyerProfiles: intake.q3BuyerProfiles,
        q4PainsSelected: intake.q4PainsSelected,
        q4PainsOther: intake.q4PainsOther,
        q5DreamState: intake.q5DreamState,
        q6SignatureStandard: intake.q6SignatureStandard,
        q7AntiAvatarSelected: intake.q7AntiAvatarSelected,
        q7AntiAvatarOther: intake.q7AntiAvatarOther,
      });
      setPosDeliverable(res);

      const existingDeliv = findSavedDeliverable(intake.id, 'positioning');
      if (existingDeliv) {
        try {
          await updateDoc(doc(db, 'deliverables', existingDeliv.id), {
            deliverable: res.deliverable as unknown as Record<string, unknown>,
            lang: res.lang,
            status: 'draft' as const,
            updatedAt: serverTimestamp(),
          });
        } catch (persistErr) {
          handleFirestoreError(persistErr, OperationType.UPDATE, `deliverables/${existingDeliv.id}`);
        }
      } else {
        const deliverableId = generateSafeId('deliv');
        try {
          await setDoc(doc(db, 'deliverables', deliverableId), {
            submissionId: intake.id,
            kind: 'positioning' as const,
            lang: res.lang,
            businessName: intake.businessName.trim().slice(0, 140),
            fullName: intake.fullName.trim().slice(0, 120),
            email: intake.email.trim().slice(0, 160),
            deliverable: res.deliverable as unknown as Record<string, unknown>,
            status: 'draft' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (persistErr) {
          handleFirestoreError(persistErr, OperationType.CREATE, `deliverables/${deliverableId}`);
        }
      }
    } catch (err) {
      setPosDeliverableError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setGeneratingPosDeliverable(false);
    }
  };

  const handleGenerateBrickDeliverable = async (item: SelectedOperationalBrick) => {
    setGeneratingBrickDeliverable(true);
    setBrickDeliverableError(null);
    try {
      let res: GeneratedDeliverableResult;
      if (item.kind === 'menu') {
        res = await generateAutomatedDeliverable('menu', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1KeepServices: item.record.q1KeepServices,
          q2KillList: item.record.q2KillList,
          q3TierIdeas: item.record.q3TierIdeas,
          q4ScopeCreepFences: item.record.q4ScopeCreepFences,
          q5DecoyAndRecurring: item.record.q5DecoyAndRecurring,
        });
      } else if (item.kind === 'journey') {
        res = await generateAutomatedDeliverable('journey', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1BookingToStart: item.record.q1BookingToStart,
          q2PrepConfusion: item.record.q2PrepConfusion,
          q3DeliveryTouchpoints: item.record.q3DeliveryTouchpoints,
          q4UpdateChasing: item.record.q4UpdateChasing,
          q5PostJobCloseout: item.record.q5PostJobCloseout,
        });
      } else if (item.kind === 'systems') {
        res = await generateAutomatedDeliverable('systems', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1TargetService: item.record.q1TargetService,
          q2LoadoutPrep: item.record.q2LoadoutPrep,
          q3DeliveryRhythm: item.record.q3DeliveryRhythm,
          q4FinalQaWalkaway: item.record.q4FinalQaWalkaway,
          q5DayOneHireRules: item.record.q5DayOneHireRules,
        });
      } else if (item.kind === 'pricing') {
        res = await generateAutomatedDeliverable('pricing', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1DirectCosts: item.record.q1DirectCosts,
          q2TimeAndOverhead: item.record.q2TimeAndOverhead,
          q3CurrentRatesAndFloor: item.record.q3CurrentRatesAndFloor,
          q4ComplexityTriggers: item.record.q4ComplexityTriggers,
          q5DepositAndTerms: item.record.q5DepositAndTerms,
        });
      } else if (item.kind === 'connecting') {
        res = await generateAutomatedDeliverable('connecting', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1LeadChannels: item.record.q1LeadChannels,
          q2FirstQuestions: item.record.q2FirstQuestions,
          q3TopObjections: item.record.q3TopObjections,
          q4WhereLeadsGhost: item.record.q4WhereLeadsGhost,
          q5BookingGoal: item.record.q5BookingGoal,
        });
      } else if (item.kind === 'protection') {
        res = await generateAutomatedDeliverable('protection', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1EntityStructure: item.record.q1EntityStructure,
          q2BankingSeparation: item.record.q2BankingSeparation,
          q3InsuranceCoverage: item.record.q3InsuranceCoverage,
          q4ContractsAndDeposits: item.record.q4ContractsAndDeposits,
          q5NeededAdvisors: item.record.q5NeededAdvisors,
        });
      } else if (item.kind === 'scorecard') {
        res = await generateAutomatedDeliverable('scorecard', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          operatorMode: item.record.operatorMode,
          q1CurrentTracking: item.record.q1CurrentTracking,
          q2WeeklyTargets: item.record.q2WeeklyTargets,
          q3JobMarginVisibility: item.record.q3JobMarginVisibility,
          q4FinancialBlindSpots: item.record.q4FinancialBlindSpots,
          q5CadenceAndCpa: item.record.q5CadenceAndCpa,
        });
      } else {
        res = await generateAutomatedDeliverable('horizon', deliverableLang, {
          fullName: item.record.fullName,
          businessName: item.record.businessName,
          email: item.record.email,
          q1WorkloadCeiling: item.record.q1WorkloadCeiling,
          q2TwelveMonthGoal: item.record.q2TwelveMonthGoal,
          q3NextHireRole: item.record.q3NextHireRole,
          q4DelegationBlockers: item.record.q4DelegationBlockers,
          q5PeerReferralNetwork: item.record.q5PeerReferralNetwork,
        });
      }

      setBrickDeliverable(res);

      const existingDeliv = findSavedDeliverable(item.record.id, item.kind);
      if (existingDeliv) {
        try {
          await updateDoc(doc(db, 'deliverables', existingDeliv.id), {
            deliverable: res.deliverable as unknown as Record<string, unknown>,
            lang: res.lang,
            status: 'draft' as const,
            updatedAt: serverTimestamp(),
          });
        } catch (persistErr) {
          handleFirestoreError(persistErr, OperationType.UPDATE, `deliverables/${existingDeliv.id}`);
        }
      } else {
        const deliverableId = generateSafeId('deliv');
        try {
          await setDoc(doc(db, 'deliverables', deliverableId), {
            submissionId: item.record.id,
            kind: item.kind,
            lang: res.lang,
            businessName: item.record.businessName.trim().slice(0, 140),
            fullName: item.record.fullName.trim().slice(0, 120),
            email: item.record.email.trim().slice(0, 160),
            deliverable: res.deliverable as unknown as Record<string, unknown>,
            status: 'draft' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (persistErr) {
          handleFirestoreError(persistErr, OperationType.CREATE, `deliverables/${deliverableId}`);
        }
      }
    } catch (err) {
      setBrickDeliverableError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setGeneratingBrickDeliverable(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Submitted',
      'Status',
      'Full Name',
      'Business Name',
      'Industry',
      'Revenue Tier',
      'Team Size',
      'Email',
      'Phone',
      'Prescribed Bundle',
      'Red-Zone Bricks',
      'Amount Paid',
      'Roadmap Delivered',
      '7-Day Credit Expiry',
    ];
    const rows = filteredSubmissions.map((s) => {
      const exp = computeSevenDayExpiry(s.roadmapDeliveredAt);
      return [
        formatDate(s.createdAt),
        s.status,
        s.fullName,
        s.businessName,
        s.industry,
        s.revenueTier,
        s.teamSize || '',
        s.email,
        s.phone,
        s.prescribedBundle || '',
        (s.redZoneModules || []).join(' '),
        s.amountPaid ?? '',
        s.roadmapDeliveredAt || '',
        exp ? exp.expiryLabel : '',
      ].map(csvEscape);
    });

    const csvContent = [headers.map(csvEscape).join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sorted-ventures-launchpad-${todayIsoDate()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleRedZoneBrick = (code: string) => {
    setProfileDraft((prev) => {
      const exists = prev.redZoneModules.includes(code);
      return {
        ...prev,
        redZoneModules: exists
          ? prev.redZoneModules.filter((c) => c !== code)
          : [...prev.redZoneModules, code].sort(),
      };
    });
  };

  const totalRevenueTracked = useMemo(
    () =>
      submissions.reduce((sum, s) => sum + (typeof s.amountPaid === 'number' ? s.amountPaid : 0), 0),
    [submissions]
  );

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex flex-col">
      {/* Top Admin Bar */}
      <header className="bg-[#FAF8F4] border-b border-[#2B2F36] sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <KamonMark className="w-6 h-6 text-[#2B2F36] shrink-0" />
            <span className="font-display font-bold tracking-tight text-sm sm:text-base whitespace-nowrap">
              SORTED VENTURES · Operator Console
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenTestSandbox}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C85A28] text-[#FAF8F4] text-xs font-mono hover:bg-[#AF4C1F] whitespace-nowrap"
            >
              Free Test Sandbox
            </button>
            <button
              type="button"
              onClick={onOpenPositioningPreview}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36] whitespace-nowrap"
            >
              Preview 01. Positioning
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A606B] hover:text-[#2B2F36] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Public Site
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4CFC4] text-xs font-medium text-[#2B2F36] hover:border-[#2B2F36] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 no-print">
        {!authReady ? (
          <div className="py-20 text-center font-mono text-xs text-[#5A606B]">
            Verifying operator session...
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto bg-[#FAF8F4] border border-[#2B2F36] p-8 mt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C85A28] mb-2">
              Operator Access Required
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight mb-3">
              Launchpad &amp; Positioning Console
            </h1>
            <p className="text-sm text-[#5A606B] leading-relaxed mb-6">
              Sign in with your verified Sorted Ventures Google account to manage Launchpad
              intakes, inspect 01. Positioning worksheets, copy pre-filled Positioning links, and
              export AI-ready prompt packages.
            </p>
            {authError && (
              <p className="text-xs text-[#C85A28] border border-[#C85A28] bg-[#C85A28]/10 p-3 mb-4">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-3 px-4 bg-[#2B2F36] text-[#F4F1EA] text-sm font-semibold hover:bg-[#1e2126] transition-colors"
            >
              Sign in with Google
            </button>
          </div>
        ) : permissionDenied ? (
          <div className="max-w-lg mx-auto bg-[#FAF8F4] border border-[#2B2F36] p-8 mt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C85A28] mb-2">
              Access Restricted
            </p>
            <h1 className="font-display text-xl font-bold mb-2">
              This account is not authorized to view client leads
            </h1>
            <p className="text-sm text-[#5A606B] leading-relaxed mb-6">
              Signed in as <strong className="text-[#2B2F36]">{user.email}</strong>. Authorized
              operators: {ADMIN_ALLOWLIST_EMAILS.join(', ')}.
            </p>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="px-4 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-medium hover:bg-[#1e2126]"
            >
              Switch Google Account
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A606B]">Launchpad Intakes</p>
                <p className="font-mono text-3xl font-semibold text-[#2B2F36] mt-1">
                  {submissions.length}
                </p>
              </div>
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">New / Unreviewed</p>
                <p className="font-mono text-3xl font-semibold text-[#2B2F36] mt-1">
                  {submissions.filter((s) => s.status === 'New').length}
                </p>
              </div>
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A606B]">
                  01. Positioning
                </p>
                <p className="font-mono text-3xl font-semibold text-[#2B2F36] mt-1">
                  {positioningIntakes.length}
                </p>
              </div>
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A606B]">Revenue Logged</p>
                <p className="font-mono text-3xl font-semibold text-[#2B2F36] mt-1">
                  ${totalRevenueTracked.toLocaleString()}
                </p>
              </div>
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A606B]">Partner Apps</p>
                <p className="font-mono text-3xl font-semibold text-[#2B2F36] mt-1">
                  {partners.length}
                </p>
              </div>
            </div>

            {/* Table Switcher & Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#D4CFC4] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('launchpad')}
                  className={`px-3.5 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'launchpad'
                      ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  Launchpad ({submissions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('positioning')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'positioning'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  01. Positioning ({positioningIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'menu'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  02. Menu ({menuIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('journey')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'journey'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  03. Journey ({journeyIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('systems')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'systems'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  04. Systems ({systemsIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('pricing')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'pricing'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  05. Pricing ({pricingIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('connecting')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'connecting'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  06. Connecting ({connectingIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('protection')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'protection'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  07. Protection ({protectionIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('scorecard')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'scorecard'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  08. Scorecard ({scorecardIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('horizon')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'horizon'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  Horizon ({horizonIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('partners')}
                  className={`px-3 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'partners'
                      ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  Partners ({partners.length})
                </button>
              </div>

              {activeTab === 'launchpad' && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#5A606B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filter name, business, service..."
                      className="pl-8 pr-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none w-52"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'All' | DiagnosticStatus)}
                    aria-label="Filter pipeline stage"
                    className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] font-mono text-xs text-[#2B2F36] outline-none"
                  >
                    <option value="All">All Pipeline Stages</option>
                    {DIAGNOSTIC_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const esLaunchpadUrl = `${window.location.origin}${window.location.pathname}#launchpad?lang=es`;
                      void copyWithFeedback('es_launchpad_url', esLaunchpadUrl);
                    }}
                    title="Copy direct Spanish Launchpad link (/#launchpad?lang=es)"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] font-mono text-xs text-[#2B2F36] hover:border-[#2B2F36] whitespace-nowrap"
                  >
                    {copiedId === 'es_launchpad_url' ? (
                      <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" />
                    )}
                    {copiedId === 'es_launchpad_url' ? 'ES Launchpad Copied' : 'ES Launchpad Link'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF8F4] border border-[#2B2F36] font-mono text-xs text-[#2B2F36] hover:bg-[#E8E3D8] whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              )}
            </div>

            {/* TAB 1: LAUNCHPAD INTAKES */}
            {activeTab === 'launchpad' && (
              <div className="bg-[#FAF8F4] border border-[#2B2F36] overflow-x-auto">
                {loadingData ? (
                  <div className="p-10 text-center font-mono text-xs text-[#5A606B]">
                    Loading Launchpad Intakes...
                  </div>
                ) : filteredSubmissions.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <p className="font-display text-base font-semibold text-[#2B2F36]">
                      No Launchpad submissions match this filter
                    </p>
                    <p className="text-xs text-[#5A606B]">
                      New $195 Launchpad questionnaire submissions appear here in real time.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#2B2F36] bg-[#E8E3D8]/60 font-mono text-[11px] uppercase text-[#5A606B]">
                        <th className="py-3 px-4 font-medium">Submitted</th>
                        <th className="py-3 px-4 font-medium">Client &amp; Business</th>
                        <th className="py-3 px-4 font-medium">Service / Tier</th>
                        <th className="py-3 px-4 font-medium">Pipeline Stage &amp; 7d Credit</th>
                        <th className="py-3 px-4 font-medium text-right">Workflow Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D4CFC4] text-sm">
                      {filteredSubmissions.map((lead) => {
                        const credit = computeSevenDayExpiry(lead.roadmapDeliveredAt);
                        const positioningUrl = buildPreFilledPositioningUrl(lead);
                        return (
                          <tr key={lead.id} className="hover:bg-[#F4F1EA]/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-xs text-[#5A606B] whitespace-nowrap">
                              {formatDate(lead.createdAt)}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[#2B2F36]">{lead.fullName}</p>
                              <p className="text-xs text-[#5A606B]">
                                {lead.businessName} · {lead.email}
                              </p>
                              {lead.prescribedBundle &&
                                lead.prescribedBundle !== PRESCRIBED_BUNDLE_OPTIONS[0] && (
                                  <p className="font-mono text-[11px] text-[#C85A28] mt-0.5">
                                    Prescribed: {lead.prescribedBundle}
                                  </p>
                                )}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-xs text-[#2B2F36]">{lead.industry}</p>
                              <p className="font-mono text-[11px] text-[#5A606B]">
                                {lead.revenueTier}
                                {lead.teamSize ? ` · ${lead.teamSize}` : ''}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 space-y-1">
                              <select
                                value={lead.status}
                                onChange={(e) =>
                                  void handleStatusUpdate(lead, e.target.value as DiagnosticStatus)
                                }
                                aria-label={`Update pipeline stage for ${lead.businessName}`}
                                className="px-2.5 py-1.5 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] font-mono text-xs text-[#2B2F36] outline-none"
                              >
                                {DIAGNOSTIC_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              {credit && (
                                <p
                                  className={`font-mono text-[10px] ${
                                    credit.isExpired ? 'text-[#5A606B]' : 'text-[#C85A28]'
                                  }`}
                                >
                                  {credit.isExpired
                                    ? `$195 Credit Expired (${credit.expiryLabel})`
                                    : `$195 Credit Valid Until ${credit.expiryLabel} (${credit.daysLeft}d left)`}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void copyWithFeedback(`link_${lead.id}`, positioningUrl)
                                }
                                title="Copy pre-filled English 01. Positioning link for this client"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                              >
                                {copiedId === `link_${lead.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                                ) : (
                                  <Link2 className="w-3.5 h-3.5" />
                                )}
                                {copiedId === `link_${lead.id}`
                                  ? 'Link Copied'
                                  : 'Copy Positioning Link'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void copyWithFeedback(
                                    `link_es_${lead.id}`,
                                    buildPreFilledPositioningUrl(lead, 'es')
                                  )
                                }
                                title="Copy pre-filled Spanish 01. Positioning link (/#positioning?...&lang=es)"
                                className="inline-flex items-center gap-1 px-2 py-1.5 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                              >
                                {copiedId === `link_es_${lead.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                                ) : (
                                  <Link2 className="w-3.5 h-3.5" />
                                )}
                                {copiedId === `link_es_${lead.id}` ? 'ES Copied' : 'ES Link'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void copyWithFeedback(
                                    `ai0_${lead.id}`,
                                    formatLaunchpadForAI(lead)
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                              >
                                {copiedId === `ai0_${lead.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                {copiedId === `ai0_${lead.id}` ? 'Copied AI' : 'Copy for AI'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedLead(lead)}
                                className="px-3 py-1.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-medium hover:bg-[#1e2126]"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TAB 2: 01. POSITIONING INTAKES */}
            {activeTab === 'positioning' && (
              <div className="bg-[#FAF8F4] border border-[#2B2F36] overflow-x-auto">
                {positioningIntakes.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <p className="font-display text-base font-semibold text-[#2B2F36]">
                      No 01. Positioning intakes submitted yet
                    </p>
                    <p className="text-xs text-[#5A606B] max-w-md mx-auto">
                      Click <strong>Copy Positioning Link</strong> on any Launchpad client row to
                      copy a pre-filled private link (<code>/#positioning?name=...</code>) and text
                      or email it to paying clients.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#2B2F36] bg-[#E8E3D8]/60 font-mono text-[11px] uppercase text-[#5A606B]">
                        <th className="py-3 px-4 font-medium">Submitted</th>
                        <th className="py-3 px-4 font-medium">Client &amp; Business</th>
                        <th className="py-3 px-4 font-medium">Launchpad Link</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Workflow Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D4CFC4] text-sm">
                      {positioningIntakes.map((intake) => {
                        const linked = findLinkedLaunchpad(intake);
                        return (
                          <tr key={intake.id} className="hover:bg-[#F4F1EA]/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-xs text-[#5A606B] whitespace-nowrap">
                              {formatDate(intake.createdAt)}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[#2B2F36]">{intake.fullName}</p>
                              <p className="text-xs text-[#5A606B]">
                                {intake.businessName} · {intake.email}
                              </p>
                              <p className="text-xs text-[#5A606B] truncate max-w-xs mt-0.5">
                                {intake.oneLineSummary}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              {linked ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedLead(linked)}
                                  className="font-mono text-xs text-[#C85A28] underline underline-offset-4 hover:text-[#2B2F36]"
                                >
                                  Linked · View Launchpad
                                </button>
                              ) : (
                                <span className="font-mono text-xs text-[#5A606B]">
                                  No Launchpad Match
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={intake.status}
                                onChange={(e) =>
                                  void handlePositioningStatusUpdate(
                                    intake.id,
                                    e.target.value as PositioningStatus
                                  )
                                }
                                className="px-2.5 py-1.5 bg-[#F4F1EA] border border-[#D4CFC4] font-mono text-xs text-[#2B2F36]"
                              >
                                {POSITIONING_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void copyWithFeedback(
                                    `ai1_${intake.id}`,
                                    formatPositioningForAI(intake)
                                  )
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#C85A28] text-[#FAF8F4] text-xs font-mono hover:bg-[#AF4C1F]"
                              >
                                {copiedId === `ai1_${intake.id}` ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                {copiedId === `ai1_${intake.id}` ? 'Prompt Copied' : 'Copy for AI'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedPositioning(intake)}
                                className="px-3 py-1.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-medium hover:bg-[#1e2126]"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TABS 3–10: OPERATIONAL BRICKS (02. MENU THROUGH HORIZON) */}
            {(activeTab === 'menu' ||
              activeTab === 'journey' ||
              activeTab === 'systems' ||
              activeTab === 'pricing' ||
              activeTab === 'connecting' ||
              activeTab === 'protection' ||
              activeTab === 'scorecard' ||
              activeTab === 'horizon') &&
              (() => {
                const kind: OperationalBrickKind = activeTab;
                const rows =
                  kind === 'menu'
                    ? menuIntakes
                    : kind === 'journey'
                    ? journeyIntakes
                    : kind === 'systems'
                    ? systemsIntakes
                    : kind === 'pricing'
                    ? pricingIntakes
                    : kind === 'connecting'
                    ? connectingIntakes
                    : kind === 'protection'
                    ? protectionIntakes
                    : kind === 'scorecard'
                    ? scorecardIntakes
                    : horizonIntakes;

                const brickMeta: Record<
                  OperationalBrickKind,
                  { title: string; emptyHint: string; nextLabel?: string }
                > = {
                  menu: {
                    title: '02. Menu',
                    emptyHint: '/#menu?name=...',
                    nextLabel: '03. Journey Link',
                  },
                  journey: {
                    title: '03. Journey',
                    emptyHint: '/#journey?name=...',
                    nextLabel: '04. Systems Link',
                  },
                  systems: {
                    title: '04. Systems',
                    emptyHint: '/#systems?name=...',
                    nextLabel: '05. Pricing Link',
                  },
                  pricing: {
                    title: '05. Pricing',
                    emptyHint: '/#pricing-engine?name=...',
                    nextLabel: '06. Connecting Link',
                  },
                  connecting: {
                    title: '06. Connecting',
                    emptyHint: '/#connecting?name=...',
                    nextLabel: '07. Protection Link',
                  },
                  protection: {
                    title: '07. Protection',
                    emptyHint: '/#protection?name=...',
                    nextLabel: '08. Scorecard Link',
                  },
                  scorecard: {
                    title: '08. Scorecard',
                    emptyHint: '/#scorecard?name=...',
                    nextLabel: 'Horizon Link',
                  },
                  horizon: {
                    title: 'Horizon',
                    emptyHint: '/#horizon?name=...',
                  },
                };

                const { title: brickTitle, emptyHint, nextLabel: nextLinkLabel } = brickMeta[kind];

                return (
                  <div className="bg-[#FAF8F4] border border-[#2B2F36] overflow-x-auto">
                    {rows.length === 0 ? (
                      <div className="p-12 text-center space-y-3">
                        <p className="font-display text-base font-semibold text-[#2B2F36]">
                          No {brickTitle} intakes submitted yet
                        </p>
                        <p className="text-xs text-[#5A606B] max-w-md mx-auto">
                          Open any Launchpad lead inspector to copy a pre-filled private link (
                          <code>{emptyHint}</code>) and send it directly to the client.
                        </p>
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#2B2F36] bg-[#E8E3D8]/60 font-mono text-[11px] uppercase text-[#5A606B]">
                            <th className="py-3 px-4 font-medium">Submitted</th>
                            <th className="py-3 px-4 font-medium">Client &amp; Business</th>
                            <th className="py-3 px-4 font-medium">Deliverable</th>
                            <th className="py-3 px-4 font-medium">Status</th>
                            <th className="py-3 px-4 font-medium text-right">Workflow Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D4CFC4] text-sm">
                          {rows.map((intake) => {
                            const linked = findLinkedLaunchpad(intake);
                            const savedDeliv = findSavedDeliverable(intake.id, kind);
                            const nextLink =
                              kind === 'menu'
                                ? buildPreFilledJourneyUrl(intake)
                                : kind === 'journey'
                                ? buildPreFilledSystemsUrl(intake)
                                : kind === 'systems'
                                ? buildPreFilledPricingUrl(intake)
                                : kind === 'pricing'
                                ? buildPreFilledConnectingUrl(intake)
                                : kind === 'connecting'
                                ? buildPreFilledProtectionUrl(intake)
                                : kind === 'protection'
                                ? buildPreFilledScorecardUrl(intake)
                                : kind === 'scorecard'
                                ? buildPreFilledHorizonUrl(intake)
                                : null;

                            const promptText =
                              kind === 'menu'
                                ? formatMenuForAI(intake as MenuIntakeRecord)
                                : kind === 'journey'
                                ? formatJourneyForAI(intake as JourneyIntakeRecord)
                                : kind === 'systems'
                                ? formatSystemsForAI(intake as SystemsIntakeRecord)
                                : kind === 'pricing'
                                ? formatPricingForAI(intake as PricingIntakeRecord)
                                : kind === 'connecting'
                                ? formatConnectingForAI(intake as ConnectingIntakeRecord)
                                : kind === 'protection'
                                ? formatProtectionForAI(intake as ProtectionIntakeRecord)
                                : kind === 'scorecard'
                                ? formatScorecardForAI(intake as ScorecardIntakeRecord)
                                : formatHorizonForAI(intake as HorizonIntakeRecord);

                            return (
                              <tr key={intake.id} className="hover:bg-[#F4F1EA]/70 transition-colors">
                                <td className="py-3.5 px-4 font-mono text-xs text-[#5A606B] whitespace-nowrap">
                                  {formatDate(intake.createdAt)}
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-semibold text-[#2B2F36]">
                                      {intake.fullName}
                                    </p>
                                    {kind === 'scorecard' && (
                                      <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 border border-[#2B2F36] bg-[#E8E3D8] text-[#2B2F36]">
                                        {(intake as ScorecardIntakeRecord).operatorMode}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#5A606B]">
                                    {intake.businessName} · {intake.email}
                                  </p>
                                  {linked && (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedLead(linked)}
                                      className="font-mono text-[11px] text-[#C85A28] underline underline-offset-4 hover:text-[#2B2F36] mt-0.5"
                                    >
                                      Linked · View Launchpad
                                    </button>
                                  )}
                                </td>
                                <td className="py-3.5 px-4">
                                  {savedDeliv ? (
                                    <span
                                      className={`font-mono text-[10px] uppercase px-2 py-1 border ${
                                        savedDeliv.status === 'released'
                                          ? 'border-[#2B2F36] bg-[#2B2F36] text-[#F4F1EA]'
                                          : 'border-[#C85A28] bg-[#C85A28]/10 text-[#C85A28]'
                                      }`}
                                    >
                                      {savedDeliv.status === 'released'
                                        ? 'Released'
                                        : 'Saved Draft'}
                                    </span>
                                  ) : (
                                    <span className="font-mono text-xs text-[#5A606B]">
                                      Not Generated
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4">
                                  <select
                                    value={intake.status}
                                    onChange={(e) =>
                                      void handleBrickStatusUpdate(
                                        kind,
                                        intake.id,
                                        e.target.value as BrickIntakeStatus
                                      )
                                    }
                                    className="px-2.5 py-1.5 bg-[#F4F1EA] border border-[#D4CFC4] font-mono text-xs text-[#2B2F36]"
                                  >
                                    {BRICK_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                                  {nextLink && nextLinkLabel && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void copyWithFeedback(`next_${kind}_${intake.id}`, nextLink)
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                                    >
                                      {copiedId === `next_${kind}_${intake.id}` ? (
                                        <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                                      ) : (
                                        <Link2 className="w-3.5 h-3.5" />
                                      )}
                                      {copiedId === `next_${kind}_${intake.id}`
                                        ? 'Copied'
                                        : nextLinkLabel}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void copyWithFeedback(`ai_${kind}_${intake.id}`, promptText)
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                                  >
                                    {copiedId === `ai_${kind}_${intake.id}` ? (
                                      <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                    {copiedId === `ai_${kind}_${intake.id}`
                                      ? 'Copied AI'
                                      : 'Copy for AI'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedBrick({
                                        kind,
                                        record: intake,
                                      } as SelectedOperationalBrick)
                                    }
                                    className="px-3 py-1.5 bg-[#2B2F36] text-[#F4F1EA] text-xs font-medium hover:bg-[#1e2126]"
                                  >
                                    Inspect
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                );
              })()}

            {/* TAB 6: PARTNER APPLICATIONS */}
            {activeTab === 'partners' && (
              <div className="bg-[#FAF8F4] border border-[#2B2F36] overflow-x-auto">
                {partners.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <p className="font-display text-base font-semibold text-[#2B2F36]">
                      No local partner applications yet
                    </p>
                    <p className="text-xs text-[#5A606B]">
                      Applications from attorneys, insurance brokers, CPAs, web partners, and
                      commercial printers appear here.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#2B2F36] bg-[#E8E3D8]/60 font-mono text-[11px] uppercase text-[#5A606B]">
                        <th className="py-3 px-4 font-medium">Submitted</th>
                        <th className="py-3 px-4 font-medium">Partner &amp; Firm</th>
                        <th className="py-3 px-4 font-medium">Node / Area</th>
                        <th className="py-3 px-4 font-medium">Notes</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D4CFC4] text-sm">
                      {partners.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#5A606B] whitespace-nowrap">
                            {formatDate(p.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#2B2F36]">{p.fullName}</p>
                            <p className="text-xs text-[#5A606B]">
                              {p.firmName} · {p.email} · {p.phone}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-xs text-[#2B2F36]">{p.specialty}</p>
                            <p className="font-mono text-[11px] text-[#5A606B]">{p.serviceArea}</p>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs text-xs text-[#5A606B]">{p.notes}</td>
                          <td className="py-3.5 px-4">
                            <select
                              value={p.status}
                              onChange={(e) =>
                                void handlePartnerStatusUpdate(
                                  p.id,
                                  e.target.value as PartnerStatus
                                )
                              }
                              className="px-2.5 py-1.5 bg-[#F4F1EA] border border-[#D4CFC4] font-mono text-xs text-[#2B2F36]"
                            >
                              {PARTNER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* LAUNCHPAD LEAD INSPECTOR DRAWER */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 bg-[#2B2F36]/70 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Launchpad intake inspector"
        >
          <div className="print-brief-surface bg-[#F4F1EA] border-l border-[#2B2F36] w-full max-w-3xl h-full flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#D4CFC4] flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Launchpad Brief · {selectedLead.revenueTier}
                  {selectedLead.teamSize ? ` · ${selectedLead.teamSize}` : ''}
                </p>
                <h2 className="font-display text-lg font-bold text-[#2B2F36]">
                  {selectedLead.businessName} ({selectedLead.fullName})
                </h2>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Brief
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  className="w-9 h-9 flex items-center justify-center border border-[#D4CFC4] hover:border-[#2B2F36]"
                  aria-label="Close inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Quick Actions Bar */}
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <p className="font-mono text-[#2B2F36]">
                    {selectedLead.industry} · {selectedLead.email} · {selectedLead.phone}
                  </p>
                  <p className="text-[#5A606B]">
                    {selectedLead.webOrSocial ? `Web/Social: ${selectedLead.webOrSocial} · ` : ''}
                    {selectedLead.referralSource ? `Source: ${selectedLead.referralSource} · ` : ''}
                    {selectedLead.preferredCallWindow
                      ? `Window: ${selectedLead.preferredCallWindow}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() =>
                      void copyWithFeedback(
                        `drawer_link_${selectedLead.id}`,
                        buildPreFilledPositioningUrl(selectedLead)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#2B2F36] text-xs font-mono text-[#2B2F36] hover:bg-[#E8E3D8]"
                  >
                    {copiedId === `drawer_link_${selectedLead.id}` ? (
                      <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" />
                    )}
                    {copiedId === `drawer_link_${selectedLead.id}`
                      ? 'Positioning Link Copied'
                      : 'Copy Positioning Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void copyWithFeedback(
                        `drawer_link_es_${selectedLead.id}`,
                        buildPreFilledPositioningUrl(selectedLead, 'es')
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                  >
                    {copiedId === `drawer_link_es_${selectedLead.id}` ? (
                      <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" />
                    )}
                    {copiedId === `drawer_link_es_${selectedLead.id}`
                      ? 'ES Link Copied'
                      : 'Copy Positioning Link (ES)'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void copyWithFeedback(
                        `drawer_ai0_${selectedLead.id}`,
                        formatLaunchpadForAI(selectedLead)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                  >
                    {copiedId === `drawer_ai0_${selectedLead.id}` ? (
                      <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === `drawer_ai0_${selectedLead.id}` ? 'Prompt Copied' : 'Copy Prompt'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteRecord('diagnosticSubmissions', selectedLead.id)}
                    title="Delete this Launchpad record"
                    className="inline-flex items-center gap-1 px-2.5 py-2 border border-[#D4CFC4] text-xs font-mono text-[#5A606B] hover:border-[#C85A28] hover:text-[#C85A28]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Pre-Filled Client Brick Links (Full Inside-Out Spiral) */}
                <div className="w-full pt-3 border-t border-[#D4CFC4] flex flex-wrap items-center gap-1.5 no-print">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#5A606B] mr-1">
                    Send Brick Links:
                  </span>
                  {(
                    [
                      {
                        key: 'menu',
                        label: '02. Menu',
                        en: buildPreFilledMenuUrl(selectedLead, 'en'),
                        es: buildPreFilledMenuUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'journey',
                        label: '03. Journey',
                        en: buildPreFilledJourneyUrl(selectedLead, 'en'),
                        es: buildPreFilledJourneyUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'systems',
                        label: '04. Systems',
                        en: buildPreFilledSystemsUrl(selectedLead, 'en'),
                        es: buildPreFilledSystemsUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'pricing',
                        label: '05. Pricing',
                        en: buildPreFilledPricingUrl(selectedLead, 'en'),
                        es: buildPreFilledPricingUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'connecting',
                        label: '06. Connecting',
                        en: buildPreFilledConnectingUrl(selectedLead, 'en'),
                        es: buildPreFilledConnectingUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'protection',
                        label: '07. Protection',
                        en: buildPreFilledProtectionUrl(selectedLead, 'en'),
                        es: buildPreFilledProtectionUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'scorecard',
                        label: '08. Scorecard',
                        en: buildPreFilledScorecardUrl(selectedLead, 'en'),
                        es: buildPreFilledScorecardUrl(selectedLead, 'es'),
                      },
                      {
                        key: 'horizon',
                        label: 'Horizon',
                        en: buildPreFilledHorizonUrl(selectedLead, 'en'),
                        es: buildPreFilledHorizonUrl(selectedLead, 'es'),
                      },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="inline-flex border border-[#D4CFC4] bg-[#F4F1EA]">
                      <button
                        type="button"
                        onClick={() =>
                          void copyWithFeedback(`lead_${item.key}_en_${selectedLead.id}`, item.en)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[11px] text-[#2B2F36] hover:bg-[#E8E3D8]"
                      >
                        {copiedId === `lead_${item.key}_en_${selectedLead.id}` ? (
                          <Check className="w-3 h-3 text-[#C85A28]" />
                        ) : (
                          <Link2 className="w-3 h-3" />
                        )}
                        {item.label}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void copyWithFeedback(`lead_${item.key}_es_${selectedLead.id}`, item.es)
                        }
                        title={`Copy Spanish ${item.label} link`}
                        className="px-2 py-1 border-l border-[#D4CFC4] font-mono text-[11px] text-[#5A606B] hover:bg-[#E8E3D8] hover:text-[#2B2F36]"
                      >
                        {copiedId === `lead_${item.key}_es_${selectedLead.id}` ? '✓' : 'ES'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Automated Deliverable Builder & Persisted Deliverable Viewer */}
              {(() => {
                const savedRecord = findSavedDeliverable(selectedLead.id, 'launchpad');
                const displayedResult =
                  leadDeliverable || (savedRecord ? deliverableRecordToResult(savedRecord) : null);

                return (
                  <div className="bg-[#FAF8F4] border border-[#C85A28] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                            Automated Customer Deliverable
                          </p>
                          {savedRecord && (
                            <span
                              className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                                savedRecord.status === 'released'
                                  ? 'border-[#2B2F36] bg-[#2B2F36] text-[#F4F1EA]'
                                  : 'border-[#C85A28] bg-[#C85A28]/10 text-[#C85A28]'
                              }`}
                            >
                              {savedRecord.status === 'released' ? 'Released' : 'Saved Draft'}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#2B2F36]">
                          1-Page Launchpad Roadmap
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {savedRecord && savedRecord.status !== 'released' && (
                          <button
                            type="button"
                            disabled={updatingDeliverableId === savedRecord.id}
                            onClick={() =>
                              void handleDeliverableStatusUpdate(savedRecord, 'released')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-mono hover:bg-[#1e2126] disabled:opacity-60"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {updatingDeliverableId === savedRecord.id
                              ? 'Releasing...'
                              : 'Mark Released'}
                          </button>
                        )}
                        {savedRecord && savedRecord.status === 'released' && (
                          <button
                            type="button"
                            disabled={updatingDeliverableId === savedRecord.id}
                            onClick={() =>
                              void handleDeliverableStatusUpdate(savedRecord, 'draft')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-[#5A606B] text-xs font-mono hover:border-[#2B2F36] hover:text-[#2B2F36] disabled:opacity-60"
                          >
                            Revert to Draft
                          </button>
                        )}
                        <div className="inline-flex border border-[#D4CFC4] bg-[#F4F1EA] font-mono text-xs">
                          <button
                            type="button"
                            onClick={() => setDeliverableLang('en')}
                            className={`px-2.5 py-1.5 ${
                              deliverableLang === 'en'
                                ? 'bg-[#2B2F36] text-[#F4F1EA]'
                                : 'text-[#2B2F36]'
                            }`}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeliverableLang('es')}
                            className={`px-2.5 py-1.5 ${
                              deliverableLang === 'es'
                                ? 'bg-[#2B2F36] text-[#F4F1EA]'
                                : 'text-[#2B2F36]'
                            }`}
                          >
                            ES
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={generatingLeadDeliverable}
                          onClick={() => void handleGenerateLeadDeliverable(selectedLead)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C85A28] text-[#FAF8F4] text-xs font-mono hover:bg-[#AF4C1F] disabled:opacity-60"
                        >
                          {generatingLeadDeliverable ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          {generatingLeadDeliverable
                            ? 'Generating...'
                            : displayedResult
                            ? 'Regenerate Roadmap'
                            : 'Generate Roadmap Now'}
                        </button>
                      </div>
                    </div>

                    {leadDeliverableError && (
                      <p className="text-xs text-[#C85A28]">{leadDeliverableError}</p>
                    )}

                    {displayedResult && (
                      <DeliverableViewer
                        result={displayedResult}
                        meta={{
                          fullName: selectedLead.fullName,
                          businessName: selectedLead.businessName,
                          email: selectedLead.email,
                        }}
                        defaultShowQa={true}
                      />
                    )}
                  </div>
                );
              })()}

              {/* Editable Operator Profile & 7-Day Credit Controls */}
              <div className="bg-[#FAF8F4] border border-[#2B2F36] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#2B2F36]">
                    Operator Triage Profile &amp; 7-Day Credit Tracker
                  </h3>
                  {savedProfileBadge && (
                    <span className="font-mono text-[11px] text-[#C85A28]">Profile Saved</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] text-[#5A606B] mb-1">
                      Prescribed Bundle
                    </label>
                    <select
                      value={profileDraft.prescribedBundle}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, prescribedBundle: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] text-xs outline-none"
                    >
                      {PRESCRIBED_BUNDLE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] text-[#5A606B] mb-1">
                      Amount Paid ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      value={profileDraft.amountPaid}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, amountPaid: e.target.value }))
                      }
                      placeholder="195"
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] font-mono text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] text-[#5A606B] mb-1">
                      Roadmap Delivered Date
                    </label>
                    <input
                      type="date"
                      value={profileDraft.roadmapDeliveredAt}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, roadmapDeliveredAt: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] font-mono text-xs outline-none"
                    />
                    {computeSevenDayExpiry(profileDraft.roadmapDeliveredAt) && (
                      <p className="font-mono text-[10px] text-[#C85A28] mt-1">
                        7-Day Credit Expiry:{' '}
                        {computeSevenDayExpiry(profileDraft.roadmapDeliveredAt)?.expiryLabel}
                      </p>
                    )}
                  </div>
                </div>

                {/* Red-Zone Bricks Multi-Select (01-08) */}
                <div>
                  <span className="block font-mono text-[11px] text-[#5A606B] mb-1.5">
                    Red-Zone Bricks (01–08)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SPIRAL_BRICKS.map((brick) => {
                      const active = profileDraft.redZoneModules.includes(brick.number);
                      return (
                        <button
                          key={brick.number}
                          type="button"
                          onClick={() => toggleRedZoneBrick(brick.number)}
                          className={`px-2.5 py-1.5 font-mono text-xs border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                              : 'bg-[#F4F1EA] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                          }`}
                        >
                          {brick.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#5A606B] mb-1">
                    Internal Consultant Notes
                  </label>
                  <textarea
                    rows={3}
                    value={profileDraft.adminNotes}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, adminNotes: e.target.value }))}
                    maxLength={2000}
                    placeholder="Capture Red-Zone synthesis notes, parallel 07. Protection intros needed, and call takeaways..."
                    className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                  />
                </div>

                <button
                  type="button"
                  disabled={savingProfile}
                  onClick={() => void handleSaveClientProfile()}
                  className="px-4 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126] disabled:opacity-60 no-print"
                >
                  {savingProfile ? 'Saving Profile...' : 'Save Client Profile'}
                </button>
              </div>

              {/* All 8 Plain-English Launchpad Answers */}
              <div className="space-y-3">
                {LAUNCHPAD_QUESTIONS.map((q) => (
                  <div key={q.key} className="bg-[#FAF8F4] border border-[#D4CFC4] p-4">
                    <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                      {q.number} · {q.title}
                    </p>
                    <p className="text-sm text-[#2B2F36] mt-1.5 whitespace-pre-wrap leading-relaxed">
                      {selectedLead[q.key]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 01. POSITIONING INTAKE INSPECTOR DRAWER */}
      {selectedPositioning && (
        <div
          className="fixed inset-0 z-50 bg-[#2B2F36]/70 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="01. Positioning intake inspector"
        >
          <div className="print-brief-surface bg-[#F4F1EA] border-l border-[#2B2F36] w-full max-w-3xl h-full flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#D4CFC4] flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Block 1: Identity · 01. Positioning Intake
                </p>
                <h2 className="font-display text-lg font-bold text-[#2B2F36]">
                  {selectedPositioning.businessName} ({selectedPositioning.fullName})
                </h2>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Brief
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPositioning(null)}
                  className="w-9 h-9 flex items-center justify-center border border-[#D4CFC4] hover:border-[#2B2F36]"
                  aria-label="Close 01. Positioning inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <p className="font-mono text-[#2B2F36]">{selectedPositioning.email}</p>
                  <p className="text-[#5A606B]">{selectedPositioning.oneLineSummary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() =>
                      void copyWithFeedback(
                        `drawer_ai1_${selectedPositioning.id}`,
                        formatPositioningForAI(selectedPositioning)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                  >
                    {copiedId === `drawer_ai1_${selectedPositioning.id}` ? (
                      <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === `drawer_ai1_${selectedPositioning.id}`
                      ? 'Prompt Copied'
                      : 'Copy Prompt'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleDeleteRecord('step1Intakes', selectedPositioning.id)
                    }
                    title="Delete this 01. Positioning record"
                    className="inline-flex items-center gap-1 px-2.5 py-2 border border-[#D4CFC4] text-xs font-mono text-[#5A606B] hover:border-[#C85A28] hover:text-[#C85A28]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Direct Automated Positioning Charter Generator & Persisted Deliverable Viewer */}
              {(() => {
                const savedRecord = findSavedDeliverable(selectedPositioning.id, 'positioning');
                const displayedResult =
                  posDeliverable || (savedRecord ? deliverableRecordToResult(savedRecord) : null);

                return (
                  <div className="bg-[#FAF8F4] border border-[#C85A28] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                            Automated Customer Deliverable
                          </p>
                          {savedRecord && (
                            <span
                              className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                                savedRecord.status === 'released'
                                  ? 'border-[#2B2F36] bg-[#2B2F36] text-[#F4F1EA]'
                                  : 'border-[#C85A28] bg-[#C85A28]/10 text-[#C85A28]'
                              }`}
                            >
                              {savedRecord.status === 'released' ? 'Released' : 'Saved Draft'}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#2B2F36]">
                          1-Page 01. Positioning Charter
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {savedRecord && savedRecord.status !== 'released' && (
                          <button
                            type="button"
                            disabled={updatingDeliverableId === savedRecord.id}
                            onClick={() =>
                              void handleDeliverableStatusUpdate(savedRecord, 'released')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-mono hover:bg-[#1e2126] disabled:opacity-60"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {updatingDeliverableId === savedRecord.id
                              ? 'Releasing...'
                              : 'Mark Released'}
                          </button>
                        )}
                        {savedRecord && savedRecord.status === 'released' && (
                          <button
                            type="button"
                            disabled={updatingDeliverableId === savedRecord.id}
                            onClick={() =>
                              void handleDeliverableStatusUpdate(savedRecord, 'draft')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-[#5A606B] text-xs font-mono hover:border-[#2B2F36] hover:text-[#2B2F36] disabled:opacity-60"
                          >
                            Revert to Draft
                          </button>
                        )}
                        <div className="inline-flex border border-[#D4CFC4] bg-[#F4F1EA] font-mono text-xs">
                          <button
                            type="button"
                            onClick={() => setDeliverableLang('en')}
                            className={`px-2.5 py-1.5 ${
                              deliverableLang === 'en'
                                ? 'bg-[#2B2F36] text-[#F4F1EA]'
                                : 'text-[#2B2F36]'
                            }`}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeliverableLang('es')}
                            className={`px-2.5 py-1.5 ${
                              deliverableLang === 'es'
                                ? 'bg-[#2B2F36] text-[#F4F1EA]'
                                : 'text-[#2B2F36]'
                            }`}
                          >
                            ES
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={generatingPosDeliverable}
                          onClick={() => void handleGeneratePosDeliverable(selectedPositioning)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C85A28] text-[#FAF8F4] text-xs font-mono hover:bg-[#AF4C1F] disabled:opacity-60"
                        >
                          {generatingPosDeliverable ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          {generatingPosDeliverable
                            ? 'Generating...'
                            : displayedResult
                            ? 'Regenerate Charter'
                            : 'Generate Charter Now'}
                        </button>
                      </div>
                    </div>

                    {posDeliverableError && (
                      <p className="text-xs text-[#C85A28]">{posDeliverableError}</p>
                    )}

                    {displayedResult && (
                      <DeliverableViewer
                        result={displayedResult}
                        meta={{
                          fullName: selectedPositioning.fullName,
                          businessName: selectedPositioning.businessName,
                          email: selectedPositioning.email,
                        }}
                        defaultShowQa={true}
                      />
                    )}
                  </div>
                );
              })()}

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q1 · Core Focus (Highest Profit, Lowest Headache)
                </p>
                <p className="text-sm text-[#2B2F36] mt-1.5 whitespace-pre-wrap">
                  {selectedPositioning.q1CoreFocus}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q2 · Commodity Trap
                </p>
                <p className="text-sm text-[#2B2F36] mt-1.5 whitespace-pre-wrap">
                  {selectedPositioning.q2CommodityTrap}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4 space-y-3">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q3 · Ideal Buyer Profile(s)
                </p>
                {selectedPositioning.q3BuyerProfiles.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[#F4F1EA] border border-[#D4CFC4] text-xs space-y-1"
                  >
                    <p className="font-mono font-semibold text-[#2B2F36]">Buyer Type 0{idx + 1}</p>
                    <p>
                      <strong>Writes Check:</strong> {b.whoWritesCheck}
                    </p>
                    <p>
                      <strong>Trigger:</strong> {b.trigger}
                    </p>
                    <p>
                      <strong>Why High-Profit / Low-Stress:</strong> {b.whyHighProfit}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4 space-y-1.5">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q4 · Customer Pains &amp; Fears
                </p>
                <p className="text-sm text-[#2B2F36]">
                  {selectedPositioning.q4PainsSelected.join(' · ') || 'None selected'}
                </p>
                {selectedPositioning.q4PainsOther && (
                  <p className="text-xs text-[#5A606B] pt-1">
                    Other: {selectedPositioning.q4PainsOther}
                  </p>
                )}
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q5 · 10/10 Dream State
                </p>
                <p className="text-sm text-[#2B2F36] mt-1.5 whitespace-pre-wrap">
                  {selectedPositioning.q5DreamState}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q6 · Non-Negotiable Signature Standard
                </p>
                <p className="text-sm text-[#2B2F36] mt-1.5 whitespace-pre-wrap">
                  {selectedPositioning.q6SignatureStandard}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#C85A28] p-4 space-y-1.5">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  Q7 · Anti-Avatar Red Flags
                </p>
                <p className="text-sm text-[#2B2F36]">
                  {selectedPositioning.q7AntiAvatarSelected.join(' · ') || 'None selected'}
                </p>
                {selectedPositioning.q7AntiAvatarOther && (
                  <p className="text-xs text-[#5A606B] pt-1">
                    Other: {selectedPositioning.q7AntiAvatarOther}
                  </p>
                )}
              </div>

              <div className="bg-[#FAF8F4] border border-[#2B2F36] p-4 space-y-3 no-print">
                <label className="block font-display text-sm font-bold text-[#2B2F36]">
                  Consultant QA Notes (01. Positioning)
                </label>
                <textarea
                  rows={3}
                  value={positioningNotesDraft}
                  onChange={(e) => setPositioningNotesDraft(e.target.value)}
                  maxLength={2000}
                  placeholder="Flag positioning gaps or assumptions to verify on the charter review call..."
                  className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] text-xs outline-none"
                />
                <button
                  type="button"
                  disabled={savingPositioningNotes}
                  onClick={() => void handleSavePositioningNotes()}
                  className="px-4 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126]"
                >
                  {savingPositioningNotes ? 'Saving...' : 'Save QA Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OPERATIONAL BRICKS INSPECTOR DRAWER (02. MENU THROUGH HORIZON) */}
      {selectedBrick &&
        (() => {
          const { kind, record } = selectedBrick;
          const headerKicker =
            kind === 'menu'
              ? 'Block 1: Identity · 02. Menu Intake'
              : kind === 'journey'
              ? 'Block 2: Curate · 03. Journey Intake'
              : kind === 'systems'
              ? 'Block 2: Curate · 04. Systems Intake'
              : kind === 'pricing'
              ? 'Block 3: Cashflow · 05. Pricing Intake'
              : kind === 'connecting'
              ? 'Block 3: Cashflow · 06. Connecting Intake'
              : kind === 'protection'
              ? 'Block 4: Ownership · 07. Protection Intake'
              : kind === 'scorecard'
              ? 'Block 4: Ownership · 08. Scorecard Intake'
              : 'Outer Ring · Horizon Graduation Intake';

          const deliverableTitle =
            kind === 'menu'
              ? '1-Page 02. Menu Tiered Service Sheet'
              : kind === 'journey'
              ? '1-Page 03. Journey Blueprint & Client Map'
              : kind === 'systems'
              ? '1-Page 04. Systems Operating Checklist'
              : kind === 'pricing'
              ? '1-Page 05. Pricing Quoting Engine'
              : kind === 'connecting'
              ? '1-Page 06. Connecting Sales Playbook & Objection Cards'
              : kind === 'protection'
              ? '1-Page 07. Protection Risk Audit & Partner Handoff Plan'
              : kind === 'scorecard'
              ? `1-Page 08. Scorecard (${selectedBrick.record.operatorMode})`
              : '1-Page Horizon 12-Month Capacity Roadmap & Alumni Close';

          const copyPromptText =
            kind === 'menu'
              ? formatMenuForAI(selectedBrick.record)
              : kind === 'journey'
              ? formatJourneyForAI(selectedBrick.record)
              : kind === 'systems'
              ? formatSystemsForAI(selectedBrick.record)
              : kind === 'pricing'
              ? formatPricingForAI(selectedBrick.record)
              : kind === 'connecting'
              ? formatConnectingForAI(selectedBrick.record)
              : kind === 'protection'
              ? formatProtectionForAI(selectedBrick.record)
              : kind === 'scorecard'
              ? formatScorecardForAI(selectedBrick.record)
              : formatHorizonForAI(selectedBrick.record);

          const selfUrlEn =
            kind === 'menu'
              ? buildPreFilledMenuUrl(record, 'en')
              : kind === 'journey'
              ? buildPreFilledJourneyUrl(record, 'en')
              : kind === 'systems'
              ? buildPreFilledSystemsUrl(record, 'en')
              : kind === 'pricing'
              ? buildPreFilledPricingUrl(record, 'en')
              : kind === 'connecting'
              ? buildPreFilledConnectingUrl(record, 'en')
              : kind === 'protection'
              ? buildPreFilledProtectionUrl(record, 'en')
              : kind === 'scorecard'
              ? buildPreFilledScorecardUrl(record, 'en')
              : buildPreFilledHorizonUrl(record, 'en');

          const selfUrlEs =
            kind === 'menu'
              ? buildPreFilledMenuUrl(record, 'es')
              : kind === 'journey'
              ? buildPreFilledJourneyUrl(record, 'es')
              : kind === 'systems'
              ? buildPreFilledSystemsUrl(record, 'es')
              : kind === 'pricing'
              ? buildPreFilledPricingUrl(record, 'es')
              : kind === 'connecting'
              ? buildPreFilledConnectingUrl(record, 'es')
              : kind === 'protection'
              ? buildPreFilledProtectionUrl(record, 'es')
              : kind === 'scorecard'
              ? buildPreFilledScorecardUrl(record, 'es')
              : buildPreFilledHorizonUrl(record, 'es');

          const qaRows: { label: string; value: string }[] =
            selectedBrick.kind === 'menu'
              ? [
                  { label: 'Q1 · Top Repeatable Services', value: selectedBrick.record.q1KeepServices },
                  { label: 'Q2 · 80/20 Commodity Kill List', value: selectedBrick.record.q2KillList },
                  {
                    label: 'Q3 · Good / Better / Best Tier Ideas',
                    value: selectedBrick.record.q3TierIdeas,
                  },
                  {
                    label: 'Q4 · Scope-Creep Fences',
                    value: selectedBrick.record.q4ScopeCreepFences,
                  },
                  {
                    label: 'Q5 · High-Ticket Decoy & Recurring Offer',
                    value: selectedBrick.record.q5DecoyAndRecurring,
                  },
                ]
              : selectedBrick.kind === 'journey'
              ? [
                  {
                    label: 'Q1 · Deposit Paid to Job Kickoff',
                    value: selectedBrick.record.q1BookingToStart,
                  },
                  {
                    label: 'Q2 · Where Clients Show Up Unprepared',
                    value: selectedBrick.record.q2PrepConfusion,
                  },
                  {
                    label: 'Q3 · On-Site Delivery Touchpoints',
                    value: selectedBrick.record.q3DeliveryTouchpoints,
                  },
                  {
                    label: 'Q4 · Where Clients Blow Up Your Phone for Updates',
                    value: selectedBrick.record.q4UpdateChasing,
                  },
                  {
                    label: 'Q5 · Post-Job Closeout & Follow-Up',
                    value: selectedBrick.record.q5PostJobCloseout,
                  },
                ]
              : selectedBrick.kind === 'systems'
              ? [
                  {
                    label: 'Q1 · Core Service to Systematize',
                    value: selectedBrick.record.q1TargetService,
                  },
                  { label: 'Q2 · Phase 1 Loadout & Prep', value: selectedBrick.record.q2LoadoutPrep },
                  {
                    label: 'Q3 · Phase 2 Arrival & Battle Rhythm',
                    value: selectedBrick.record.q3DeliveryRhythm,
                  },
                  {
                    label: 'Q4 · Phase 3 Final QA, Photo Proof & Closeout',
                    value: selectedBrick.record.q4FinalQaWalkaway,
                  },
                  {
                    label: 'Q5 · Non-Negotiable Day-One Hire Rules',
                    value: selectedBrick.record.q5DayOneHireRules,
                  },
                ]
              : selectedBrick.kind === 'pricing'
              ? [
                  { label: 'Q1 · Direct Costs Per Job', value: selectedBrick.record.q1DirectCosts },
                  {
                    label: 'Q2 · Time & Overhead Hours',
                    value: selectedBrick.record.q2TimeAndOverhead,
                  },
                  {
                    label: 'Q3 · Current Rates, 50%+ Margin & Floor',
                    value: selectedBrick.record.q3CurrentRatesAndFloor,
                  },
                  {
                    label: 'Q4 · Complexity Triggers (+50% / +75% / +100%)',
                    value: selectedBrick.record.q4ComplexityTriggers,
                  },
                  {
                    label: 'Q5 · Deposit % & Final Balance Rules',
                    value: selectedBrick.record.q5DepositAndTerms,
                  },
                ]
              : selectedBrick.kind === 'connecting'
              ? [
                  { label: 'Q1 · Inbound Lead Channels', value: selectedBrick.record.q1LeadChannels },
                  {
                    label: 'Q2 · First Questions Prospects Ask',
                    value: selectedBrick.record.q2FirstQuestions,
                  },
                  {
                    label: 'Q3 · Top 3 Price & Timing Objections',
                    value: selectedBrick.record.q3TopObjections,
                  },
                  {
                    label: 'Q4 · Where Good Leads Currently Ghost',
                    value: selectedBrick.record.q4WhereLeadsGhost,
                  },
                  {
                    label: 'Q5 · Target Paid Deposit & Booking Path',
                    value: selectedBrick.record.q5BookingGoal,
                  },
                ]
              : selectedBrick.kind === 'protection'
              ? [
                  {
                    label: 'Q1 · Current Business Entity Structure',
                    value: selectedBrick.record.q1EntityStructure,
                  },
                  {
                    label: 'Q2 · Business vs. Personal Banking Separation',
                    value: selectedBrick.record.q2BankingSeparation,
                  },
                  {
                    label: 'Q3 · Current Insurance Policies & Limits',
                    value: selectedBrick.record.q3InsuranceCoverage,
                  },
                  {
                    label: 'Q4 · Written Contract & Deposit Protections',
                    value: selectedBrick.record.q4ContractsAndDeposits,
                  },
                  {
                    label: 'Q5 · Local Advisors Needed Now',
                    value: selectedBrick.record.q5NeededAdvisors,
                  },
                ]
              : selectedBrick.kind === 'scorecard'
              ? [
                  { label: 'Operator Mode', value: selectedBrick.record.operatorMode },
                  {
                    label: 'Q1 · How Cash & Profit Are Tracked Today',
                    value: selectedBrick.record.q1CurrentTracking,
                  },
                  {
                    label: 'Q2 · Weekly Revenue, Margin & Owner Pay Targets',
                    value: selectedBrick.record.q2WeeklyTargets,
                  },
                  {
                    label: 'Q3 · Job Profit & Crew Utilization Visibility',
                    value: selectedBrick.record.q3JobMarginVisibility,
                  },
                  {
                    label: 'Q4 · Biggest Financial Blind Spots',
                    value: selectedBrick.record.q4FinancialBlindSpots,
                  },
                  {
                    label: 'Q5 · Weekly Review Cadence & CPA / QBO Setup',
                    value: selectedBrick.record.q5CadenceAndCpa,
                  },
                ]
              : [
                  {
                    label: 'Q1 · Current Weekly Workload & Burnout Ceiling',
                    value: selectedBrick.record.q1WorkloadCeiling,
                  },
                  {
                    label: 'Q2 · 12-Month Revenue & Lifestyle Goal',
                    value: selectedBrick.record.q2TwelveMonthGoal,
                  },
                  {
                    label: 'Q3 · Next Role to Hire',
                    value: selectedBrick.record.q3NextHireRole,
                  },
                  {
                    label: 'Q4 · Delegation & Bottleneck Blockers',
                    value: selectedBrick.record.q4DelegationBlockers,
                  },
                  {
                    label: 'Q5 · Local Peers & Partners Who Need Sorted',
                    value: selectedBrick.record.q5PeerReferralNetwork,
                  },
                ];

          const savedRecord = findSavedDeliverable(record.id, kind);
          const displayedResult =
            brickDeliverable || (savedRecord ? deliverableRecordToResult(savedRecord) : null);

          return (
            <div
              className="fixed inset-0 z-50 bg-[#2B2F36]/70 flex justify-end"
              role="dialog"
              aria-modal="true"
              aria-label={`${headerKicker} inspector`}
            >
              <div className="print-brief-surface bg-[#F4F1EA] border-l border-[#2B2F36] w-full max-w-3xl h-full flex flex-col overflow-hidden">
                <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#D4CFC4] flex items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                        {headerKicker}
                      </p>
                      {selectedBrick.kind === 'scorecard' && (
                        <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-[#2B2F36] bg-[#E8E3D8] text-[#2B2F36]">
                          {selectedBrick.record.operatorMode}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#2B2F36]">
                      {record.businessName} ({record.fullName})
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Brief
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedBrick(null)}
                      className="w-9 h-9 flex items-center justify-center border border-[#D4CFC4] hover:border-[#2B2F36]"
                      aria-label="Close brick inspector"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs space-y-1">
                      <p className="font-mono text-[#2B2F36]">{record.email}</p>
                      <p className="font-mono text-[11px] text-[#5A606B]">
                        Submitted {formatDate(record.createdAt)} · Status: {record.status}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 no-print">
                      <button
                        type="button"
                        onClick={() =>
                          void copyWithFeedback(`brick_link_en_${record.id}`, selfUrlEn)
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                      >
                        {copiedId === `brick_link_en_${record.id}` ? (
                          <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" />
                        )}
                        {copiedId === `brick_link_en_${record.id}` ? 'EN Copied' : 'Client Link'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void copyWithFeedback(`brick_link_es_${record.id}`, selfUrlEs)
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                      >
                        {copiedId === `brick_link_es_${record.id}` ? 'ES Copied' : 'ES Link'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void copyWithFeedback(`drawer_ai_${kind}_${record.id}`, copyPromptText)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-xs font-mono text-[#2B2F36] hover:border-[#2B2F36]"
                      >
                        {copiedId === `drawer_ai_${kind}_${record.id}` ? (
                          <Check className="w-3.5 h-3.5 text-[#C85A28]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === `drawer_ai_${kind}_${record.id}`
                          ? 'Prompt Copied'
                          : 'Copy Prompt'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDeleteRecord(brickCollectionFor(kind), record.id)
                        }
                        title="Delete this intake record"
                        className="inline-flex items-center gap-1 px-2.5 py-2 border border-[#D4CFC4] text-xs font-mono text-[#5A606B] hover:border-[#C85A28] hover:text-[#C85A28]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Saved Deliverable Viewer + Mark Released Controls */}
                  <div className="bg-[#FAF8F4] border border-[#C85A28] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                            Automated Customer Deliverable
                          </p>
                          {savedRecord && (
                            <span
                              className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                                savedRecord.status === 'released'
                                  ? 'border-[#2B2F36] bg-[#2B2F36] text-[#F4F1EA]'
                                  : 'border-[#C85A28] bg-[#C85A28]/10 text-[#C85A28]'
                              }`}
                            >
                              {savedRecord.status === 'released' ? 'Released' : 'Saved Draft'}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#2B2F36]">
                          {deliverableTitle}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {savedRecord && savedRecord.status !== 'released' && (
                          <button
                            type="button"
                            disabled={updatingDeliverableId === savedRecord.id}
                            onClick={() =>
                              void handleDeliverableStatusUpdate(savedRecord, 'released')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-mono hover:bg-[#1e2126] disabled:opacity-60"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {updatingDeliverableId === savedRecord.id
                              ? 'Releasing...'
                              : 'Mark Released'}
                          </button>
                        )}
                        {savedRecord && savedRecord.status === 'released' && (
                          <button
                            type="button"
                            disabled={updatingDeliverableId === savedRecord.id}
                            onClick={() =>
                              void handleDeliverableStatusUpdate(savedRecord, 'draft')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#D4CFC4] text-[#5A606B] text-xs font-mono hover:border-[#2B2F36] hover:text-[#2B2F36] disabled:opacity-60"
                          >
                            Revert to Draft
                          </button>
                        )}
                        <div className="inline-flex border border-[#D4CFC4] bg-[#F4F1EA] font-mono text-xs">
                          <button
                            type="button"
                            onClick={() => setDeliverableLang('en')}
                            className={`px-2.5 py-1.5 ${
                              deliverableLang === 'en'
                                ? 'bg-[#2B2F36] text-[#F4F1EA]'
                                : 'text-[#2B2F36]'
                            }`}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeliverableLang('es')}
                            className={`px-2.5 py-1.5 ${
                              deliverableLang === 'es'
                                ? 'bg-[#2B2F36] text-[#F4F1EA]'
                                : 'text-[#2B2F36]'
                            }`}
                          >
                            ES
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={generatingBrickDeliverable}
                          onClick={() => void handleGenerateBrickDeliverable(selectedBrick)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C85A28] text-[#FAF8F4] text-xs font-mono hover:bg-[#AF4C1F] disabled:opacity-60"
                        >
                          {generatingBrickDeliverable ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          {generatingBrickDeliverable
                            ? 'Generating...'
                            : displayedResult
                            ? 'Regenerate Sheet'
                            : 'Generate Sheet Now'}
                        </button>
                      </div>
                    </div>

                    {brickDeliverableError && (
                      <p className="text-xs text-[#C85A28]">{brickDeliverableError}</p>
                    )}

                    {displayedResult && (
                      <DeliverableViewer
                        result={displayedResult}
                        meta={{
                          fullName: record.fullName,
                          businessName: record.businessName,
                          email: record.email,
                        }}
                        defaultShowQa={true}
                      />
                    )}
                  </div>

                  {/* All 5 Client Intake Answers */}
                  {qaRows.map((row) => (
                    <div key={row.label} className="bg-[#FAF8F4] border border-[#D4CFC4] p-4">
                      <p className="font-mono text-[11px] uppercase text-[#C85A28]">{row.label}</p>
                      <p className="text-sm text-[#2B2F36] mt-1.5 whitespace-pre-wrap leading-relaxed">
                        {row.value}
                      </p>
                    </div>
                  ))}

                  {/* Internal QA Notes */}
                  <div className="bg-[#FAF8F4] border border-[#2B2F36] p-4 space-y-3 no-print">
                    <label className="block font-display text-sm font-bold text-[#2B2F36]">
                      Consultant QA Notes ({headerKicker})
                    </label>
                    <textarea
                      rows={3}
                      value={brickNotesDraft}
                      onChange={(e) => setBrickNotesDraft(e.target.value)}
                      maxLength={2000}
                      placeholder="Capture QA flags, margin checks, or follow-up items before releasing to the client..."
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] text-xs outline-none"
                    />
                    <button
                      type="button"
                      disabled={savingBrickNotes}
                      onClick={() => void handleSaveBrickNotes()}
                      className="px-4 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126]"
                    >
                      {savingBrickNotes ? 'Saving...' : 'Save QA Notes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
