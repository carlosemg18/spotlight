// SM-2 spaced repetition (SPEC §9) plus the daily-session builder.

import type { VocabProgress, VocabWord } from '../content/types';
import { addDays, todayISO } from './date';

/** Grading buttons map to SM-2 quality scores. Again/Hard/Good/Easy. */
export type Grade = 0 | 1 | 2 | 3;
const QUALITY: Record<Grade, number> = { 0: 0, 1: 3, 2: 4, 3: 5 };

const START_EASE = 2.5;
const MIN_EASE = 1.3;

export const GRADES: { grade: Grade; label: string; hint: string }[] = [
  { grade: 0, label: 'Again', hint: 'I forgot' },
  { grade: 1, label: 'Hard', hint: 'A struggle' },
  { grade: 2, label: 'Good', hint: 'I knew it' },
  { grade: 3, label: 'Easy', hint: 'Too easy' },
];

/** Fresh progress for a word never seen before — due immediately. */
export function createProgress(
  wordId: string,
  today: string = todayISO(),
): VocabProgress {
  return {
    wordId,
    ease: START_EASE,
    intervalDays: 0,
    repetitions: 0,
    dueDate: today,
  };
}

/** Apply a grade to a word's progress and schedule the next review (SM-2). */
export function review(
  p: VocabProgress,
  grade: Grade,
  today: string = todayISO(),
): VocabProgress {
  const q = QUALITY[grade];
  let { ease, intervalDays, repetitions } = p;

  if (q < 3) {
    // Lapse: relearn from a short interval.
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * ease);
    repetitions += 1;
  }

  ease = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (ease < MIN_EASE) ease = MIN_EASE;

  return {
    wordId: p.wordId,
    ease,
    intervalDays,
    repetitions,
    dueDate: addDays(today, intervalDays),
    lastGrade: grade,
  };
}

/** A word is "mastered" once it sticks across several reviews. */
export function isMastered(p: VocabProgress): boolean {
  return p.repetitions >= 3 && p.intervalDays >= 21;
}

// ---------------------------------------------------------------------------
// Daily session
// ---------------------------------------------------------------------------

export type ActivityType =
  | 'flashcard'
  | 'definition-match'
  | 'reverse-match'
  | 'fill-blank';

export interface SessionCard {
  word: VocabWord;
  progress: VocabProgress;
  activity: ActivityType;
  isNew: boolean;
}

const DEFAULT_SESSION_SIZE = 12;
// Review words rotate through these; new words always start as a flashcard.
const ROTATION: ActivityType[] = [
  'definition-match',
  'reverse-match',
  'fill-blank',
  'flashcard',
];

/**
 * Build a daily session: words due for review first, then new words, capped at
 * `size`. Each card gets a rotating activity; brand-new words are introduced as
 * a flashcard so the user learns before being tested.
 */
export function buildSession(
  words: VocabWord[],
  progress: VocabProgress[],
  today: string = todayISO(),
  size: number = DEFAULT_SESSION_SIZE,
): SessionCard[] {
  const byId = new Map(progress.map((p) => [p.wordId, p]));

  const due = progress
    .filter((p) => p.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .map((p) => words.find((w) => w.id === p.wordId))
    .filter((w): w is VocabWord => Boolean(w));

  const fresh = words.filter((w) => !byId.has(w.id));

  const chosen = [...due, ...fresh].slice(0, size);

  let rot = 0;
  return chosen.map((word) => {
    const existing = byId.get(word.id);
    const isNew = !existing;
    let activity: ActivityType;
    if (isNew) {
      activity = 'flashcard';
    } else {
      activity = ROTATION[rot % ROTATION.length];
      rot += 1;
      // Fall back if a fill-blank can't be built for this word.
      if (activity === 'fill-blank' && !makeBlank(word)) {
        activity = 'definition-match';
      }
    }
    return {
      word,
      progress: existing ?? createProgress(word.id, today),
      activity,
      isNew,
    };
  });
}

/** Pick `n` random words other than `excludeId` (for multiple-choice options). */
export function pickDistractors(
  all: VocabWord[],
  excludeId: string,
  n: number,
): VocabWord[] {
  const pool = all.filter((w) => w.id !== excludeId);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

/** Shuffle a copy of an array (Fisher–Yates). */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Turn one of a word's examples into a fill-the-blank, hiding the term.
 * Returns null if no example contains the term verbatim.
 */
export function makeBlank(
  word: VocabWord,
): { sentence: string; answer: string } | null {
  const term = word.term;
  const re = new RegExp(escapeRegExp(term), 'i');
  for (const ex of word.examples) {
    if (re.test(ex)) {
      return { sentence: ex.replace(re, '_____'), answer: term };
    }
  }
  return null;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
