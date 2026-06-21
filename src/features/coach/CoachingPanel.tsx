import { useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { getCoaching, type Coaching } from '../../lib/ai';

interface CoachingPanelProps {
  /** The prompt/topic/question being answered. */
  prompt: string;
  /** Returns the latest transcript text at click time. */
  getTranscript: () => string;
}

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'done'; data: Coaching };

/**
 * Optional AI coaching (SPEC §15). Calls the serverless proxy; on any failure
 * (no key, offline, bad response) it shows the offline self-review checklist
 * instead — the feature is purely additive.
 */
export function CoachingPanel({ prompt, getTranscript }: CoachingPanelProps) {
  const [state, setState] = useState<State>({ kind: 'idle' });

  const run = async () => {
    const transcript = getTranscript().trim();
    if (!transcript) {
      setState({ kind: 'error' });
      return;
    }
    setState({ kind: 'loading' });
    try {
      const data = await getCoaching(prompt, transcript);
      setState({ kind: 'done', data });
    } catch {
      setState({ kind: 'error' });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        onClick={run}
        disabled={state.kind === 'loading'}
        variant="secondary"
      >
        {state.kind === 'loading' ? 'Coaching…' : '✨ Get AI coaching'}
      </Button>

      {state.kind === 'error' && (
        <Card>
          <p role="alert" className="text-body text-text">
            Couldn't reach the AI coach right now. No problem — use the self-review
            below.
          </p>
          <SelfReview />
        </Card>
      )}

      {state.kind === 'done' && <CoachingFeedback data={state.data} />}
    </div>
  );
}

function CoachingFeedback({ data }: { data: Coaching }) {
  return (
    <Card spotlight>
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full border-2 border-gold text-h3 font-bold text-gold">
          {data.score}
        </div>
        <h3 className="text-h3 text-text">AI coaching</h3>
      </div>

      <dl className="mt-4 flex flex-col gap-3">
        <Section label="Strengths" value={data.strengths} accent="teal" />
        <Section label="Fluency" value={data.fluency} />
        <Section label="Clarity" value={data.clarity} />
        <Section label="Delivery tip" value={data.delivery_tip} accent="gold" />
        <Section label="Confidence" value={data.confidence} accent="teal" />
      </dl>

      {data.fillers.length > 0 && (
        <div className="mt-4">
          <p className="text-caption font-bold uppercase tracking-wide text-coral">
            Filler words
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {data.fillers.map((f, i) => (
              <li
                key={i}
                className="rounded-full border-2 border-coral px-3 py-1 text-caption text-text"
              >
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.upgrades.length > 0 && (
        <div className="mt-4">
          <p className="text-caption font-bold uppercase tracking-wide text-gold">
            Say it richer
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {data.upgrades.map((u, i) => (
              <li
                key={i}
                className="rounded-xl border-2 border-border bg-surface-2 p-3 text-body"
              >
                <span className="text-text-muted line-through">{u.from}</span>
                <span aria-hidden="true" className="px-2 text-gold">
                  →
                </span>
                <span className="text-text">{u.to}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function Section({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: 'teal' | 'gold';
}) {
  const color =
    accent === 'teal' ? 'text-teal' : accent === 'gold' ? 'text-gold' : 'text-text-muted';
  return (
    <div>
      <dt className={`text-caption font-bold uppercase tracking-wide ${color}`}>
        {label}
      </dt>
      <dd className="mt-1 text-body text-text">{value}</dd>
    </div>
  );
}

const CHECKS = [
  'Did your point land in the first sentence?',
  'Where did you hesitate?',
  'Did you use filler words you could drop?',
  'Did you pause on purpose anywhere?',
];

/** Offline fallback — the same reflective checklist used for the weekly talk. */
export function SelfReview() {
  return (
    <ul className="mt-3 flex flex-col gap-2">
      {CHECKS.map((c) => (
        <li key={c} className="flex gap-2 text-body text-text">
          <span aria-hidden="true" className="text-gold">
            ◆
          </span>
          <span>{c}</span>
        </li>
      ))}
    </ul>
  );
}
