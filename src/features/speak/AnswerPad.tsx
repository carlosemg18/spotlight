import { Button } from '../../components/Button';
import { useSettings } from '../../app/SettingsContext';
import { CoachingPanel } from '../coach/CoachingPanel';
import { useSpeechRecognition } from './useSpeechRecognition';

interface AnswerPadProps {
  /** When set and AI is enabled, shows an "AI coaching" button for this prompt. */
  coachPrompt?: string;
}

/**
 * Speak-or-type answer area. Uses live speech recognition where available and
 * always offers a textarea fallback (SPEC §5 — degrade gracefully to typing).
 * The transcript is editable, so the user can fix a misheard word.
 */
export function AnswerPad({ coachPrompt }: AnswerPadProps) {
  const sr = useSpeechRecognition();
  const { settings } = useSettings();
  const words = sr.finalText.trim()
    ? sr.finalText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="flex flex-col gap-3">
      {sr.supported ? (
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={sr.listening ? sr.stop : sr.start}
            variant={sr.listening ? 'secondary' : 'primary'}
            aria-pressed={sr.listening}
          >
            <span aria-hidden="true">{sr.listening ? '⏹' : '🎤'}</span>
            <span>{sr.listening ? 'Stop' : 'Speak'}</span>
          </Button>
          {(sr.finalText || sr.interim) && (
            <Button variant="ghost" onClick={sr.reset}>
              Clear
            </Button>
          )}
        </div>
      ) : (
        <p className="rounded-xl border-2 border-border bg-surface-2 p-3 text-caption text-text-muted">
          Speech-to-text isn't available in this browser. Type your answer below
          — try Chrome on Android for live transcription.
        </p>
      )}

      {sr.listening && (
        <p aria-live="polite" className="text-body font-bold text-teal">
          <span aria-hidden="true">●</span> Listening…
        </p>
      )}

      <label htmlFor="speak-answer" className="sr-only">
        Your answer
      </label>
      <textarea
        id="speak-answer"
        value={sr.finalText}
        onChange={(e) => sr.setFinalText(e.target.value)}
        placeholder="Speak or type your answer here…"
        rows={5}
        className="w-full rounded-xl border-2 border-border bg-surface-2 p-3 text-body text-text placeholder:text-text-muted"
      />

      {sr.interim && (
        <p className="italic text-text-muted" aria-live="polite">
          {sr.interim}…
        </p>
      )}
      {sr.error && (
        <p role="alert" className="text-body font-bold text-coral">
          Microphone error: {sr.error}. You can still type your answer.
        </p>
      )}
      <p className="text-caption text-text-muted">
        {words} word{words === 1 ? '' : 's'}
      </p>

      {coachPrompt && settings.aiEnabled && (
        <CoachingPanel
          prompt={coachPrompt}
          getTranscript={() => sr.finalText}
        />
      )}
    </div>
  );
}
