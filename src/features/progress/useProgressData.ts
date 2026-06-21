import { useLiveQuery } from 'dexie-react-hooks';
import { VOCAB, VOCAB_CATEGORIES } from '../../content';
import { db, VOCAB_STREAK_KEY, type StreakRow } from '../../lib/db';
import { addDays, todayISO, toISODate } from '../../lib/date';
import { isMastered } from '../../lib/srs';
import type { Recording } from '../../content/types';

export interface DayBucket {
  iso: string;
  label: string; // weekday short
  count: number;
}

export interface CategoryMastery {
  label: string;
  mastered: number;
  total: number;
}

export function useProgressData() {
  const progress = useLiveQuery(() => db.vocabProgress.toArray(), [], []);
  const streak = useLiveQuery(
    () => db.meta.get(VOCAB_STREAK_KEY) as Promise<StreakRow | undefined>,
    [],
    undefined,
  );
  const recordings = useLiveQuery(() => db.recordings.toArray(), [], []);

  const today = todayISO();

  const masteredIds = new Set(
    progress.filter(isMastered).map((p) => p.wordId),
  );
  const reviewsDone = progress.reduce((s, p) => s + p.repetitions, 0);

  // Reviews due over the next 7 days (overdue folded into "today").
  const next7: DayBucket[] = Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(today, i);
    const label =
      i === 0
        ? 'Today'
        : new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
            weekday: 'short',
          });
    const count = progress.filter((p) =>
      i === 0 ? p.dueDate <= iso : p.dueDate === iso,
    ).length;
    return { iso, label, count };
  });

  // Mastery per category.
  const byCategory: CategoryMastery[] = VOCAB_CATEGORIES.map((c) => {
    const inCat = VOCAB.filter((w) => w.category.includes(c.id));
    const mastered = inCat.filter((w) => masteredIds.has(w.id)).length;
    return { label: c.label, mastered, total: inCat.length };
  });

  const sortedRecordings: Recording[] = [...recordings].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  return {
    streak: streak?.current ?? 0,
    longestStreak: streak?.longest ?? 0,
    masteredCount: masteredIds.size,
    wordsStarted: progress.length,
    totalWords: VOCAB.length,
    reviewsDone,
    next7,
    byCategory,
    recordings: sortedRecordings,
    todayLabel: toISODate(new Date()),
  };
}
