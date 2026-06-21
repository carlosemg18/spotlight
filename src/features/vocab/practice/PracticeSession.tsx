import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { VOCAB } from '../../../content';
import { db, recordPracticeDay, saveProgress } from '../../../lib/db';
import { todayISO } from '../../../lib/date';
import {
  buildSession,
  GRADES,
  makeBlank,
  pickDistractors,
  review,
  shuffle,
  type Grade,
  type SessionCard,
} from '../../../lib/srs';
import { ChoiceActivity, type Choice } from './ChoiceActivity';
import { Flashcard } from './Flashcard';

interface PracticeSessionProps {
  onExit: () => void;
}

type Status = 'loading' | 'active' | 'empty' | 'done';

export function PracticeSession({ onExit }: PracticeSessionProps) {
  const today = todayISO();
  const [status, setStatus] = useState<Status>('loading');
  const [queue, setQueue] = useState<SessionCard[]>([]);
  const [pos, setPos] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [readyToGrade, setReadyToGrade] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);

  // Build the session once from a snapshot of progress.
  useEffect(() => {
    let active = true;
    db.vocabProgress.toArray().then((progress) => {
      if (!active) return;
      const session = buildSession(VOCAB, progress, today);
      setQueue(session);
      setStatus(session.length ? 'active' : 'empty');
    });
    return () => {
      active = false;
    };
  }, [today]);

  const card = queue[pos];

  // Stable multiple-choice options per card position.
  const choice = useMemo(() => {
    if (!card || card.activity === 'flashcard') return null;
    return buildChoices(card);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, card?.word.id, card?.activity]);

  const handleGrade = async (grade: Grade) => {
    if (!card) return;
    const updated = review(card.progress, grade, today);
    await saveProgress(updated);
    await recordPracticeDay(today);

    const nextCompleted = completed + 1;
    setCompleted(nextCompleted);
    if (lastCorrect) setCorrect((c) => c + 1);

    // "Again" → re-queue the word so it comes back this session.
    let nextQueue = queue;
    if (grade === 0) {
      nextQueue = [...queue, { ...card, progress: updated, isNew: false }];
      setQueue(nextQueue);
    }

    const nextPos = pos + 1;
    setReadyToGrade(false);
    setLastCorrect(null);
    if (nextPos >= nextQueue.length) {
      setStatus('done');
    } else {
      setPos(nextPos);
    }
  };

  if (status === 'loading') {
    return <p className="text-body text-text-muted">Preparing your session…</p>;
  }

  if (status === 'empty') {
    return (
      <Card spotlight>
        <h2 className="text-h2 text-text">You're all caught up 🎉</h2>
        <p className="mt-2 text-body text-text-muted">
          No words are due right now. Come back later, or browse the word list to
          add more to your rotation.
        </p>
        <div className="mt-4">
          <Button onClick={onExit} block>
            Back to vocabulary
          </Button>
        </div>
      </Card>
    );
  }

  if (status === 'done') {
    return (
      <Card spotlight>
        <h2 className="text-h2 text-text">Session complete 🎉</h2>
        <p className="mt-2 text-body text-text">
          You practiced <strong>{completed}</strong> card
          {completed === 1 ? '' : 's'} — {correct} correct on the first try.
        </p>
        <p className="mt-1 text-caption text-text-muted">
          Your reviews are scheduled. Keep your streak going tomorrow.
        </p>
        <div className="mt-4">
          <Button onClick={onExit} block>
            Done
          </Button>
        </div>
      </Card>
    );
  }

  if (!card) return null;

  const total = queue.length;
  const progressPct = Math.round((completed / total) * 100);

  return (
    <div className="flex flex-col gap-5">
      {/* Progress header */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-caption font-bold text-text-muted">
            Card {completed + 1} of {total}
          </p>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-tap items-center rounded-xl px-3 text-body font-bold text-text-muted hover:text-text"
          >
            End session
          </button>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Session progress"
        >
          <div className="h-full bg-gold" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <Card spotlight>
        {/* Remount the activity each card so its internal state resets. */}
        <div key={`${pos}-${card.word.id}`}>
          {card.activity === 'flashcard' ? (
            <Flashcard
              word={card.word}
              onRevealed={() => {
                setLastCorrect(null);
                setReadyToGrade(true);
              }}
            />
          ) : choice ? (
            <ChoiceActivity
              prompt={choice.prompt}
              options={choice.options}
              correctId={choice.correctId}
              onAnswered={(ok) => {
                setLastCorrect(ok);
                setReadyToGrade(true);
              }}
            />
          ) : null}
        </div>
      </Card>

      {/* Grade bar — feeds SM-2 */}
      {readyToGrade && (
        <div>
          {lastCorrect !== null && (
            <p
              aria-live="polite"
              className={`mb-2 text-body font-bold ${lastCorrect ? 'text-teal' : 'text-coral'}`}
            >
              {lastCorrect ? '✓ Correct!' : '✗ Not quite.'}
            </p>
          )}
          <p className="mb-2 text-caption text-text-muted">
            How well did you know it?
          </p>
          <div className="grid grid-cols-2 gap-3">
            {GRADES.map((g) => (
              <button
                key={g.grade}
                type="button"
                onClick={() => handleGrade(g.grade)}
                className="flex min-h-tap flex-col items-center justify-center rounded-xl border-2 border-border bg-surface-2 px-3 py-2 font-bold text-text transition-colors hover:border-gold"
              >
                <span className="text-body">{g.label}</span>
                <span className="text-caption font-normal text-text-muted">
                  {g.hint}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Build the prompt + options for a non-flashcard activity. */
function buildChoices(card: SessionCard): {
  prompt: ReactNode;
  options: Choice[];
  correctId: string;
} | null {
  const { word, activity } = card;
  const distractors = pickDistractors(VOCAB, word.id, 3);

  if (activity === 'reverse-match') {
    const options = shuffle([
      { id: word.id, label: word.definition },
      ...distractors.map((d) => ({ id: d.id, label: d.definition })),
    ]);
    return {
      prompt: (
        <span>
          What does{' '}
          <strong className="text-text">“{word.term}”</strong> mean?
        </span>
      ),
      options,
      correctId: word.id,
    };
  }

  if (activity === 'fill-blank') {
    const blank = makeBlank(word);
    if (!blank) return null;
    const options = shuffle([
      { id: word.id, label: word.term },
      ...distractors.map((d) => ({ id: d.id, label: d.term })),
    ]);
    return {
      prompt: (
        <span className="flex flex-col gap-2">
          <span className="text-caption uppercase tracking-wide text-text-muted">
            Fill the blank
          </span>
          <span className="text-lg text-text">“{blank.sentence}”</span>
        </span>
      ),
      options,
      correctId: word.id,
    };
  }

  // definition-match (default): show the meaning, pick the word.
  const options = shuffle([
    { id: word.id, label: word.term },
    ...distractors.map((d) => ({ id: d.id, label: d.term })),
  ]);
  return {
    prompt: (
      <span className="flex flex-col gap-2">
        <span className="text-caption uppercase tracking-wide text-text-muted">
          Which word means…
        </span>
        <span className="text-lg text-text">{word.definition}</span>
      </span>
    ),
    options,
    correctId: word.id,
  };
}
