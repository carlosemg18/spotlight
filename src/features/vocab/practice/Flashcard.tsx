import { useState } from 'react';
import { Button } from '../../../components/Button';
import { TTSButton } from '../../../components/TTSButton';
import type { VocabWord } from '../../../content/types';

interface FlashcardProps {
  word: VocabWord;
  /** Called the first time the answer is revealed (ready to grade). */
  onRevealed: () => void;
}

/** Activity 1: term → reveal definition + examples, with TTS throughout. */
export function Flashcard({ word, onRevealed }: FlashcardProps) {
  const [revealed, setRevealed] = useState(false);

  const reveal = () => {
    setRevealed(true);
    onRevealed();
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-caption uppercase tracking-wide text-text-muted">
          What does this mean?
        </p>
        <p className="mt-1 text-h2 text-text">{word.term}</p>
        <p className="text-caption italic text-text-muted">{word.partOfSpeech}</p>
      </div>

      <TTSButton
        text={word.term}
        label="Hear word"
        describe={`the word ${word.term}`}
        variant="secondary"
      />

      {!revealed ? (
        <Button onClick={reveal} block>
          Show answer
        </Button>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-body text-text">{word.definition}</p>
          <ul className="flex flex-col gap-3">
            {word.examples.map((ex, i) => (
              <li
                key={i}
                className="flex flex-col gap-2 rounded-xl border-2 border-border bg-surface-2 p-3"
              >
                <p className="text-body text-text">“{ex}”</p>
                <div>
                  <TTSButton
                    text={ex}
                    label="Listen"
                    describe="this example"
                    variant="ghost"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
