import { Practice } from './components/IntakeTools';
import { caseRef, draftIdentity, type ClientParams as BrickParams } from './lib/intake';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from './config/siteConfig';
import { getSortedContent } from './data/getSortedContent';
import type { SpiralBlockId } from './data/sortedContent';
import { LanguageToggle, useLanguage } from './lib/i18n';
import { AdminDashboard } from './components/AdminDashboard';
import { ConnectingIntakePage } from './components/ConnectingIntakePage';
import { HorizonIntakePage } from './components/HorizonIntakePage';
import { JourneyIntakePage } from './components/JourneyIntakePage';
import { KamonMark } from './components/KamonMark';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { MenuIntakePage } from './components/MenuIntakePage';
import { OwnerTestSandbox } from './components/OwnerTestSandbox';
import { PartnerApplicationModal } from './components/PartnerApplicationModal';
import { PricingIntakePage } from './components/PricingIntakePage';
import { ProtectionIntakePage } from './components/ProtectionIntakePage';
import { ScorecardIntakePage } from './components/ScorecardIntakePage';
import { SpiralCanvasDiagram } from './components/SpiralCanvasDiagram';
import { Step0DiagnosticModal } from './components/Step0DiagnosticModal';
import { Step1IntakePage } from './components/Step1IntakePage';
import { SystemsIntakePage } from './components/SystemsIntakePage';

type PublicPage = 'home' | 'spiral' | 'who-we-serve' | 'pricing' | 'about' | 'partners';



type AppRoute =
  | { kind: 'public'; page: PublicPage; openLaunchpad?: boolean }
  | { kind: 'admin' }
  | { kind: 'test' }
  | { kind: 'positioning'; params: BrickParams }
  | { kind: 'menu'; params: BrickParams }
  | { kind: 'journey'; params: BrickParams }
  | { kind: 'systems'; params: BrickParams }
  | { kind: 'pricing-engine'; params: BrickParams }
  | { kind: 'connecting'; params: BrickParams }
  | { kind: 'protection'; params: BrickParams }
  | { kind: 'scorecard'; params: BrickParams }
  | { kind: 'horizon'; params: BrickParams };

const NAV_ITEMS: {
  page: Exclude<PublicPage, 'home'>;
  labelEn: string;
  labelEs: string;
  hash: string;
}[] = [
  { page: 'spiral', labelEn: 'Spiral', labelEs: 'Espiral', hash: 'spiral' },
  { page: 'who-we-serve', labelEn: 'Who We Serve', labelEs: 'A Quién Servimos', hash: 'who-we-serve' },
  { page: 'pricing', labelEn: 'Pricing', labelEs: 'Precios', hash: 'pricing' },
  { page: 'about', labelEn: 'About', labelEs: 'Nosotros', hash: 'about' },
  { page: 'partners', labelEn: 'Partners', labelEs: 'Aliados', hash: 'partners' },
];

function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return { kind: 'public', page: 'home' };
  const rawHash = window.location.hash || '';
  const queryIdx = rawHash.indexOf('?');
  const base = (queryIdx >= 0 ? rawHash.slice(0, queryIdx) : rawHash).toLowerCase();
  const queryString = queryIdx >= 0 ? rawHash.slice(queryIdx + 1) : '';

  if (base === '#admin') {
    return { kind: 'admin' };
  }

  if (base === '#test' || base === '#sandbox') {
    return { kind: 'test' };
  }

  const parseBrickParams = (): BrickParams => {
    const search = queryString ? new URLSearchParams(queryString) : null;
    const practice = search?.get('practice') === '1';
    const state = window.history.state;
    const contact = !practice && state?.handoff === rawHash ? state.contact : undefined;
    return {
      practice,
      caseId: caseRef(search?.get('case')),
      ...contact,
      name: contact?.name || search?.get('name') || undefined,
      business: contact?.business || search?.get('business') || undefined,
      email: contact?.email || search?.get('email') || undefined,
    };
  };

  // Official route: /#positioning (with legacy /#step-1 cleanly redirected to /#positioning)
  if (base === '#positioning' || base === '#step-1') {
    if (base === '#step-1') {
      const targetHash = queryString ? `#positioning?${queryString}` : '#positioning';
      window.history.replaceState(null, '', targetHash);
    }
    return { kind: 'positioning', params: parseBrickParams() };
  }

  if (base === '#menu') {
    return { kind: 'menu', params: parseBrickParams() };
  }

  if (base === '#journey') {
    return { kind: 'journey', params: parseBrickParams() };
  }

  if (base === '#systems') {
    return { kind: 'systems', params: parseBrickParams() };
  }

  if (base === '#pricing-engine') {
    return { kind: 'pricing-engine', params: parseBrickParams() };
  }

  if (base === '#connecting') {
    return { kind: 'connecting', params: parseBrickParams() };
  }

  if (base === '#protection') {
    return { kind: 'protection', params: parseBrickParams() };
  }

  if (base === '#scorecard') {
    return { kind: 'scorecard', params: parseBrickParams() };
  }

  if (base === '#horizon') {
    return { kind: 'horizon', params: parseBrickParams() };
  }

  // Official route: /#launchpad opens the Launchpad intake immediately
  if (base === '#launchpad') {
    return { kind: 'public', page: 'home', openLaunchpad: true };
  }

  if (base === '#spiral' || base === '#the-spiral') return { kind: 'public', page: 'spiral' };
  if (base === '#who-we-serve') return { kind: 'public', page: 'who-we-serve' };
  if (base === '#pricing') return { kind: 'public', page: 'pricing' };
  if (base === '#about' || base === '#values') return { kind: 'public', page: 'about' };
  if (base === '#partners') return { kind: 'public', page: 'partners' };

  return { kind: 'public', page: 'home' };
}

