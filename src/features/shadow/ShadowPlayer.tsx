import { useState } from 'react';
import { useSettings } from '../../app/SettingsContext';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import type { ShadowLine } from '../../content/types';
import { formatClock, useRecorder } from '../weekly/useRecorder';
import { useKaraoke } from './useKaraoke';

const SPEEDS = [0.5, 0.75, 1.0];

interface ShadowPlayerProps {
  lines: ShadowLine[];
  title: string;
  onExit: () => void;
}

export function ShadowPlayer({ lines, title, onExit }: ShadowPlayerProps) {
  const { settings } = useSettings();
  const [index, setIndex] = useState(0);
  const [rate, setRate] = useState(0.75);
  const [recordOpen, setRecordOpen] = useState(false);

  const line = lines[index];
  const k = useKaraoke(line.text, { rate, voiceURI: settings.ttsVoiceURI });

  const go = (next: number) => {
    k.stop();
    setIndex((i) => Math.min(Math.max(i + next, 0), lines.length - 1));
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 text-text">{title}</h2>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-tap items-center rounded-xl px-3 text-body font-bold text-text-muted hover:text-text"
        >
          Close
        </button>
      </div>

      {lines.length > 1 && (
        <p className="text-caption font-bold text-text-muted">
          Line {index + 1} of {lines.length}
        </p>
      )}

      {/* The line, with word-level karaoke highlight */}
      <Card spotlight>
        <p className="text-h2 leading-relaxed text-text">
          {k.tokens.map((t, i) => (
            <span
              key={i}
              className={`rounded px-0.5 ${
                i === k.active ? 'bg-gold text-bg' : 'text-text'
              }`}
            >
              {t.word}
              {i < k.tokens.length - 1 ? ' ' : ''}
            </span>
          ))}
        </p>

        {/* Huge play button */}
        <button
          type="button"
          onClick={k.playing ? k.stop : k.play}
          aria-pressed={k.playing}
          className="mt-5 flex min-h-[88px] w-full items-center justify-center gap-3 rounded-2xl bg-gold text-bg"
        >
          <span aria-hidden="true" className="text-[2rem]">
            {k.playing ? '⏹' : '▶️'}
          </span>
          <span className="text-h3 font-bold">
            {k.playing ? 'Stop' : 'Listen'}
          </span>
        </button>
      </Card>

      {/* Speed control */}
      <div>
        <p className="mb-2 text-body font-bold text-text">Speed</p>
        <div role="radiogroup" aria-label="Playback speed" className="flex gap-3">
          {SPEEDS.map((s) => {
            const active = rate === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRate(s)}
                className={`flex min-h-tap flex-1 items-center justify-center rounded-xl border-2 text-body font-bold transition-colors ${
                  active ? 'border-gold bg-gold text-bg' : 'border-border bg-surface-2 text-text'
                }`}
              >
                {s.toFixed(2).replace(/0$/, '')}×
              </button>
            );
          })}
        </div>
      </div>

      {/* Listen → Repeat → Record */}
      <Card>
        <h3 className="text-h3 text-text">Now you</h3>
        <p className="mt-1 text-body text-text-muted">
          Listen, then say the line out loud — match the rhythm and stress. Slow
          it down first, then build up to full speed.
        </p>
        <div className="mt-4">
          {recordOpen ? (
            <RecordCompare onReplayModel={k.play} onClose={() => setRecordOpen(false)} />
          ) : (
            <Button variant="secondary" onClick={() => setRecordOpen(true)}>
              🎤 Record &amp; compare
            </Button>
          )}
        </div>
      </Card>

      {/* Navigation */}
      {lines.length > 1 && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => go(-1)} disabled={index === 0}>
            ← Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => go(1)}
            disabled={index === lines.length - 1}
          >
            Next →
          </Button>
        </div>
      )}
    </div>
  );
}

/** Quick record-yourself + compare-against-model widget. */
function RecordCompare({
  onReplayModel,
  onClose,
}: {
  onReplayModel: () => void;
  onClose: () => void;
}) {
  const rec = useRecorder();

  if (!rec.supported) {
    return (
      <p className="text-body text-text-muted">
        Recording isn't supported in this browser, but you can still listen and
        repeat out loud.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {rec.status === 'denied' && (
        <p role="alert" className="text-body text-coral">
          Microphone blocked. Allow the mic to record yourself.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {rec.status === 'recording' ? (
          <Button variant="secondary" onClick={rec.stop}>
            ⏹ Stop ({formatClock(rec.elapsedMs)})
          </Button>
        ) : (
          <Button onClick={rec.start}>🎤 Record</Button>
        )}
        <Button variant="ghost" onClick={onReplayModel}>
          ▶️ Hear the line
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Done
        </Button>
      </div>
      {rec.audioUrl && (
        <div>
          <p className="mb-1 text-caption text-text-muted">Your recording:</p>
          <audio controls src={rec.audioUrl} className="w-full" aria-label="Your recording" />
        </div>
      )}
    </div>
  );
}
