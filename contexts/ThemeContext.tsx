
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { THEME_STORAGE_KEY } from '../constants';

interface ThemeContextType {
  isDayMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDayModeStored, setIsDayModeStored] = useLocalStorage<boolean>(THEME_STORAGE_KEY, false);
  const [isDayMode, setIsDayMode] = useState<boolean>(isDayModeStored);

  useEffect(() => {
    setIsDayMode(isDayModeStored);
  }, [isDayModeStored]);

  useEffect(() => {
    if (isDayMode) {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [isDayMode]);

  const toggleTheme = () => {
    setIsDayModeStored(prev => !prev);
  };

  return (
    <ThemeContext.Provider value={{ isDayMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
