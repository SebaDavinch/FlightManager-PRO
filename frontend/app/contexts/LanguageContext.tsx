import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { t as translateFn, Language as LangType } from '../locales/translations';

type Language = 'en' | 'ru';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedLang = localStorage.getItem('language') as Language | null;
      return savedLang || 'en';
    }
    return 'en';
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('language', language);
    }
  }, [language]);

  const t = (key: string): string => {
    return translateFn(key, language) || key;
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    // During development/hot-reload, provide a fallback instead of throwing
    if (process.env.NODE_ENV === 'development') {
      console.warn('useLanguage called outside LanguageProvider - using fallback');
      return {
        language: 'en' as Language,
        setLanguage: () => {},
        t: (key: string) => key,
      };
    }
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}