import { useState } from 'react';
import { useSettings } from '../../../app/SettingsContext';
import { Button } from '../../../components/Button';
import { TTSButton } from '../../../components/TTSButton';
import type { VocabWord } from '../../../content/types';
import { getVocabCheck, type VocabCheck } from '../../../lib/ai';

interface FlashcardProps {
  word: VocabWord;
  /** Called the first time the answer is revealed (ready to grade). */
  onRevealed: () => void;
}

/** Activity 1: term → reveal definition + examples, with TTS throughout. */
export function Flashcard({ word, onRevealed }: FlashcardProps) {
  const { settings } = useSettings();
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
          {settings.aiEnabled && <UseItCheck term={word.term} />}
        </div>
      )}
    </div>
  );
}

/** Activity 6 "Use it": write a sentence with the word; AI checks usage (§9). */
function UseItCheck({ term }: { term: string }) {
  const [sentence, setSentence] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VocabCheck | null>(null);
  const [error, setError] = useState(false);

  const check = async () => {
    if (!sentence.trim()) return;
    setLoading(true);
    setError(false);
    setResult(null);
    try {
      setResult(await getVocabCheck(term, sentence.trim()));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 rounded-xl border-2 border-gold bg-surface-2 p-3">
      <label htmlFor="use-it" className="block text-body font-bold text-text">
        Use it in a sentence
      </label>
      <textarea
        id="use-it"
        value={sentence}
        onChange={(e) => setSentence(e.target.value)}
        rows={2}
        placeholder={`Write a sentence using "${term}"…`}
        className="mt-2 w-full rounded-xl border-2 border-border bg-surface p-3 text-body text-text"
      />
      <div className="mt-2">
        <Button onClick={check} disabled={loading || !sentence.trim()}>
          {loading ? 'Checking…' : '✨ Check with AI'}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-caption text-coral">
          Couldn't reach the AI checker. Your sentence still counts as practice!
        </p>
      )}
      {result && (
        <div className="mt-3">
          <p className={`text-body font-bold ${result.correct ? 'text-teal' : 'text-coral'}`}>
            {result.correct ? '✓ Nicely used' : '✗ Not quite'}
          </p>
          <p className="mt-1 text-body text-text">{result.feedback}</p>
          {result.better && (
            <p className="mt-2 text-body text-text">
              <span className="font-bold text-gold">Better: </span>
              {result.better}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
