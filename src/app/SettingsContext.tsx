import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Settings } from '../content/types';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../lib/db';

/** Root font-size in px at 1.0× text scale (SPEC §2: base 20px). */
const BASE_FONT_PX = 20;

interface SettingsContextValue {
  settings: Settings;
  /** Merge a partial update; persists to IndexedDB. */
  updateSettings: (patch: Partial<Settings>) => void;
  /** False until settings have been read from IndexedDB. */
  ready: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

/** Apply visual settings to the document root so they affect the whole UI. */
function applyToDocument(settings: Settings) {
  const root = document.documentElement;
  // Scaling the root font-size scales every rem-based size in the app.
  root.style.fontSize = `${BASE_FONT_PX * settings.textScale}px`;
  root.classList.toggle('hc', settings.highContrast);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  // Load persisted settings once on mount.
  useEffect(() => {
    let cancelled = false;
    loadSettings().then((loaded) => {
      if (cancelled) return;
      setSettings(loaded);
      applyToDocument(loaded);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the document in sync whenever settings change after load.
  useEffect(() => {
    if (ready) applyToDocument(settings);
  }, [settings, ready]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ settings, updateSettings, ready }),
    [settings, updateSettings, ready],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within <SettingsProvider>');
  }
  return ctx;
}
