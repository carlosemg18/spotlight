import { useMemo, useState } from 'react';
import { VOCAB, VOCAB_CATEGORIES } from '../../content';
import type { VocabCategory } from '../../content/types';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { VocabCard } from './VocabCard';
import { useFavorites } from './useFavorites';
import { useVocabStats } from './useVocabStats';
import { PracticeSession } from './practice/PracticeSession';

type Filter = VocabCategory | 'all' | 'favorites';

export function VocabScreen() {
  const { favoriteIds, count, toggle } = useFavorites();
  const stats = useVocabStats();
  const [mode, setMode] = useState<'browse' | 'practice'>('browse');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOCAB.filter((w) => {
      if (filter === 'favorites' && !favoriteIds.has(w.id)) return false;
      if (
        filter !== 'all' &&
        filter !== 'favorites' &&
        !w.category.includes(filter)
      )
        return false;
      if (!q) return true;
      return (
        w.term.toLowerCase().includes(q) ||
        w.definition.toLowerCase().includes(q) ||
        w.examples.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [query, filter, favoriteIds]);

  const chips: { id: Filter; label: string; icon?: string }[] = [
    { id: 'all', label: 'All' },
    ...VOCAB_CATEGORIES.map((c) => ({ id: c.id as Filter, label: c.label, icon: c.icon })),
    { id: 'favorites', label: `★ Favorites${count ? ` (${count})` : ''}` },
  ];

  // Hooks are all above this point; safe to branch now.
  if (mode === 'practice') {
    return <PracticeSession onExit={() => setMode('browse')} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-h2 text-text">Vocabulary</h2>
        <p className="mt-1 text-body text-text-muted">
          Browse words and hear how to say them. Tap a speaker to listen.
        </p>
      </div>

      {/* Daily practice dashboard */}
      <Card spotlight>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-h3 text-text">Daily practice</h3>
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-gold px-3 py-1 text-caption font-bold text-gold">
            🔥 {stats.streak}-day streak
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border-2 border-border bg-surface-2 p-2">
            <dt className="text-caption text-text-muted">Due</dt>
            <dd className="text-h3 text-text">{stats.dueCount}</dd>
          </div>
          <div className="rounded-xl border-2 border-border bg-surface-2 p-2">
            <dt className="text-caption text-text-muted">New</dt>
            <dd className="text-h3 text-text">{stats.newCount}</dd>
          </div>
          <div className="rounded-xl border-2 border-border bg-surface-2 p-2">
            <dt className="text-caption text-text-muted">Mastered</dt>
            <dd className="text-h3 text-teal">{stats.masteredCount}</dd>
          </div>
        </dl>
        <div className="mt-4">
          <Button onClick={() => setMode('practice')} block>
            {stats.available > 0
              ? `Start practice (${Math.min(stats.available, 12)} words)`
              : 'Review again'}
          </Button>
        </div>
      </Card>

      {/* Search */}
      <div>
        <label htmlFor="vocab-search" className="block text-body font-bold text-text">
          Search words
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="vocab-search"
            type="search"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. roll out, baseline…"
            className="min-h-tap w-full rounded-xl border-2 border-border bg-surface-2 px-4 text-body text-text placeholder:text-text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="inline-flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-xl border-2 border-border bg-surface-2 px-4 text-body font-bold text-text"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category filter */}
      <div
        role="group"
        aria-label="Filter by category"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {chips.map((chip) => {
          const active = filter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              aria-pressed={active}
              className={`inline-flex min-h-tap shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 text-body font-bold transition-colors ${
                active
                  ? 'border-gold bg-gold text-bg'
                  : 'border-border bg-surface-2 text-text'
              }`}
            >
              {chip.icon && <span aria-hidden="true">{chip.icon}</span>}
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="text-caption text-text-muted">
        {results.length} word{results.length === 1 ? '' : 's'}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border-2 border-border bg-surface p-6 text-center">
          <p className="text-body text-text">No words match your filters.</p>
          <p className="mt-1 text-caption text-text-muted">
            Try clearing the search or choosing “All”.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {results.map((word) => (
            <VocabCard
              key={word.id}
              word={word}
              isFavorite={favoriteIds.has(word.id)}
              onToggleFavorite={toggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}
