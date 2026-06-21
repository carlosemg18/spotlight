import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TTSButton } from '../../components/TTSButton';
import { useSettings } from '../../app/SettingsContext';
import { promptsForMode, SPEAK_MODES } from '../../content';
import type { SpeakingPrompt, SpeakMode } from '../../content/types';
import { getDynamicPrompt } from '../../lib/ai';
import { db } from '../../lib/db';
import { addDays, todayISO } from '../../lib/date';
import { AnswerPad } from './AnswerPad';
import { ModelAnswer } from './ModelAnswer';
import { WeeklyTalk } from '../weekly/WeeklyTalk';

export function SpeakScreen() {
  const { settings } = useSettings();
  const recordings = useLiveQuery(() => db.recordings.toArray(), [], []);
  const talkedThisWeek = recordings.some((r) => r.date >= addDays(todayISO(), -6));
  const [view, setView] = useState<'rep' | 'weekly'>('rep');
  const [mode, setMode] = useState<SpeakMode>('impromptu');
  const [index, setIndex] = useState(0);
  const [aiPrompt, setAiPrompt] = useState<SpeakingPrompt | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);

  const prompts = useMemo(() => promptsForMode(mode), [mode]);
  const prompt = aiPrompt ?? prompts[index % Math.max(prompts.length, 1)];
  const modeMeta = SPEAK_MODES.find((m) => m.id === mode)!;

  const changeMode = (m: SpeakMode) => {
    setMode(m);
    setIndex(0);
    setAiPrompt(null);
    setAiError(false);
  };

  const fetchAiPrompt = async () => {
    setAiLoading(true);
    setAiError(false);
    try {
      const d = await getDynamicPrompt(mode);
      setAiPrompt({
        id: `ai-${mode}`,
        mode,
        prompt: d.prompt,
        modelAnswer: d.modelAnswer,
        techniques: d.techniques,
      });
    } catch {
      setAiError(true);
    } finally {
      setAiLoading(false);
    }
  };

  // All hooks are above; safe to branch.
  if (view === 'weekly') {
    return <WeeklyTalk onExit={() => setView('rep')} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-h2 text-text">Speak</h2>
        <p className="mt-1 text-body text-text-muted">
          One short rep, with a model answer to learn from.
        </p>
      </div>

      {/* Weekly performance rep */}
      <Card spotlight>
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="text-[1.8rem] leading-none">
            🎙️
          </span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-h3 text-text">Weekly 2-minute talk</h3>
              {talkedThisWeek && (
                <span className="rounded-full border-2 border-teal px-3 py-1 text-caption font-bold text-teal">
                  ✓ Done this week
                </span>
              )}
            </div>
            <p className="mt-1 text-body text-text-muted">
              {talkedThisWeek
                ? 'Nice — you recorded this week. Do another any time, or replay past talks under Progress.'
                : 'Record a real 2-minute talk and listen back. Saved under Progress.'}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={() => setView('weekly')} block>
            {talkedThisWeek ? 'Record another talk' : "Start this week's talk"}
          </Button>
        </div>
      </Card>

      {/* Mode selector */}
      <div role="radiogroup" aria-label="Speaking mode" className="grid grid-cols-2 gap-3">
        {SPEAK_MODES.map((m) => {
          const active = m.id === mode;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => changeMode(m.id)}
              className={`flex min-h-tap flex-col items-center justify-center gap-1 rounded-xl border-2 px-3 py-2 text-center font-bold transition-colors ${
                active
                  ? 'border-gold bg-gold text-bg'
                  : 'border-border bg-surface-2 text-text'
              }`}
            >
              <span aria-hidden="true" className="text-lg">
                {m.icon}
              </span>
              <span className="text-body">{m.label}</span>
            </button>
          );
        })}
      </div>

      {prompt ? (
        <>
          {/* Prompt card */}
          <Card spotlight>
            <p className="text-caption uppercase tracking-wide text-text-muted">
              {modeMeta.label}
              {aiPrompt && <span className="text-gold"> · AI-generated</span>}
            </p>
            <p className="mt-2 text-lg text-text">{prompt.prompt}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <TTSButton
                text={prompt.prompt}
                label="Read prompt"
                describe="the prompt"
                variant="secondary"
              />
              {prompts.length > 1 && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setAiPrompt(null);
                    setAiError(false);
                    setIndex((i) => i + 1);
                  }}
                >
                  Try another prompt
                </Button>
              )}
              {settings.aiEnabled && (
                <Button variant="ghost" onClick={fetchAiPrompt} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : '✨ AI prompt'}
                </Button>
              )}
            </div>
            {aiError && (
              <p role="alert" className="mt-2 text-caption text-coral">
                Couldn't generate an AI prompt. The seed prompts still work.
              </p>
            )}
          </Card>

          {/* Answer (mic + type) — reset per prompt */}
          <Card key={prompt.id}>
            <h3 className="text-h3 text-text">Your turn</h3>
            <p className="mt-1 mb-3 text-caption text-text-muted">
              Aim for about 60 seconds. Speak it out loud — typing is just a
              backup.
            </p>
            <AnswerPad coachPrompt={prompt.prompt} />
          </Card>

          {/* Model answer reveal — reset per prompt */}
          <div key={`model-${prompt.id}`}>
            <ModelAnswer prompt={prompt} />
          </div>
        </>
      ) : (
        <p className="text-body text-text-muted">
          No prompts for this mode yet.
        </p>
      )}
    </div>
  );
}
