
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { LANGUAGE_PREFERENCE_STORAGE_KEY, DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '../constants';

// For now, importing directly. For many languages, consider dynamic imports.
import enTranslations from '../locales/en.json';

type Translations = Record<string, string>;
const translationsMap: Record<string, Translations> = {
  en: enTranslations,
  // Add other languages here, e.g., es: esTranslations
};

interface LanguageContextType {
  language: string; // The language code currently being used (e.g., 'en', 'es')
  setLanguage: (languageCode: string | 'auto') => void; // 'auto' uses browser/system default
  t: (key: string, replacements?: Record<string, string | number>) => string;
  languageSetting: string | 'auto'; // The user's stored preference ('auto', 'en', 'es', etc.)
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [languageSetting, setLanguageSettingStored] = useLocalStorage<string | 'auto'>(
    LANGUAGE_PREFERENCE_STORAGE_KEY,
    'auto'
  );
  const [currentLanguage, setCurrentLanguage] = useState<string>(DEFAULT_LANGUAGE);
  const [loadedTranslations, setLoadedTranslations] = useState<Translations>(translationsMap[DEFAULT_LANGUAGE]);

  useEffect(() => {
    let resolvedLang = DEFAULT_LANGUAGE;
    if (languageSetting === 'auto') {
      const browserLang = navigator.language.split('-')[0]; // Get base language e.g., 'en' from 'en-US'
      if (SUPPORTED_LANGUAGES.includes(browserLang) && translationsMap[browserLang]) {
        resolvedLang = browserLang;
      }
    } else if (SUPPORTED_LANGUAGES.includes(languageSetting) && translationsMap[languageSetting]) {
      resolvedLang = languageSetting;
    }

    setCurrentLanguage(resolvedLang);
    setLoadedTranslations(translationsMap[resolvedLang] || translationsMap[DEFAULT_LANGUAGE]);
  }, [languageSetting]);

  const setLanguage = useCallback((languageCode: string | 'auto') => {
    setLanguageSettingStored(languageCode);
  }, [setLanguageSettingStored]);

  const t = useCallback((key: string, replacements?: Record<string, string | number>): string => {
    let translation = loadedTranslations[key] || key; // Fallback to key if not found
    if (replacements) {
      Object.entries(replacements).forEach(([placeholder, value]) => {
        translation = translation.replace(`{${placeholder}}`, String(value));
      });
    }
    return translation;
  }, [loadedTranslations]);

  return (
    <LanguageContext.Provider value={{ language: currentLanguage, setLanguage, t, languageSetting }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
