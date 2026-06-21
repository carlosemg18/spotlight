import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';

/**
 * Reactive set of favorited word ids, plus a toggle. Backed by IndexedDB so
 * favorites persist across reloads and update live across the UI.
 */
export function useFavorites() {
  const favorites = useLiveQuery(() => db.favorites.toArray(), [], []);
  const ids = new Set(favorites.map((f) => f.wordId));

  const toggle = async (wordId: string) => {
    const existing = await db.favorites.get(wordId);
    if (existing) {
      await db.favorites.delete(wordId);
    } else {
      await db.favorites.put({ wordId, addedAt: new Date().toISOString() });
    }
  };

  return { favoriteIds: ids, count: ids.size, toggle };
}
