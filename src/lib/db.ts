// Dexie (IndexedDB) setup — all data stays on-device (SPEC §4).
// Milestone 1 only needs Settings persistence, but the schema is defined for
// the data models that later milestones use (vocab progress, recordings), so
// adding features means writing rows, not migrating the schema each time.

import Dexie, { type Table } from 'dexie';
import type { Recording, Settings, VocabProgress } from '../content/types';
import { addDays } from './date';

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

/** Small key-value rows for app stats (streaks, etc.). */
export interface MetaRow {
  id: string;
  [key: string]: unknown;
}

export interface StreakRow extends MetaRow {
  id: string;
  current: number;
  longest: number;
  lastDate: string; // YYYY-MM-DD
}

export const VOCAB_STREAK_KEY = 'vocabStreak';

/** Per-question self-assessment for interview prep (SPEC §10). */
export type InterviewStatusValue = 'need-work' | 'got-it';
export interface InterviewStatus {
  questionId: string;
  status: InterviewStatusValue;
  updatedAt: string;
}

export class SpotlightDB extends Dexie {
  settings!: Table<StoredSettings, string>;
  vocabProgress!: Table<VocabProgress, string>;
  recordings!: Table<Recording, string>;
  favorites!: Table<Favorite, string>;
  meta!: Table<MetaRow, string>;
  interviewStatus!: Table<InterviewStatus, string>;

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
    this.version(3).stores({
      meta: 'id',
    });
    this.version(4).stores({
      interviewStatus: 'questionId, status',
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

/** Save a word's review progress (SM-2 result). */
export async function saveProgress(progress: VocabProgress): Promise<void> {
  await db.vocabProgress.put(progress);
}

/**
 * Record that the user practiced today and return the updated streak. Counts a
 * day once; advances the streak if yesterday was practiced, resets otherwise.
 */
export async function recordPracticeDay(today: string): Promise<StreakRow> {
  const row = (await db.meta.get(VOCAB_STREAK_KEY)) as StreakRow | undefined;
  if (!row) {
    const fresh: StreakRow = {
      id: VOCAB_STREAK_KEY,
      current: 1,
      longest: 1,
      lastDate: today,
    };
    await db.meta.put(fresh);
    return fresh;
  }
  if (row.lastDate === today) return row; // already counted
  const current = row.lastDate === addDays(today, -1) ? row.current + 1 : 1;
  const updated: StreakRow = {
    id: VOCAB_STREAK_KEY,
    current,
    longest: Math.max(row.longest, current),
    lastDate: today,
  };
  await db.meta.put(updated);
  return updated;
}

/** Save a weekly talk recording (audio blob + transcript) to IndexedDB. */
export async function saveRecording(rec: Recording): Promise<void> {
  await db.recordings.put(rec);
}

/** All recordings, newest first. */
export async function getRecordings(): Promise<Recording[]> {
  const all = await db.recordings.toArray();
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteRecording(id: string): Promise<void> {
  await db.recordings.delete(id);
}

/** Set or clear (pass null) the self-assessment for an interview question. */
export async function setInterviewStatus(
  questionId: string,
  status: InterviewStatusValue | null,
): Promise<void> {
  if (status === null) {
    await db.interviewStatus.delete(questionId);
  } else {
    await db.interviewStatus.put({
      questionId,
      status,
      updatedAt: new Date().toISOString(),
    });
  }
}
