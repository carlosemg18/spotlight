// Dexie (IndexedDB) setup — all data stays on-device (SPEC §4).
// Milestone 1 only needs Settings persistence, but the schema is defined for
// the data models that later milestones use (vocab progress, recordings), so
// adding features means writing rows, not migrating the schema each time.

import Dexie, { type Table } from 'dexie';
import type { Recording, Settings, VocabProgress } from '../content/types';

/** Settings is a single row; Dexie needs a primary key, so we pin one id. */
export const SETTINGS_KEY = 'app';
export interface StoredSettings extends Settings {
  id: string;
}

export const DEFAULT_SETTINGS: Settings = {
  textScale: 1,
  highContrast: false,
  ttsVoiceURI: undefined,
  ttsRate: 0.95,
  aiEnabled: false,
};

/** A favorited vocab word (browse UX, SPEC §8). */
export interface Favorite {
  wordId: string;
  addedAt: string; // ISO timestamp
}

export class SpotlightDB extends Dexie {
  settings!: Table<StoredSettings, string>;
  vocabProgress!: Table<VocabProgress, string>;
  recordings!: Table<Recording, string>;
  favorites!: Table<Favorite, string>;

  constructor() {
    super('spotlight');
    this.version(1).stores({
      // Only indexed fields are listed; the full object is still stored.
      settings: 'id',
      vocabProgress: 'wordId, dueDate',
      recordings: 'id, date',
    });
    this.version(2).stores({
      favorites: 'wordId, addedAt',
    });
  }
}

export const db = new SpotlightDB();

/** Load persisted settings, falling back to (and seeding) the defaults. */
export async function loadSettings(): Promise<Settings> {
  try {
    const row = await db.settings.get(SETTINGS_KEY);
    if (row) {
      const { id: _id, ...rest } = row;
      // Merge over defaults so new settings keys are filled in for old data.
      return { ...DEFAULT_SETTINGS, ...rest };
    }
  } catch (err) {
    // IndexedDB can be unavailable (e.g. private mode). Degrade to defaults so
    // the app still works fully offline.
    console.warn('[db] Could not read settings; using defaults.', err);
  }
  return { ...DEFAULT_SETTINGS };
}

/** Persist settings. Safe to call often; failures are non-fatal. */
export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await db.settings.put({ id: SETTINGS_KEY, ...settings });
  } catch (err) {
    console.warn('[db] Could not save settings.', err);
  }
}
