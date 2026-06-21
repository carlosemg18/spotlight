import { useEffect, useState } from 'react';
import { useSettings } from '../../app/SettingsContext';
import { Card } from '../../components/Card';
import { Toggle } from '../../components/Toggle';
import { TTSButton } from '../../components/TTSButton';
import type { TextScale } from '../../content/types';
import { isTTSSupported, loadVoices, onVoicesChanged } from '../../lib/tts';

const SIZE_OPTIONS: { value: TextScale; label: string; hint: string }[] = [
  { value: 1, label: 'A', hint: 'Standard' },
  { value: 1.25, label: 'A+', hint: 'Large' },
  { value: 1.5, label: 'A++', hint: 'Largest' },
];

const SAMPLE = 'Start before you feel ready. The reps make you ready.';

export function SettingsScreen() {
  const { settings, updateSettings } = useSettings();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const ttsOk = isTTSSupported();

  // Load TTS voices (async in most browsers) and keep them up to date.
  useEffect(() => {
    let active = true;
    loadVoices().then((v) => active && setVoices(v));
    const off = onVoicesChanged(() => loadVoices().then((v) => active && setVoices(v)));
    return () => {
      active = false;
      off();
    };
  }, []);

  // Show English voices first, but keep all so the user can choose.
  const sortedVoices = [...voices].sort((a, b) => {
    const ae = a.lang?.toLowerCase().startsWith('en') ? 0 : 1;
    const be = b.lang?.toLowerCase().startsWith('en') ? 0 : 1;
    return ae - be || a.name.localeCompare(b.name);
  });

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-h2 text-text">Settings</h2>

      {/* ---- Text size ------------------------------------------------ */}
      <Card>
        <fieldset>
          <legend className="text-h3 text-text">Text size</legend>
          <p className="mt-1 text-caption text-text-muted">
            Scales the whole app. Choose the most comfortable size.
          </p>
          <div
            role="radiogroup"
            aria-label="Text size"
            className="mt-4 flex flex-col gap-3"
          >
            {SIZE_OPTIONS.map((opt) => {
              const selected = settings.textScale === opt.value;
              return (
                <label key={opt.value} className="block cursor-pointer">
                  <input
                    type="radio"
                    name="textScale"
                    value={opt.value}
                    checked={selected}
                    onChange={() => updateSettings({ textScale: opt.value })}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex min-h-tap flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 px-4 py-3 font-bold transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
                      selected
                        ? 'border-gold bg-gold text-bg'
                        : 'border-border bg-surface-2 text-text'
                    }`}
                  >
                    <span className="text-h2 leading-none">{opt.label}</span>
                    <span className="text-body">{opt.hint}</span>
                    {selected && (
                      <span className="ml-auto text-body">✓ Selected</span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
          <p
            aria-live="polite"
            className="mt-4 rounded-xl border-2 border-border bg-surface-2 p-3 text-body text-text"
          >
            Preview: {SAMPLE}
          </p>
        </fieldset>
      </Card>

      {/* ---- Contrast ------------------------------------------------- */}
      <Card>
        <h3 className="text-h3 text-text">Contrast</h3>
        <p className="mt-1 mb-3 text-caption text-text-muted">
          The app already meets the highest contrast standard. Turn this on for
          an even stronger boost — brighter text, stronger borders, no glow.
        </p>
        <Toggle
          checked={settings.highContrast}
          onChange={(v) => updateSettings({ highContrast: v })}
          label="High contrast"
          description="Maximum legibility. Removes the decorative spotlight glow."
        />
      </Card>

      {/* ---- Speech (TTS) -------------------------------------------- */}
      <Card>
        <h3 className="text-h3 text-text">Speech voice</h3>
        {ttsOk ? (
          <>
            <p className="mt-1 mb-3 text-caption text-text-muted">
              Used to read words, prompts and examples aloud.
            </p>

            <label htmlFor="tts-voice" className="block text-body font-bold text-text">
              Voice
            </label>
            <select
              id="tts-voice"
              value={settings.ttsVoiceURI ?? ''}
              onChange={(e) =>
                updateSettings({ ttsVoiceURI: e.target.value || undefined })
              }
              className="mt-2 min-h-tap w-full rounded-xl border-2 border-border bg-surface-2 px-4 text-body text-text"
            >
              <option value="">Automatic (recommended)</option>
              {sortedVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>

            <label
              htmlFor="tts-rate"
              className="mt-5 block text-body font-bold text-text"
            >
              Speaking rate:{' '}
              <span className="text-gold">{settings.ttsRate.toFixed(2)}×</span>
            </label>
            <input
              id="tts-rate"
              type="range"
              min={0.5}
              max={1.5}
              step={0.05}
              value={settings.ttsRate}
              onChange={(e) =>
                updateSettings({ ttsRate: Number(e.target.value) })
              }
              className="mt-3 h-3 w-full accent-gold"
              aria-valuetext={`${settings.ttsRate.toFixed(2)} times normal speed`}
            />
            <div className="mt-1 flex justify-between text-caption text-text-muted">
              <span>Slower</span>
              <span>Faster</span>
            </div>

            <div className="mt-4">
              <TTSButton
                text={SAMPLE}
                label="Test voice"
                describe="a sample sentence"
                variant="primary"
              />
            </div>
          </>
        ) : (
          <p className="mt-2 text-body text-text-muted">
            This browser doesn't support speech synthesis. The app still works —
            audio playback will be available on a browser that supports it
            (such as Chrome).
          </p>
        )}
      </Card>

      {/* ---- Optional AI --------------------------------------------- */}
      <Card>
        <h3 className="text-h3 text-text">AI coaching (optional)</h3>
        <p className="mt-1 mb-3 text-caption text-text-muted">
          Spotlight works fully without AI. When connected later, AI can give
          coaching feedback and dynamic prompts. Your API key always stays on a
          server — never in this app.
        </p>
        <Toggle
          checked={settings.aiEnabled}
          onChange={(v) => updateSettings({ aiEnabled: v })}
          label="Enable AI features"
          description="Preference only for now — coaching is wired up in a later milestone."
        />
      </Card>

      <p className="px-1 pb-2 text-caption text-text-muted">
        Everything you set here is saved on this device and works offline.
      </p>
    </div>
  );
}
