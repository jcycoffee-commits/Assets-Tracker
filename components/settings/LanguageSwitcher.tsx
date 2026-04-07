
import React, { ChangeEvent } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Select } from '../ui/Select';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '../../constants';

interface LanguageOption {
  value: string;
  label: string;
}

export const LanguageSwitcher: React.FC = () => {
  const { languageSetting, setLanguage, t } = useLanguage();

  const languageOptions: LanguageOption[] = [
    { value: 'auto', label: t('settingsLanguageAuto') }
  ];

  SUPPORTED_LANGUAGES.forEach(langCode => {
    // Potentially, fetch native language names in the future
    // For now, using keys from en.json or simple names
    let label = t(`settingsLanguage${langCode.charAt(0).toUpperCase() + langCode.slice(1)}`, {}); // e.g., settingsLanguageEnglish
    if (label === `settingsLanguage${langCode.charAt(0).toUpperCase() + langCode.slice(1)}`) { // Fallback if specific key not found
        label = langCode === 'en' ? 'English' : langCode.toUpperCase(); // Basic fallback
    }
    languageOptions.push({ value: langCode, label });
  });
  
  const handleLanguageChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setLanguage(event.target.value);
  };

  return (
    <Select
      id="languageSelect"
      label={t('settingsLanguage')}
      value={languageSetting}
      onChange={handleLanguageChange}
      options={languageOptions}
      wrapperClassName="my-2"
    />
  );
};
