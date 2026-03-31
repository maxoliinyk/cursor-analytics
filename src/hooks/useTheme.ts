import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { ThemePreference, ResolvedTheme } from '../types';

const STORAGE_KEY = 'theme-preference';

function getStoredPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark' || v === 'auto') return v;
  } catch (error) {
    void error;
  }
  return 'auto';
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

let systemThemeListeners: Array<() => void> = [];
let currentSystemTheme: ResolvedTheme = getSystemTheme();

if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', (e) => {
    currentSystemTheme = e.matches ? 'dark' : 'light';
    systemThemeListeners.forEach((fn) => fn());
  });
}

function subscribeSystemTheme(callback: () => void) {
  systemThemeListeners.push(callback);
  return () => {
    systemThemeListeners = systemThemeListeners.filter((fn) => fn !== callback);
  };
}

function getSystemThemeSnapshot(): ResolvedTheme {
  return currentSystemTheme;
}

export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(getStoredPreference);
  const systemTheme = useSyncExternalStore(subscribeSystemTheme, getSystemThemeSnapshot);

  const resolved: ResolvedTheme = useMemo(
    () => (preference === 'auto' ? systemTheme : preference),
    [preference, systemTheme]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (resolved === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolved]);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch (error) {
      void error;
    }
  }, []);

  return { preference, resolved, setPreference };
}
