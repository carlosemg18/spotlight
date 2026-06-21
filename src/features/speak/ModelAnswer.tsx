import { useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TTSButton } from '../../components/TTSButton';
import type { SpeakingPrompt } from '../../content/types';

/**
 * "Show model answer" reveal (SPEC §5): a strong, attainable example, annotated
 * with the speaking techniques it uses, with a read-aloud button.
 */
export function ModelAnswer({ prompt }: { prompt: SpeakingPrompt }) {
  const [shown, setShown] = useState(false);
  if (!prompt.modelAnswer) return null;

  if (!shown) {
    return (
      <Button variant="secondary" block onClick={() => setShown(true)}>
        Show model answer
      </Button>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-h3 text-text">Model answer</h3>
        <button
          type="button"
          onClick={() => setShown(false)}
          className="inline-flex min-h-tap items-center rounded-xl px-3 text-body font-bold text-text-muted hover:text-text"
        >
          Hide
        </button>
      </div>

      <p className="mt-2 text-body text-text">{prompt.modelAnswer}</p>

      <div className="mt-4">
        <TTSButton
          text={prompt.modelAnswer}
          label="Read model answer"
          describe="the model answer"
          variant="primary"
        />
      </div>

      {prompt.techniques && prompt.techniques.length > 0 && (
        <div className="mt-4">
          <p className="text-caption font-bold uppercase tracking-wide text-gold">
            Techniques used
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {prompt.techniques.map((t) => (
              <li
                key={t}
                className="rounded-full border-2 border-teal px-3 py-1 text-caption text-text"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
