import { useState, type ReactNode } from 'react';

export interface Choice {
  id: string;
  label: string;
}

interface ChoiceActivityProps {
  /** The question shown above the options. */
  prompt: ReactNode;
  options: Choice[];
  correctId: string;
  /** Called once, after the first selection, with whether it was correct. */
  onAnswered: (correct: boolean) => void;
}

/**
 * Multiple-choice activity used by Definition match, Reverse match, and Fill the
 * blank. After the first tap the answer locks: the correct option turns teal and
 * a wrong pick turns coral, conveyed with words + icons (never color alone).
 */
export function ChoiceActivity({
  prompt,
  options,
  correctId,
  onAnswered,
}: ChoiceActivityProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const locked = picked !== null;

  const handlePick = (id: string) => {
    if (locked) return;
    setPicked(id);
    onAnswered(id === correctId);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="text-body text-text">{prompt}</div>
      <ul className="flex flex-col gap-3">
        {options.map((opt) => {
          const isCorrect = opt.id === correctId;
          const isPicked = opt.id === picked;
          let state = 'border-border bg-surface-2 text-text';
          let mark = '';
          if (locked && isCorrect) {
            state = 'border-teal bg-teal text-bg';
            mark = '✓ ';
          } else if (locked && isPicked && !isCorrect) {
            state = 'border-coral bg-coral text-bg';
            mark = '✗ ';
          } else if (locked) {
            state = 'border-border bg-surface-2 text-text-muted';
          }
          return (
            <li key={opt.id}>
              <button
                type="button"
                onClick={() => handlePick(opt.id)}
                disabled={locked}
                aria-label={
                  locked && isCorrect
                    ? `Correct answer: ${opt.label}`
                    : locked && isPicked
                      ? `Your answer: ${opt.label}, incorrect`
                      : opt.label
                }
                className={`flex min-h-tap w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-body font-bold transition-colors disabled:opacity-100 ${state}`}
              >
                {mark && <span aria-hidden="true">{mark}</span>}
                <span>{opt.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
