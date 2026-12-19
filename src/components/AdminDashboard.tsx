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
  type GeneratedDeliverableResult,
  type LaunchpadDeliverable,
  type PositioningDeliverable,
} from '../lib/deliverables';
import {
  ADMIN_ALLOWLIST_EMAILS,
  auth,
  buildPreFilledPositioningUrl,
  computeSevenDayExpiry,
  db,
  formatLaunchpadForAI,
  formatPositioningForAI,
  generateSafeId,
  googleProvider,
  handleFirestoreError,
  OperationType,
  type DeliverableRecord,
  type DeliverableStatus,
  type DiagnosticStatus,
  type LaunchpadSubmissionRecord,
  type PartnerApplicationRecord,
  type PartnerStatus,
  type PositioningIntakeRecord,
  type PositioningStatus,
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
const PARTNER_STATUSES: PartnerStatus[] = ['New', 'Vetting', 'Approved', 'Declined'];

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

  if (rec.kind === 'launchpad') {
    return {
      kind: 'launchpad',
      lang: rec.lang,
      generatedAt,
      deliverable: rec.deliverable as unknown as LaunchpadDeliverable,
    };
  }
  return {
    kind: 'positioning',
    lang: rec.lang,
    generatedAt,
    deliverable: rec.deliverable as unknown as PositioningDeliverable,
  };
}

export function AdminDashboard({
  onBackToSite,
  onOpenPositioningPreview,
  onOpenTestSandbox,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'launchpad' | 'positioning' | 'partners'>('launchpad');

  const [submissions, setSubmissions] = useState<LaunchpadSubmissionRecord[]>([]);
  const [positioningIntakes, setPositioningIntakes] = useState<PositioningIntakeRecord[]>([]);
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

  // Automated Deliverable Generation State (inside Inspector Drawers)
  const [deliverableLang, setDeliverableLang] = useState<Lang>('en');
  const [leadDeliverable, setLeadDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingLeadDeliverable, setGeneratingLeadDeliverable] = useState(false);
  const [leadDeliverableError, setLeadDeliverableError] = useState<string | null>(null);

  const [posDeliverable, setPosDeliverable] = useState<GeneratedDeliverableResult | null>(null);
  const [generatingPosDeliverable, setGeneratingPosDeliverable] = useState(false);
  const [posDeliverableError, setPosDeliverableError] = useState<string | null>(null);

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

    return () => {
      unsubDiag();
      unsubPos();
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

  // Auto-link 01. Positioning submissions to Launchpad records by email (fallback: businessName)
  const findLinkedLaunchpad = (
    intake: PositioningIntakeRecord
  ): LaunchpadSubmissionRecord | undefined => {
    const emailLower = intake.email.trim().toLowerCase();
    const bizLower = intake.businessName.trim().toLowerCase();
    return (
      submissions.find((s) => s.email.trim().toLowerCase() === emailLower) ||
      submissions.find((s) => s.businessName.trim().toLowerCase() === bizLower)
    );
  };

  const findSavedDeliverable = (
    submissionId: string,
    kind: 'launchpad' | 'positioning'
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

  const handleDeleteRecord = async (
    collectionName: 'diagnosticSubmissions' | 'step1Intakes' | 'partnerApplications',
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
                  className={`px-4 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'launchpad'
                      ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  Launchpad Intakes ({submissions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('positioning')}
                  className={`px-4 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'positioning'
                      ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  01. Positioning Intakes ({positioningIntakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('partners')}
                  className={`px-4 py-2 text-xs font-mono border transition-colors whitespace-nowrap ${
                    activeTab === 'partners'
                      ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                      : 'bg-[#FAF8F4] text-[#2B2F36] border-[#D4CFC4] hover:border-[#2B2F36]'
                  }`}
                >
                  Partner Applications ({partners.length})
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

            {/* TAB 3: PARTNER APPLICATIONS */}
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
    </div>
  );
}
