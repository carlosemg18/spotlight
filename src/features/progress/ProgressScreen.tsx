import { Card } from '../../components/Card';
import { RecordingItem } from './RecordingItem';
import { useProgressData } from './useProgressData';

export function ProgressScreen() {
  const data = useProgressData();
  const maxDue = Math.max(1, ...data.next7.map((d) => d.count));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-h2 text-text">Progress</h2>
        <p className="mt-1 text-body text-text-muted">
          Your streak, what you've mastered, and every weekly talk you've saved.
        </p>
      </div>

      {/* Headline stats */}
      <dl className="grid grid-cols-2 gap-3">
        <Stat label="Day streak" value={`🔥 ${data.streak}`} />
        <Stat label="Longest streak" value={`${data.longestStreak}`} />
        <Stat label="Words mastered" value={`${data.masteredCount}`} accent />
        <Stat label="Reviews done" value={`${data.reviewsDone}`} />
      </dl>

      {/* Reviews due — next 7 days */}
      <Card>
        <h3 className="text-h3 text-text">Reviews coming up</h3>
        <p className="mt-1 text-caption text-text-muted">
          Words due to review over the next week.
        </p>
        {/* Bar labels use stable px sizes (chart chrome) so all 7 columns fit a
            narrow phone even at 1.5× text. */}
        <div
          className="mt-4 flex items-end justify-between gap-1"
          style={{ height: '140px' }}
          role="img"
          aria-label={`Reviews due: ${data.next7
            .map((d) => `${d.label} ${d.count}`)
            .join(', ')}`}
        >
          {data.next7.map((d) => (
            <div
              key={d.iso}
              className="flex min-w-0 flex-1 flex-col items-center gap-1"
            >
              <span aria-hidden="true" className="text-[12px] font-bold text-text">
                {d.count}
              </span>
              <div
                aria-hidden="true"
                className="w-full rounded-t bg-gold"
                style={{
                  height: `${Math.max((d.count / maxDue) * 96, d.count > 0 ? 8 : 3)}px`,
                  opacity: d.count > 0 ? 1 : 0.3,
                }}
              />
              <span
                aria-hidden="true"
                className="max-w-full truncate text-[11px] text-text-muted"
              >
                {d.label}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Mastery by category */}
      <Card>
        <h3 className="text-h3 text-text">Mastery by category</h3>
        <ul className="mt-4 flex flex-col gap-3">
          {data.byCategory.map((c) => {
            const pct = c.total ? Math.round((c.mastered / c.total) * 100) : 0;
            return (
              <li key={c.label}>
                <div className="flex items-center justify-between text-body text-text">
                  <span>{c.label}</span>
                  <span className="font-bold">
                    {c.mastered}
                    <span className="text-text-muted"> / {c.total}</span>
                  </span>
                </div>
                <div
                  className="mt-1 h-3 overflow-hidden rounded-full bg-surface-2"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${c.label}: ${c.mastered} of ${c.total} mastered`}
                >
                  <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Recordings timeline */}
      <div>
        <h3 className="text-h3 text-text">Weekly talks</h3>
        {data.recordings.length === 0 ? (
          <div className="mt-3 rounded-2xl border-2 border-border bg-surface p-6 text-center">
            <p className="text-body text-text">No talks saved yet.</p>
            <p className="mt-1 text-caption text-text-muted">
              Record your first 2-minute talk from the Speak tab.
            </p>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-4">
            {data.recordings.map((rec) => (
              <RecordingItem key={rec.id} rec={rec} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border-2 border-border bg-surface p-4">
      <dt className="text-caption text-text-muted">{label}</dt>
      <dd className={`mt-1 text-h2 ${accent ? 'text-teal' : 'text-text'}`}>
        {value}
      </dd>
    </div>
  );
}
