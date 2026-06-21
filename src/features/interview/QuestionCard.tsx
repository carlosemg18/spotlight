import { useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TTSButton } from '../../components/TTSButton';
import { interviewCategoryLabel } from '../../content';
import type { InterviewQuestion } from '../../content/types';
import type { InterviewStatusValue } from '../../lib/db';
import { AnswerPad } from '../speak/AnswerPad';

interface QuestionCardProps {
  q: InterviewQuestion;
  status: InterviewStatusValue | undefined;
  onSetStatus: (id: string, status: InterviewStatusValue) => void;
}

export function QuestionCard({ q, status, onSetStatus }: QuestionCardProps) {
  const [practicing, setPracticing] = useState(false);
  const [showTips, setShowTips] = useState(false);

  return (
    <Card spotlight={practicing}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border-2 border-border px-3 py-1 text-caption text-text-muted">
          {interviewCategoryLabel(q.category)}
        </span>
        {status === 'need-work' && (
          <span className="rounded-full border-2 border-coral px-3 py-1 text-caption font-bold text-coral">
            Need work
          </span>
        )}
        {status === 'got-it' && (
          <span className="rounded-full border-2 border-teal px-3 py-1 text-caption font-bold text-teal">
            Got it
          </span>
        )}
      </div>

      <h3 className="mt-3 text-h3 text-text">{q.question}</h3>

      <div className="mt-3">
        <TTSButton
          text={q.question}
          label="Read question"
          describe="the question"
          variant="ghost"
        />
      </div>

      <div className="mt-4 rounded-xl border-l-4 border-gold bg-surface-2 p-3">
        <p className="text-caption font-bold uppercase tracking-wide text-gold">
          What they're really evaluating
        </p>
        <p className="mt-1 text-body text-text">{q.evaluates}</p>
      </div>

      {q.tips && (
        <div className="mt-3">
          {showTips ? (
            <div className="rounded-xl border-2 border-border bg-surface-2 p-3">
              <p className="text-caption font-bold uppercase tracking-wide text-teal">
                Tips / STAR outline
              </p>
              <p className="mt-1 text-body text-text">{q.tips}</p>
              <button
                type="button"
                onClick={() => setShowTips(false)}
                className="mt-2 inline-flex min-h-tap items-center text-body font-bold text-text-muted hover:text-text"
              >
                Hide tips
              </button>
            </div>
          ) : (
            <Button variant="ghost" onClick={() => setShowTips(true)}>
              Show tips / STAR outline
            </Button>
          )}
        </div>
      )}

      {/* Practice out loud — reuses the speak-or-type answer pad (SPEC §10). */}
      <div className="mt-4">
        {practicing ? (
          <div className="rounded-xl border-2 border-gold bg-surface-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-body font-bold text-text">Answer out loud</p>
              <button
                type="button"
                onClick={() => setPracticing(false)}
                className="inline-flex min-h-tap items-center rounded-xl px-3 text-body font-bold text-text-muted hover:text-text"
              >
                Done
              </button>
            </div>
            <p className="mb-3 mt-1 text-caption text-text-muted">
              Aim for the structure above. Speak it — typing is a backup.
            </p>
            <AnswerPad coachPrompt={q.question} />
          </div>
        ) : (
          <Button onClick={() => setPracticing(true)} block>
            🎤 Practice out loud
          </Button>
        )}
      </div>

      {/* Self-assessment */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSetStatus(q.id, 'need-work')}
          aria-pressed={status === 'need-work'}
          className={`min-h-tap rounded-xl border-2 px-3 font-bold transition-colors ${
            status === 'need-work'
              ? 'border-coral bg-coral text-bg'
              : 'border-border bg-surface-2 text-text'
          }`}
        >
          Need work
        </button>
        <button
          type="button"
          onClick={() => onSetStatus(q.id, 'got-it')}
          aria-pressed={status === 'got-it'}
          className={`min-h-tap rounded-xl border-2 px-3 font-bold transition-colors ${
            status === 'got-it'
              ? 'border-teal bg-teal text-bg'
              : 'border-border bg-surface-2 text-text'
          }`}
        >
          Got it
        </button>
      </div>
    </Card>
  );
}
