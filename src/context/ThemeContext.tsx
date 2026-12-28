'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { useStoredState } from '@/hooks/useStoredState';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const DARK = '(prefers-color-scheme: dark)';
const isChoice = (v: unknown): v is Theme | null => v === 'light' || v === 'dark' || v === null;
const subscribeToSystem = (onChange: () => void) => {
  const query = window.matchMedia(DARK);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useStoredState<Theme | null>('daily-desk:theme', null, isChoice);
  const systemDark = useSyncExternalStore(subscribeToSystem, () => window.matchMedia(DARK).matches, () => false);
  const theme: Theme = choice ?? (systemDark ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setChoice(() => (theme === 'light' ? 'dark' : 'light'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