export default function App() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const content = useMemo(() => getSortedContent(lang), [lang]);

  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [launchpadOpen, setLaunchpadOpen] = useState<boolean>(() => {
    const initial = parseHashRoute();
    return initial.kind === 'public' && Boolean(initial.openLaunchpad);
  });
  const [launchpadContext, setLaunchpadContext] = useState<string | undefined>(undefined);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeBlock, setActiveBlock] = useState<'all' | SpiralBlockId>('all');
  const [expandedBricks, setExpandedBricks] = useState<Record<string, boolean>>({
    'brick-02': true,
    'brick-05': true,
  });
  const [activePreviewId, setActivePreviewId] = useState<string>(content.deliverablePreviews[0].id);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setRoute(next);
      setLaunchpadOpen(next.kind === 'public' && !!next.openLaunchpad);
      setPartnerOpen(false);
      setLaunchpadContext(undefined);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToPage = (page: PublicPage) => {
    setMobileMenuOpen(false);
    setLaunchpadOpen(false);
    if (page === 'home') {
      window.history.replaceState(null, '', window.location.pathname);
    } else {
      const target = NAV_ITEMS.find((n) => n.page === page);
      if (target) {
        window.history.replaceState(null, '', `#${target.hash}`);
      }
    }
    setRoute({ kind: 'public', page });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAdminView = () => {
    setMobileMenuOpen(false);
    setLaunchpadOpen(false);
    window.location.hash = 'admin';
    setRoute({ kind: 'admin' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openPositioningPreview = () => {
    setLaunchpadOpen(false);
    window.location.hash = 'positioning';
    setRoute({ kind: 'positioning', params: {} });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openLaunchpad = (contextNote?: string) => {
    setLaunchpadContext(contextNote);
    setLaunchpadOpen(true);
    setMobileMenuOpen(false);
    const currentBase = window.location.hash.split('?')[0].toLowerCase();
    if (currentBase !== '#launchpad') {
      window.history.replaceState(null, '', '#launchpad');
    }
  };

  const closeLaunchpad = () => {
    setLaunchpadOpen(false);
    const currentBase = window.location.hash.split('?')[0].toLowerCase();
    if (currentBase === '#launchpad') {
      if (route.kind === 'public' && route.page !== 'home') {
        const target = NAV_ITEMS.find((n) => n.page === route.page);
        window.history.replaceState(null, '', target ? `#${target.hash}` : window.location.pathname);
      } else {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  };

  const toggleBrick = (id: string) => {
    setExpandedBricks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openTestSandbox = () => {
    setMobileMenuOpen(false);
    setLaunchpadOpen(false);
    window.location.hash = 'test';
    setRoute({ kind: 'test' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openBrickWithParams = (
    kind:
      | 'positioning'
      | 'menu'
      | 'journey'
      | 'systems'
      | 'pricing-engine'
      | 'connecting'
      | 'protection'
      | 'scorecard'
      | 'horizon',
    params: BrickParams
  ) => {
    setLaunchpadOpen(false);
    const practice = route.kind === 'test' || ('params' in route && route.params.practice);
    const caseId = params.caseId || ('params' in route ? route.params.caseId : undefined);
    const search = new URLSearchParams({ lang });
    if (practice) search.set('practice', '1');
    else if (caseId) search.set('case', caseId);
    const hash = '#' + kind + '?' + search;
    // Keep the same-tab handoff out of copied URLs. Practice data stays in memory.
    window.history.pushState(practice ? null : { handoff: hash, contact: params }, '', hash);
    setRoute({ kind, params: { ...params, caseId, practice } });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openPositioningWithParams = (params: BrickParams) =>
    openBrickWithParams('positioning', params);
  const openMenuWithParams = (params: BrickParams) => openBrickWithParams('menu', params);
  const openJourneyWithParams = (params: BrickParams) => openBrickWithParams('journey', params);
  const openSystemsWithParams = (params: BrickParams) => openBrickWithParams('systems', params);
  const openPricingWithParams = (params: BrickParams) =>
    openBrickWithParams('pricing-engine', params);
  const openConnectingWithParams = (params: BrickParams) =>
    openBrickWithParams('connecting', params);
  const openProtectionWithParams = (params: BrickParams) =>
    openBrickWithParams('protection', params);
  const openScorecardWithParams = (params: BrickParams) => openBrickWithParams('scorecard', params);
  const openHorizonWithParams = (params: BrickParams) => openBrickWithParams('horizon', params);

  if (route.kind === 'admin') {
    return (
      <AdminDashboard
        onBackToSite={() => navigateToPage('home')}
        onOpenPositioningPreview={openPositioningPreview}
        onOpenTestSandbox={openTestSandbox}
      />
    );
  }

  if (route.kind === 'test') {
    return (
      <Practice.Provider value={true}>
        <OwnerTestSandbox
          onReturnHome={() => navigateToPage('home')}
          onOpenAdmin={openAdminView}
          onOpenLaunchpadModal={() => setLaunchpadOpen(true)}
          onOpenPositioningPage={openPositioningWithParams}
          onOpenMenuPage={openMenuWithParams}
          onOpenJourneyPage={openJourneyWithParams}
          onOpenSystemsPage={openSystemsWithParams}
          onOpenPricingPage={openPricingWithParams}
          onOpenConnectingPage={openConnectingWithParams}
          onOpenProtectionPage={openProtectionWithParams}
          onOpenScorecardPage={openScorecardWithParams}
          onOpenHorizonPage={openHorizonWithParams}
          onOpenPartnerModal={() => setPartnerOpen(true)}
        />
        <Step0DiagnosticModal
          isOpen={launchpadOpen}
          onClose={closeLaunchpad}
          preselectedNote={launchpadContext}
          onContinueToPositioning={openPositioningWithParams}
        />
        <PartnerApplicationModal isOpen={partnerOpen} onClose={() => setPartnerOpen(false)} />
      </Practice.Provider>
    );
  }

  const practice = 'params' in route && !!route.params.practice;
  const exitIntake = practice ? openTestSandbox : () => navigateToPage('home');
  const intake = (page: React.ReactNode) => (
    <Practice.Provider value={practice}
      key={'params' in route ? route.kind + draftIdentity(route.params) : route.kind}>
      {page}
    </Practice.Provider>
  );

  if (route.kind === 'positioning') {
    return intake(
      <Step1IntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToMenu={openMenuWithParams}
      />
    );
  }

  if (route.kind === 'menu') {
    return intake(
      <MenuIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToJourney={openJourneyWithParams}
      />
    );
  }

  if (route.kind === 'journey') {
    return intake(
      <JourneyIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToSystems={openSystemsWithParams}
      />
    );
  }

  if (route.kind === 'systems') {
    return intake(
      <SystemsIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToPricing={openPricingWithParams}
      />
    );
  }

  if (route.kind === 'pricing-engine') {
    return intake(
      <PricingIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToConnecting={openConnectingWithParams}
      />
    );
  }

  if (route.kind === 'connecting') {
    return intake(
      <ConnectingIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToProtection={openProtectionWithParams}
      />
    );
  }

  if (route.kind === 'protection') {
    return intake(
      <ProtectionIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToScorecard={openScorecardWithParams}
      />
    );
  }

  if (route.kind === 'scorecard') {
    return intake(
      <ScorecardIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
        onContinueToHorizon={openHorizonWithParams}
      />
    );
  }

  if (route.kind === 'horizon') {
    return intake(
      <HorizonIntakePage
        initialParams={route.params}
        onReturnHome={exitIntake}
      />
    );
  }

  const currentPage = route.page;
  const primaryCtaLabel = isEs ? 'Inicia tu Launchpad — $195' : 'Start Your Launchpad — $195';

  const visibleBricks =
    activeBlock === 'all'
      ? content.spiralBricks
      : content.spiralBricks.filter((brick) => brick.blockId === activeBlock);

  const activePreview =
    content.deliverablePreviews.find((p) => p.id === activePreviewId) ||
    content.deliverablePreviews[0];

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex flex-col">
      {/* Quiet Top Bar — Strict 3-Zone Contract */}
      <header
        className={`sticky top-0 z-40 bg-[#F4F1EA]/95 backdrop-blur-xs ${
          currentPage === 'home' ? '' : 'border-b border-[#D4CFC4]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark -> Home */}
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className="inline-flex items-center gap-2.5 font-display text-sm font-extrabold tracking-[0.08em] text-[#2B2F36] whitespace-nowrap shrink-0"
          >
            <KamonMark className="w-5 h-5 text-[#2B2F36] shrink-0" />
            <span>SORTED VENTURES</span>
          </button>

          {/* Zone 2: 5 Quiet Clickable Menu Links */}
          <nav
            aria-label={isEs ? 'Navegación principal' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigateToPage(item.page)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#2B2F36] underline underline-offset-8 decoration-2 decoration-[#C85A28]'
                      : 'text-[#5A606B] hover:text-[#2B2F36]'
                  }`}
                >
                  {isEs ? item.labelEs : item.labelEn}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openLaunchpad()}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#C85A28] text-[#FAF8F4] text-xs font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap shrink-0"
            >
              {primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-[#2B2F36]"
              aria-label={
                mobileMenuOpen
                  ? isEs
                    ? 'Cerrar menú de navegación'
                    : 'Close navigation menu'
                  : isEs
                  ? 'Abrir menú de navegación'
                  : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF8F4] border-t border-b border-[#D4CFC4] px-6 py-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8E3D8]">
              <span className="font-mono text-[11px] text-[#5A606B]">
                {isEs ? 'Idioma' : 'Language'}
              </span>
              <LanguageToggle />
            </div>
            <div className="flex flex-col space-y-2 text-sm font-medium">
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                className={`text-left py-1.5 ${
                  currentPage === 'home' ? 'text-[#C85A28] font-semibold' : 'text-[#2B2F36]'
                }`}
              >
                {isEs ? 'Inicio' : 'Home'}
              </button>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigateToPage(item.page)}
                  className={`text-left py-1.5 ${
                    currentPage === item.page ? 'text-[#C85A28] font-semibold' : 'text-[#2B2F36]'
                  }`}
                >
                  {isEs ? item.labelEs : item.labelEn}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openLaunchpad()}
              className="w-full py-3 px-4 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors"
            >
              {primaryCtaLabel}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        {/* Subtle Language Switcher Utility Bar (Keeps Header Strictly 3-Zone) */}
        <div
          className={
            currentPage === 'partners'
              ? 'bg-[#2B2F36]'
              : currentPage === 'about'
              ? 'bg-[#FAF8F4]'
              : 'bg-transparent'
          }
        >
          <div className="max-w-7xl mx-auto px-6 pt-3 flex justify-end">
            <LanguageToggle inverted={currentPage === 'partners'} />
          </div>
        </div>

        {/* ============================================================
            HOME — ULTRA-MINIMAL CENTERED COMPOSITION WITH SPIRAL
           ============================================================ */}
        {currentPage === 'home' && (
          <section className="flex-1 flex flex-col items-center justify-center px-6 py-4">
            <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center">
              <h1
                className="font-display font-bold tracking-[-0.03em] text-[#2B2F36] leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
              >
                {isEs
                  ? 'Del caos operativo a una hoja de ruta rentable.'
                  : 'Operational chaos into a lucrative roadmap.'}
              </h1>

              {/* Ultra-Minimal Centered Interactive Inside-Out Spiral */}
              <div className="w-full my-5">
                <SpiralCanvasDiagram />
              </div>

              {/* Clean Centered Two-Button Pair */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => openLaunchpad()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateToPage('spiral')}
                  className="inline-flex items-center justify-center px-5 py-3 border border-[#D4CFC4] bg-[#FAF8F4] text-[#2B2F36] text-sm font-medium hover:border-[#2B2F36] transition-colors whitespace-nowrap"
                >
                  {isEs ? 'Cómo Funciona' : 'How It Works'}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            PAGE 2: SPIRAL (4 BLOCKS, 8 BRICKS & DELIVERABLE PREVIEWS)
           ============================================================ */}
        {currentPage === 'spiral' && (
          <section className="flex-1 border-b border-[#D4CFC4] drafting-grid-bg">
            <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs text-[#C85A28] mb-2">
                    {isEs
                      ? 'Espiral de Adentro Hacia Afuera · Sorted Ventures'
                      : 'Sorted Ventures Inside-Out Spiral'}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B2F36] text-balance">
                    {isEs
                      ? 'Asegura Identidad, Experiencia y Precios Antes de Acelerar las Ventas.'
                      : 'Lock In Identity, Curate & Pricing Before Pouring Fuel on Sales.'}
                  </h1>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm text-[#5A606B] leading-relaxed">
                    {isEs ? (
                      <>
                        Los bloques <strong className="text-[#2B2F36]">01 al 05</strong> son 100%
                        internos. <strong className="text-[#2B2F36]">02. Menú</strong> define tus
                        paquetes llave en mano sin cálculos de costos;{' '}
                        <strong className="text-[#2B2F36]">05. Precios</strong> costea cada insumo
                        al centavo—para que <strong className="text-[#2B2F36]">06. Conexión</strong>{' '}
                        escale ganancias, no agotamiento.
                      </>
                    ) : (
                      <>
                        Bricks <strong className="text-[#2B2F36]">01 through 05</strong> are 100%
                        internal. <strong className="text-[#2B2F36]">02. Menu</strong> defines your
                        turnkey packages with zero cost math;{' '}
                        <strong className="text-[#2B2F36]">05. Pricing</strong> prices every
                        ingredient to the penny—so{' '}
                        <strong className="text-[#2B2F36]">06. Connecting</strong> scales profit,
                        not burnout.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#2B2F36] bg-[#FAF8F4] divide-y lg:divide-y-0 lg:divide-x divide-[#2B2F36]">
                <div className="lg:col-span-4 p-6 bg-[#2B2F36] text-[#F4F1EA]">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                    {content.spiralCenter.zoneLabel}
                  </p>
                  <h2 className="font-display text-xl font-bold mt-1.5">
                    {content.spiralCenter.name} · {content.spiralCenter.price}
                  </h2>
                  <p className="text-xs text-[#E8E3D8]/90 leading-relaxed mt-3">
                    {content.spiralCenter.summary}
                  </p>
                </div>

                <div className="lg:col-span-5 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {content.spiralBlocks.map((block) => (
                    <div key={block.id} className="space-y-1">
                      <p className="font-mono text-[11px] text-[#C85A28]">{block.roleLabel}</p>
                      <p className="font-display text-sm font-bold text-[#2B2F36]">{block.label}</p>
                      <p className="text-xs text-[#5A606B] leading-relaxed">{block.summary}</p>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-3 p-6 bg-[#E8E3D8]/55">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36]">
                    {content.spiralOuter.zoneLabel}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#2B2F36] mt-1.5">
                    {content.spiralOuter.name}
                  </h2>
                  <p className="text-xs text-[#5A606B] leading-relaxed mt-2">
                    {content.spiralOuter.deliverable}
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] px-6 py-4">
                <p className="text-xs text-[#2B2F36] leading-relaxed">
                  {isEs ? (
                    <>
                      <strong className="font-mono text-[#C85A28]">
                        Ahorro de Tiempo en Paralelo (07. Protección):
                      </strong>{' '}
                      La revisión de LLC, separación bancaria Profit First y presentaciones con
                      seguros GL/Licor/E&amp;O arrancan justo después de Launchpad o 01.
                      Posicionamiento para avanzar en paralelo mientras se construyen los Bloques
                      1–3.
                    </>
                  ) : (
                    <>
                      <strong className="font-mono text-[#C85A28]">
                        Parallel Time-Saver (07. Protection):
                      </strong>{' '}
                      LLC review, Profit First banking separation, and GL/Liquor/E&amp;O insurance
                      intros launch right after Launchpad or 01. Positioning so setup runs in
                      parallel while Blocks 1–3 are built.
                    </>
                  )}
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#2B2F36]">
                      {isEs ? '4 Bloques · 8 Piezas Modulares' : '4 Blocks · 8 Modular Bricks'}
                    </h2>
                    <p className="text-xs text-[#5A606B] mt-0.5">
                      {isEs
                        ? 'Haz clic en cualquier pieza para ver el entregable terminado y el cuello de botella que resuelve.'
                        : 'Click any brick to inspect the finished asset delivered and bottleneck fixed.'}
                    </p>
                  </div>

                  <div
                    role="tablist"
                    aria-label={
                      isEs
                        ? 'Filtrar piezas por bloque de la Espiral'
                        : 'Filter bricks by Inside-Out Spiral block'
                    }
                    className="flex flex-wrap items-center gap-1 p-1 bg-[#E8E3D8] border border-[#D4CFC4]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeBlock === 'all'}
                      onClick={() => setActiveBlock('all')}
                      className={`px-3 py-2 text-xs font-mono transition-colors whitespace-nowrap ${
                        activeBlock === 'all'
                          ? 'bg-[#2B2F36] text-[#F4F1EA]'
                          : 'text-[#2B2F36] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      {isEs ? 'Las 8 Piezas' : 'All 8 Bricks'}
                    </button>
                    {content.spiralBlocks.map((block) => (
                      <button
                        key={block.id}
                        type="button"
                        role="tab"
                        aria-selected={activeBlock === block.id}
                        onClick={() => setActiveBlock(block.id)}
                        className={`px-3 py-2 text-xs font-mono transition-colors whitespace-nowrap ${
                          activeBlock === block.id
                            ? 'bg-[#2B2F36] text-[#F4F1EA]'
                            : 'text-[#2B2F36] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        {block.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {visibleBricks.map((brick) => {
                    const isExpanded = Boolean(expandedBricks[brick.id]);
                    const isCommonLeak = brick.number === '02' || brick.number === '05';
                    return (
                      <div
                        key={brick.id}
                        className={`bg-[#FAF8F4] border transition-colors flex flex-col justify-between ${
                          isCommonLeak
                            ? 'border-[#C85A28]'
                            : 'border-[#D4CFC4] hover:border-[#2B2F36]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleBrick(brick.id)}
                          aria-expanded={isExpanded}
                          className="w-full text-left p-6 flex-1 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="font-mono text-xs text-[#5A606B]">
                                {brick.blockLabel} · {brick.role}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-[#5A606B] shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-[#5A606B] shrink-0" />
                              )}
                            </div>

                            <h3 className="font-display text-lg font-bold tracking-tight text-[#2B2F36] leading-snug">
                              {brick.title}
                            </h3>
                            <p className="text-sm text-[#5A606B] leading-relaxed mt-3">
                              {brick.hook}
                            </p>
                          </div>

                          {!isExpanded && (
                            <p className="font-mono text-[11px] text-[#2B2F36] mt-5 pt-3 border-t border-[#E8E3D8]">
                              {isEs
                                ? 'Ver entregable y cuello de botella'
                                : 'Inspect deliverable & bottleneck'}
                            </p>
                          )}
                        </button>

                        {isExpanded && (
                          <div className="px-6 pb-6 pt-4 border-t border-[#D4CFC4] bg-[#F4F1EA]/70 space-y-3.5">
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36] mb-1">
                                {isEs ? 'Entregable Tangible' : 'Tangible Deliverable'}
                              </p>
                              <p className="text-xs text-[#2B2F36] leading-relaxed">
                                {brick.deliverable}
                              </p>
                            </div>
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28] mb-1">
                                {isEs ? 'Cuello de Botella Resuelto' : 'Bottleneck Solved'}
                              </p>
                              <p className="text-xs text-[#5A606B] leading-relaxed">
                                {brick.problemSolved}
                              </p>
                            </div>
                            <div className="pt-2 border-t border-[#D4CFC4]">
                              <p className="font-mono text-[11px] text-[#5A606B]">
                                {isEs ? 'Incluido en: ' : 'Included in: '}
                                {brick.bundles.join(' · ')}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#FAF8F4] border border-[#2B2F36]">
                <div className="px-6 py-4 border-b border-[#D4CFC4] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                      {isEs
                        ? 'Activos Tangibles — No Llamadas de Coaching'
                        : 'Tangible Assets — Not Coaching Calls'}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#2B2F36]">
                      {isEs ? 'Ejemplos de Hojas Entregables' : 'Sample Deliverable Sheets'}
                    </h2>
                  </div>
                  <div
                    role="tablist"
                    aria-label={
                      isEs
                        ? 'Explorar ejemplos de hojas entregables'
                        : 'Inspect sample deliverable sheets'
                    }
                    className="flex flex-wrap gap-1 p-1 bg-[#E8E3D8] border border-[#D4CFC4]"
                  >
                    {content.deliverablePreviews.map((preview) => (
                      <button
                        key={preview.id}
                        type="button"
                        role="tab"
                        aria-selected={activePreview.id === preview.id}
                        onClick={() => setActivePreviewId(preview.id)}
                        className={`px-3 py-1.5 text-xs font-mono transition-colors whitespace-nowrap ${
                          activePreview.id === preview.id
                            ? 'bg-[#2B2F36] text-[#F4F1EA]'
                            : 'text-[#2B2F36] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        {preview.tabLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4 space-y-3">
                    <p className="font-mono text-xs text-[#C85A28]">{activePreview.brickTag}</p>
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#2B2F36]">
                      {activePreview.title}
                    </h3>
                    <p className="text-sm text-[#5A606B] leading-relaxed">
                      {activePreview.caption}
                    </p>
                    <button
                      type="button"
                      onClick={() => openLaunchpad(`${activePreview.title}`)}
                      className="inline-flex items-center gap-2 pt-2 font-mono text-xs font-medium text-[#C85A28] hover:text-[#2B2F36]"
                    >
                      {primaryCtaLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="lg:col-span-8 border border-[#2B2F36] bg-[#F4F1EA] divide-y divide-[#D4CFC4]">
                    {activePreview.rows.map((row) => (
                      <div
                        key={row.label}
                        className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
                      >
                        <span className="sm:col-span-4 font-mono font-semibold text-[#2B2F36]">
                          {row.label}
                        </span>
                        <span className="sm:col-span-8 text-[#5A606B] leading-relaxed">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            PAGE 3: WHO WE SERVE
           ============================================================ */}
        {currentPage === 'who-we-serve' && (
          <section className="flex-1 border-b border-[#D4CFC4]">
            <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs text-[#C85A28] mb-2">
                    {isEs ? 'A Quién Servimos' : 'Who We Serve'}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B2F36] text-balance">
                    {isEs
                      ? 'Diseñado para Profesionales Independientes y Talleres de Oficios en Crecimiento.'
                      : 'Built for Skilled Independent Service Pros and Growing Trade Shops.'}
                  </h1>
                </div>
                <div className="lg:col-span-5 space-y-2">
                  {content.stressQuotes.map((quote) => (
                    <p key={quote} className="text-xs text-[#5A606B] italic leading-relaxed">
                      {quote}
                    </p>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                {content.operatorTracks.map((track) => (
                  <article
                    key={track.id}
                    className="bg-[#FAF8F4] border border-[#2B2F36] flex flex-col justify-between"
                  >
                    <div className="p-7 sm:p-8 space-y-6">
                      <div>
                        <p className="font-mono text-xs text-[#C85A28]">
                          {track.index} · {track.audience}
                        </p>
                        <h2 className="font-display text-2xl font-bold tracking-tight text-[#2B2F36] mt-1.5">
                          {track.title}
                        </h2>
                        <p className="text-xs text-[#5A606B] mt-2 leading-relaxed">
                          {track.examples}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#D4CFC4]">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28] mb-3">
                            {track.problemTitle}
                          </p>
                          <ul className="space-y-2.5 text-sm text-[#5A606B] leading-relaxed">
                            {track.problems.map((p) => (
                              <li key={p} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-xs text-[#C85A28] mt-0.5 shrink-0"
                                >
                                  —
                                </span>
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B2F36] mb-3">
                            {track.outcomeTitle}
                          </p>
                          <ul className="space-y-2.5 text-sm text-[#2B2F36] leading-relaxed">
                            {track.outcomes.map((o) => (
                              <li key={o} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-xs text-[#2B2F36] mt-0.5 shrink-0"
                                >
                                  +
                                </span>
                                <span>{o}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="px-7 sm:px-8 py-4 border-t border-[#D4CFC4] bg-[#F4F1EA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="font-mono text-xs text-[#5A606B]">
                        {isEs ? 'Ruta Típica: ' : 'Typical Path: '}
                        <strong className="text-[#2B2F36]">{track.recommendedPath}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => openLaunchpad(track.title)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#C85A28] hover:text-[#2B2F36] transition-colors whitespace-nowrap shrink-0"
                      >
                        {primaryCtaLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#C85A28]">
                    {isEs ? 'Límite Claro de Encaje' : 'Clear Fit Boundary'}
                  </p>
                  <p className="font-display text-base font-bold text-[#2B2F36] mt-0.5">
                    {isEs
                      ? 'Para Quién No Está Hecho Sorted Ventures'
                      : 'Who Sorted Ventures Is Not Built For'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#5A606B]">
                  {content.disqualifiers.map((item) => (
                    <span key={item}>× {item}</span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            PAGE 4: PRICING
           ============================================================ */}
        {currentPage === 'pricing' && (
          <section className="flex-1 border-b border-[#D4CFC4]">
            <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-10">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#C85A28] mb-2">
                  {isEs
                    ? 'Sistema Modular de Tarifa Fija'
                    : 'Flat-Fee Modular Packaging System'}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B2F36] text-balance">
                  {isEs
                    ? 'Tarifas Fijas Transparentes. Activos Operativos Terminados. Cero Igualas.'
                    : 'Transparent Flat Fees. Finished Operational Assets. Zero Retainers.'}
                </h1>
              </div>

              {/* Mandatory Center Entry: Launchpad ($195) */}
              <div className="bg-[#2B2F36] text-[#F4F1EA] border border-[#2B2F36] p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2">
                  <p className="font-mono text-xs text-[#C85A28]">
                    {isEs
                      ? 'Launchpad · Entrada Obligatoria · 1–2 Días Hábiles'
                      : 'Launchpad · Mandatory Entry · 1–2 Business Days'}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {isEs ? (
                      <>
                        Launchpad — Hoja de Ruta Diagnóstica y Receta de Zona Roja —{' '}
                        <span className="font-mono text-[#F4F1EA]">$195</span>
                      </>
                    ) : (
                      <>
                        Launchpad — Spiral Diagnostic Roadmap &amp; Red-Zone Prescription —{' '}
                        <span className="font-mono text-[#F4F1EA]">$195</span>
                      </>
                    )}
                  </h2>
                  <p className="text-sm text-[#E8E3D8]/90 leading-relaxed max-w-2xl">
                    {isEs ? (
                      <>
                        Todo cliente nuevo inicia en Launchpad para no autodiagnosticar ni comprar
                        piezas innecesarias. Incluye revisión de 8 preguntas, llamada de diagnóstico
                        de 30 minutos, análisis de brechas en 1 página y receta de paquete a medida.{' '}
                        <strong>100% acreditado si avanzas dentro de 7 días.</strong>
                      </>
                    ) : (
                      <>
                        Every new client starts at Launchpad so you never self-diagnose or buy
                        bricks you do not need. Includes your 8-question snapshot review, 30-minute
                        triage call, 1-Page Spiral Gap Analysis, and custom bundle prescription.{' '}
                        <strong>100% credited if upgrading within 7 days.</strong>
                      </>
                    )}
                  </p>
                </div>
                <div className="lg:col-span-4 flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => openLaunchpad('Launchpad ($195)')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap"
                  >
                    <span>{primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 4 Bundle Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
                {content.pricingTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className={`flex flex-col justify-between border ${
                      tier.featured
                        ? 'bg-[#FAF8F4] border-[#C85A28]'
                        : 'bg-[#FAF8F4] border-[#2B2F36]'
                    }`}
                  >
                    <div>
                      <div
                        className={`px-6 py-3 border-b font-mono text-[11px] flex items-center justify-between ${
                          tier.featured
                            ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                            : 'bg-[#E8E3D8]/60 text-[#5A606B] border-[#D4CFC4]'
                        }`}
                      >
                        <span>{tier.tierLabel}</span>
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <h2 className="font-display text-xl font-bold tracking-tight text-[#2B2F36]">
                            {tier.name}
                          </h2>
                          <p className="font-mono text-3xl font-semibold text-[#2B2F36] mt-2">
                            {tier.price}
                          </p>
                          <p className="text-xs text-[#5A606B] mt-1">{tier.audience}</p>
                          <p className="font-mono text-[11px] text-[#5A606B] mt-1">
                            {tier.turnaround}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#D4CFC4]">
                          <p className="font-mono text-[11px] text-[#C85A28] mb-3 leading-relaxed">
                            {tier.bricksIncluded}
                          </p>
                          <ul className="space-y-2.5 text-xs text-[#2B2F36] leading-relaxed">
                            {tier.highlights.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-[#C85A28] shrink-0"
                                >
                                  +
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 pt-0">
                      <button
                        type="button"
                        onClick={() => openLaunchpad(`${tier.name} (${tier.price})`)}
                        className={`w-full py-3 px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                          tier.featured
                            ? 'bg-[#C85A28] text-[#FAF8F4] hover:bg-[#AF4C1F]'
                            : 'bg-[#2B2F36] text-[#F4F1EA] hover:bg-[#1e2126]'
                        }`}
                      >
                        {primaryCtaLabel}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Single Brick ($250) */}
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#C85A28]">
                    {isEs
                      ? 'Pieza Individual · Ajuste Quirúrgico · 2–3 Días Hábiles'
                      : 'Single Brick · À La Carte Targeted Fix · 2–3 Business Days'}
                  </p>
                  <p className="font-display text-lg font-bold text-[#2B2F36] mt-0.5">
                    {isEs ? (
                      <>
                        Cualquier 1 Pieza Individual (01–08) —{' '}
                        <span className="font-mono">$250</span>
                      </>
                    ) : (
                      <>
                        Any 1 Standalone Brick (01–08) — <span className="font-mono">$250</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-[#5A606B] mt-1">
                    {isEs
                      ? 'Disponible para ex-clientes de Sorted y operadores que necesitan resolver una sola pieza (de 01. Posicionamiento a 08. Tablero) tras completar Launchpad ($195).'
                      : 'Available for Sorted Alumni and operators needing one surgical fix (01. Positioning through 08. Scorecard) after completing Launchpad ($195).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openLaunchpad(isEs ? 'Pieza Individual ($250)' : 'Single Brick ($250)')
                  }
                  className="px-5 py-2.5 border border-[#2B2F36] text-xs font-semibold text-[#2B2F36] hover:bg-[#E8E3D8] transition-colors whitespace-nowrap shrink-0"
                >
                  {primaryCtaLabel}
                </button>
              </div>

              <p className="text-xs text-[#5A606B] leading-relaxed border-t border-[#D4CFC4] pt-5">
                {isEs ? (
                  <>
                    <strong className="text-[#2B2F36]">
                      100% tarifas fijas—cero sorpresas por hora.
                    </strong>{' '}
                    Tu tarifa de $195 de Launchpad se acredita por completo hacia cualquier paquete
                    contratado dentro de 7 días de recibir tu Hoja de Ruta. Incluye una ronda de
                    ajustes por entregable durante tu llamada de entrega.
                  </>
                ) : (
                  <>
                    <strong className="text-[#2B2F36]">
                      100% flat-fee pricing—zero hourly billing surprises.
                    </strong>{' '}
                    Your $195 Launchpad fee is credited in full toward any bundle upgraded within 7
                    days of Roadmap delivery. Includes one round of refinement per deliverable
                    during your handoff call.
                  </>
                )}
              </p>
            </div>
          </section>
        )}

        {/* ============================================================
            PAGE 5: ABOUT
           ============================================================ */}
        {currentPage === 'about' && (
          <section className="flex-1 border-b border-[#D4CFC4] bg-[#FAF8F4]">
            <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-14">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs text-[#C85A28]">
                  {isEs ? 'Oficio y Estándar de Ejecución' : 'Client Craft & Execution Standard'}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B2F36] text-balance">
                  {isEs
                    ? 'Tres Estándares Innegociables Detrás de Cada Activo que te Entregamos.'
                    : 'Three Non-Negotiable Standards Behind Every Asset We Hand You.'}
                </h1>
                <p className="text-sm sm:text-base text-[#5A606B] leading-relaxed">
                  {isEs
                    ? 'Los dueños independientes detectan la palabrería de consultoría en diez segundos. Cada carta de posicionamiento, lista laminada y matriz de precios que construimos sigue tres estándares que jamás comprometemos.'
                    : 'Independent service owners spot empty consulting talk in ten seconds. Every positioning charter, laminated checklist, and pricing matrix we build is governed by three standards we refuse to compromise.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#2B2F36] divide-y md:divide-y-0 md:divide-x divide-[#D4CFC4]">
                {content.coreValues.map((val) => (
                  <div key={val.title} className="py-8 md:px-8 first:md:pl-0 last:md:pr-0">
                    <p className="font-mono text-xs text-[#C85A28] mb-3">{val.number}</p>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-[#2B2F36] mb-3">
                      {val.title}
                    </h2>
                    <p className="text-sm text-[#5A606B] leading-relaxed">{val.statement}</p>
                  </div>
                ))}
              </div>

              <div className="bg-[#F4F1EA] border border-[#2B2F36] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-2">
                  <p className="font-mono text-xs text-[#C85A28]">
                    {isEs ? 'Sobre Sorted Ventures' : 'About Sorted Ventures'}
                  </p>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#2B2F36]">
                    {isEs
                      ? 'Disciplina de Gerente General, Sin Relleno Corporativo.'
                      : 'General Manager Discipline, Without Corporate Fluff.'}
                  </h2>
                  <p className="font-mono text-xs text-[#5A606B] pt-2">
                    {isEs
                      ? `Remoto en Todo el País · Presencial: ${SITE_CONFIG.metroArea}`
                      : `Remote Nationwide · On-Site: ${SITE_CONFIG.metroArea}`}
                  </p>
                </div>
                <div className="lg:col-span-7 space-y-4 text-sm text-[#5A606B] leading-relaxed">
                  {isEs ? (
                    <>
                      <p>
                        Sorted Ventures nació de la dirección operativa práctica—viendo a
                        profesionales independientes y dueños de oficios brillantemente capacitados
                        trabajar semanas de 60 horas mientras perdían margen por cotizaciones
                        improvisadas, acuerdos verbales y finanzas manejadas mirando el saldo del
                        banco.
                      </p>
                      <p className="text-[#2B2F36]">
                        Las empresas grandes pagan seis cifras por matemáticas de precios
                        disciplinadas, SOPs repetibles y tableros semanales. Destilamos exactamente
                        ese rigor en activos operativos rápidos a tarifa fija diseñados para
                        operadores independientes y negocios locales en crecimiento.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        Sorted Ventures grew out of hands-on General Manager and operational
                        leadership work—seeing brilliantly skilled independent pros and trade owners
                        put in 60-hour weeks while losing margin to custom quoting, verbal
                        boundaries, and bank-balance accounting.
                      </p>
                      <p className="text-[#2B2F36]">
                        Large companies pay six figures for disciplined pricing math, repeatable
                        SOPs, and weekly scorecards. We distilled that exact rigor into fast,
                        flat-fee operational assets built specifically for independent operators and
                        growing local shops.
                      </p>
                    </>
                  )}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => openLaunchpad(isEs ? 'Desde Nosotros' : 'From About Page')}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#C85A28] text-[#FAF8F4] text-xs font-semibold hover:bg-[#AF4C1F] transition-colors"
                    >
                      <span>{primaryCtaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            PAGE 6: PARTNERS
           ============================================================ */}
        {currentPage === 'partners' && (
          <section className="flex-1 bg-[#2B2F36] text-[#F4F1EA] drafting-grid-dark border-b border-[#F4F1EA]/15">
            <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8 space-y-3">
                  <p className="font-mono text-xs text-[#C85A28] tracking-wide">
                    {isEs
                      ? '07. Protección y Red VIP de Ex-Clientes Horizonte · 5 Nodos Locales'
                      : '07. Protection & Horizon Alumni VIP Network · 5 Local Nodes'}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF8F4] text-balance">
                    {isEs ? 'Ecosistema de Aliados Sorted.' : 'Sorted Partner Ecosystem.'}
                  </h1>
                  <p className="text-sm sm:text-base text-[#E8E3D8]/85 leading-relaxed max-w-2xl">
                    {isEs
                      ? 'La verdadera disciplina operativa va más allá de las listas de control. A través de nuestra Red Concierge VIP, los clientes de Sorted reciben presentaciones directas con cinco especialistas locales evaluados que entienden los negocios independientes de servicios.'
                      : 'Real operational discipline extends beyond checklists. Through our VIP Concierge Network, Sorted clients receive direct warm introductions to five vetted local specialists who understand independent service businesses.'}
                  </p>
                </div>

                <div className="lg:col-span-4 flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => setPartnerOpen(true)}
                    className="px-6 py-3.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] transition-colors whitespace-nowrap"
                  >
                    {isEs ? 'Postularse como Aliado Local' : 'Apply as a Local Partner'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-[#F4F1EA]/20 divide-y sm:divide-y-0 sm:divide-x divide-[#F4F1EA]/20 bg-[#21242A]/80">
                {content.partnerEcosystem.map((partner, idx) => (
                  <div key={partner.role} className="p-6 space-y-3">
                    <p className="font-mono text-xs text-[#C85A28]">0{idx + 1}</p>
                    <h2 className="font-display text-base font-semibold text-[#FAF8F4] tracking-wide">
                      {partner.role}
                    </h2>
                    <p className="text-xs text-[#E8E3D8]/80 leading-relaxed">{partner.scope}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#F4F1EA]/20 pt-8 space-y-4">
                <p className="font-mono text-xs text-[#C85A28]">
                  {isEs
                    ? 'Estándares de Evaluación y Reciprocidad de Aliados'
                    : 'Partner Vetting & Reciprocity Standards'}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#E8E3D8]/85">
                  {content.partnerVettingStandards.map((std, i) => (
                    <div key={std} className="flex gap-3">
                      <span className="font-mono text-[#C85A28] shrink-0">0{i + 1}</span>
                      <p className="leading-relaxed">{std}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="bg-[#F4F1EA] text-[#5A606B]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} Sorted Ventures</span>
            <span className="font-mono text-[11px]">{SITE_CONFIG.contactEmail}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="hover:text-[#2B2F36] transition-colors"
            >
              {isEs ? 'Privacidad' : 'Privacy'}
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="hover:text-[#2B2F36] transition-colors"
            >
              {isEs ? 'Términos' : 'Terms'}
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('credit')}
              className="hover:text-[#2B2F36] transition-colors"
            >
              {isEs ? 'Crédito 7 Días' : '7-Day Credit'}
            </button>
            <button
              type="button"
              onClick={openTestSandbox}
              className="font-mono text-[11px] text-[#C85A28] hover:text-[#2B2F36] underline underline-offset-4"
            >
              {isEs ? 'Laboratorio de Pruebas' : 'Free Test Sandbox'}
            </button>
            <button
              type="button"
              onClick={openAdminView}
              className="font-mono text-[11px] hover:text-[#2B2F36] underline underline-offset-4"
            >
              {isEs ? 'Admin Operador' : 'Operator Admin'}
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <Step0DiagnosticModal
        isOpen={launchpadOpen}
        onClose={closeLaunchpad}
        preselectedNote={launchpadContext}
        onContinueToPositioning={openPositioningWithParams}
      />
      <PartnerApplicationModal isOpen={partnerOpen} onClose={() => setPartnerOpen(false)} />
      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
