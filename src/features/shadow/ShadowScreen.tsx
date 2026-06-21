import { useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { shadowLinesByTheme, SHADOW_THEMES } from '../../content';
import type { ShadowLine } from '../../content/types';
import { ShadowPlayer } from './ShadowPlayer';

type View =
  | { kind: 'browse' }
  | { kind: 'theme'; theme: string }
  | { kind: 'custom'; lines: ShadowLine[] };

export function ShadowScreen() {
  const [view, setView] = useState<View>({ kind: 'browse' });
  const [customText, setCustomText] = useState('');

  if (view.kind === 'theme') {
    return (
      <ShadowPlayer
        title={view.theme}
        lines={shadowLinesByTheme(view.theme)}
        onExit={() => setView({ kind: 'browse' })}
      />
    );
  }

  if (view.kind === 'custom') {
    return (
      <ShadowPlayer
        title="Your line"
        lines={view.lines}
        onExit={() => setView({ kind: 'browse' })}
      />
    );
  }

  const startCustom = () => {
    const text = customText.trim();
    if (!text) return;
    setView({
      kind: 'custom',
      lines: [{ id: 'custom-1', theme: 'Custom', text }],
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-h2 text-text">Shadowing</h2>
        <p className="mt-1 text-body text-text-muted">
          Hear a line, then repeat it — match the rhythm and stress to sound
          natural.
        </p>
      </div>

      <div role="list" className="flex flex-col gap-3">
        {SHADOW_THEMES.map((theme) => {
          const count = shadowLinesByTheme(theme).length;
          return (
            <button
              key={theme}
              role="listitem"
              type="button"
              onClick={() => setView({ kind: 'theme', theme })}
              className="flex min-h-tap items-center justify-between gap-3 rounded-2xl border-2 border-border bg-surface p-5 text-left transition-colors hover:border-gold"
            >
              <span>
                <span className="block text-h3 text-text">{theme}</span>
                <span className="block text-caption text-text-muted">
                  {count} lines
                </span>
              </span>
              <span aria-hidden="true" className="text-h3 text-gold">
                →
              </span>
            </button>
          );
        })}
      </div>

      <Card>
        <label htmlFor="custom-shadow" className="block text-h3 text-text">
          Paste your own line
        </label>
        <p className="mt-1 mb-2 text-caption text-text-muted">
          A sentence from a talk you admire works great.
        </p>
        <textarea
          id="custom-shadow"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          rows={3}
          placeholder="Paste a sentence or two to shadow…"
          className="w-full rounded-xl border-2 border-border bg-surface-2 p-3 text-body text-text placeholder:text-text-muted"
        />
        <div className="mt-3">
          <Button onClick={startCustom} disabled={!customText.trim()} block>
            Shadow this line
          </Button>
        </div>
      </Card>
    </div>
  );
}
