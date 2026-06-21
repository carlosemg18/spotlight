import { useLiveQuery } from 'dexie-react-hooks';
import { VOCAB } from '../../content';
import { db, VOCAB_STREAK_KEY, type StreakRow } from '../../lib/db';
import { todayISO } from '../../lib/date';
import { isMastered } from '../../lib/srs';

/** Live vocab practice stats for the dashboard card. */
export function useVocabStats() {
  const progress = useLiveQuery(() => db.vocabProgress.toArray(), [], []);
  const streak = useLiveQuery(
    () => db.meta.get(VOCAB_STREAK_KEY) as Promise<StreakRow | undefined>,
    [],
    undefined,
  );

  const today = todayISO();
  const reviewed = new Set(progress.map((p) => p.wordId));
  const dueCount = progress.filter((p) => p.dueDate <= today).length;
  const newCount = VOCAB.filter((w) => !reviewed.has(w.id)).length;
  const masteredCount = progress.filter(isMastered).length;

  return {
    dueCount,
    newCount,
    masteredCount,
    totalWords: VOCAB.length,
    streak: streak?.current ?? 0,
    longestStreak: streak?.longest ?? 0,
    // Words available to practice right now.
    available: dueCount + newCount,
  };
}
