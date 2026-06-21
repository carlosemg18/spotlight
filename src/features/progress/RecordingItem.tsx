import { useEffect, useMemo, useState } from 'react';
import { Card } from '../../components/Card';
import { deleteRecording } from '../../lib/db';
import type { Recording } from '../../content/types';

export function RecordingItem({ rec }: { rec: Recording }) {
  const url = useMemo(() => URL.createObjectURL(rec.audioBlob), [rec.audioBlob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const [showTranscript, setShowTranscript] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dateLabel = new Date(`${rec.date}T00:00:00`).toLocaleDateString(
    undefined,
    { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' },
  );

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption font-bold uppercase tracking-wide text-gold">
          {dateLabel}
        </p>
        {typeof rec.score === 'number' && (
          <span className="rounded-full border-2 border-teal px-3 py-1 text-caption font-bold text-teal">
            Score {rec.score}
          </span>
        )}
      </div>

      <p className="mt-2 text-body text-text">{rec.topic}</p>

      <audio
        controls
        src={url}
        className="mt-3 w-full"
        aria-label={`Recording from ${dateLabel}`}
      />

      {rec.transcript && (
        <div className="mt-3">
          {showTranscript ? (
            <div className="rounded-xl border-2 border-border bg-surface-2 p-3">
              <p className="text-body text-text">{rec.transcript}</p>
              <button
                type="button"
                onClick={() => setShowTranscript(false)}
                className="mt-2 inline-flex min-h-tap items-center text-body font-bold text-text-muted hover:text-text"
              >
                Hide transcript
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowTranscript(true)}
              className="inline-flex min-h-tap items-center rounded-xl border-2 border-border bg-surface-2 px-4 text-body font-bold text-text"
            >
              Show transcript
            </button>
          )}
        </div>
      )}

      <div className="mt-3">
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-body text-text">Delete this recording?</span>
            <button
              type="button"
              onClick={() => deleteRecording(rec.id)}
              className="min-h-tap rounded-xl border-2 border-coral bg-coral px-4 font-bold text-bg"
            >
              Yes, delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-tap rounded-xl border-2 border-border bg-surface-2 px-4 font-bold text-text"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex min-h-tap items-center text-body font-bold text-text-muted hover:text-coral"
          >
            Delete
          </button>
        )}
      </div>
    </Card>
  );
}
