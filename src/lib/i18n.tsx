import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'es';

const STORAGE_KEY = 'sorted_ventures_lang';

function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';

  // 1. Check query params in hash (e.g. /#positioning?lang=es) or search (?lang=es)
  const rawHash = window.location.hash || '';
  const hashQueryIdx = rawHash.indexOf('?');
  if (hashQueryIdx >= 0) {
    const hashParams = new URLSearchParams(rawHash.slice(hashQueryIdx + 1));
    const hashLang = hashParams.get('lang')?.toLowerCase();
    if (hashLang === 'es' || hashLang === 'en') return hashLang;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const searchLang = searchParams.get('lang')?.toLowerCase();
  if (searchLang === 'es' || searchLang === 'en') return searchLang;

  // 2. Check persisted user choice
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // Ignore storage read errors
  }

  return 'en';
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => undefined,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectInitialLang());

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Keep synced if user opens a link containing ?lang=es or ?lang=en
  useEffect(() => {
    const onHashChange = () => {
      const rawHash = window.location.hash || '';
      const idx = rawHash.indexOf('?');
      if (idx >= 0) {
        const params = new URLSearchParams(rawHash.slice(idx + 1));
        const paramLang = params.get('lang')?.toLowerCase();
        if (paramLang === 'es' || paramLang === 'en') {
          setLang(paramLang);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageToggle({
  inverted = false,
  className = '',
}: {
  inverted?: boolean;
  className?: string;
}) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label={lang === 'es' ? 'Seleccionar idioma' : 'Select language'}
      className={`inline-flex items-center gap-1.5 font-mono text-xs ${className}`}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-1.5 py-0.5 transition-colors whitespace-nowrap ${
          lang === 'en'
            ? inverted
              ? 'text-[#FAF8F4] underline underline-offset-4 decoration-2 decoration-[#C85A28] font-semibold'
              : 'text-[#2B2F36] underline underline-offset-4 decoration-2 decoration-[#C85A28] font-semibold'
            : inverted
            ? 'text-[#E8E3D8]/65 hover:text-[#FAF8F4]'
            : 'text-[#5A606B] hover:text-[#2B2F36]'
        }`}
      >
        EN
      </button>
      <span
        aria-hidden="true"
        className={inverted ? 'text-[#E8E3D8]/40' : 'text-[#D4CFC4]'}
      >
        /
      </span>
      <button
        type="button"
        onClick={() => setLang('es')}
        aria-pressed={lang === 'es'}
        className={`px-1.5 py-0.5 transition-colors whitespace-nowrap ${
          lang === 'es'
            ? inverted
              ? 'text-[#FAF8F4] underline underline-offset-4 decoration-2 decoration-[#C85A28] font-semibold'
              : 'text-[#2B2F36] underline underline-offset-4 decoration-2 decoration-[#C85A28] font-semibold'
            : inverted
            ? 'text-[#E8E3D8]/65 hover:text-[#FAF8F4]'
            : 'text-[#5A606B] hover:text-[#2B2F36]'
        }`}
      >
        Español
      </button>
    </div>
  );
}
