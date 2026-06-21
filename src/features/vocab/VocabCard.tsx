import { Card } from '../../components/Card';
import { TTSButton } from '../../components/TTSButton';
import { categoryLabel } from '../../content';
import type { VocabWord } from '../../content/types';

interface VocabCardProps {
  word: VocabWord;
  isFavorite: boolean;
  onToggleFavorite: (wordId: string) => void;
}

/** Big, legible vocab card with TTS on the term and on every example (SPEC §8). */
export function VocabCard({ word, isFavorite, onToggleFavorite }: VocabCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-h3 text-text">{word.term}</h3>
          <p className="mt-1 text-caption italic text-text-muted">
            {word.partOfSpeech}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(word.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${word.term} from favorites`
              : `Add ${word.term} to favorites`
          }
          className={`inline-flex min-h-tap min-w-tap shrink-0 items-center justify-center gap-2 rounded-xl border-2 px-4 text-body font-bold transition-colors ${
            isFavorite
              ? 'border-gold bg-gold text-bg'
              : 'border-border bg-surface-2 text-text'
          }`}
        >
          <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span>
          <span>{isFavorite ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      <p className="mt-3 text-body text-text">{word.definition}</p>

      <div className="mt-4">
        <TTSButton
          text={word.term}
          label="Hear word"
          describe={`the word ${word.term}`}
          variant="primary"
        />
      </div>

      <ul className="mt-4 flex flex-col gap-3">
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
                describe="this example sentence"
                variant="ghost"
              />
            </div>
          </li>
        ))}
      </ul>

      {word.usageNote && (
        <p className="mt-4 rounded-xl border-l-4 border-teal bg-surface-2 p-3 text-caption text-text">
          <span className="font-bold text-teal">Note: </span>
          {word.usageNote}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {word.category.map((c) => (
          <span
            key={c}
            className="rounded-full border-2 border-border px-3 py-1 text-caption text-text-muted"
          >
            {categoryLabel(c)}
          </span>
        ))}
      </div>
    </Card>
  );
}
