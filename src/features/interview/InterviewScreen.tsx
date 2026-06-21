import { useMemo, useState } from 'react';
import { INTERVIEW, INTERVIEW_CATEGORIES } from '../../content';
import type { InterviewCategory } from '../../content/types';
import { QuestionCard } from './QuestionCard';
import { useInterviewStatus } from './useInterviewStatus';

type CatFilter = InterviewCategory | 'all';
type StatusFilter = 'all' | 'need-work' | 'got-it';

export function InterviewScreen() {
  const { statusOf, needWorkCount, gotItCount, set } = useInterviewStatus();
  const [cat, setCat] = useState<CatFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const results = useMemo(() => {
    return INTERVIEW.filter((q) => {
      if (cat !== 'all' && q.category !== cat) return false;
      if (statusFilter !== 'all' && statusOf(q.id) !== statusFilter) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, statusFilter, needWorkCount, gotItCount]);

  const catChips: { id: CatFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...INTERVIEW_CATEGORIES.map((c) => ({ id: c.id as CatFilter, label: c.label })),
  ];
  const statusChips: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'Any status' },
    { id: 'need-work', label: `Need work${needWorkCount ? ` (${needWorkCount})` : ''}` },
    { id: 'got-it', label: `Got it${gotItCount ? ` (${gotItCount})` : ''}` },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-h2 text-text">Interview prep</h2>
        <p className="mt-1 text-body text-text-muted">
          Practice answering out loud. Mark weak spots and come back to them.
        </p>
      </div>

      {/* Category filter */}
      <div
        role="group"
        aria-label="Filter by category"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {catChips.map((chip) => {
          const active = cat === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCat(chip.id)}
              aria-pressed={active}
              className={`inline-flex min-h-tap shrink-0 items-center whitespace-nowrap rounded-full border-2 px-4 text-body font-bold transition-colors ${
                active ? 'border-gold bg-gold text-bg' : 'border-border bg-surface-2 text-text'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Status filter */}
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {statusChips.map((chip) => {
          const active = statusFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              aria-pressed={active}
              className={`inline-flex min-h-tap items-center rounded-full border-2 px-4 text-body font-bold transition-colors ${
                active ? 'border-gold bg-gold text-bg' : 'border-border bg-surface-2 text-text'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="text-caption text-text-muted">
        {results.length} question{results.length === 1 ? '' : 's'}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border-2 border-border bg-surface p-6 text-center">
          <p className="text-body text-text">No questions match these filters.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {results.map((q) => (
            <QuestionCard
              key={q.id}
              q={q}
              status={statusOf(q.id)}
              onSetStatus={set}
            />
          ))}
        </div>
      )}
    </div>
  );
}
