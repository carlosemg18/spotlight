import { useEffect, useMemo, useRef, useState } from 'react';
import { useSettings } from '../../app/SettingsContext';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TTSButton } from '../../components/TTSButton';
import { CoachingPanel } from '../coach/CoachingPanel';
import { TOPICS, weeklyTopic } from '../../content';
import { saveRecording } from '../../lib/db';
import { todayISO } from '../../lib/date';
import type { Recording } from '../../content/types';
import { useSpeechRecognition } from '../speak/useSpeechRecognition';
import { formatClock, useRecorder } from './useRecorder';

type Phase = 'setup' | 'recording' | 'review' | 'saved';

const CHECKLIST = [
  'Did your point land in the first sentence?',
  'Where did you hesitate — and why there?',
  'Count your filler words (see below).',
  'Did you pause on purpose anywhere?',
];

const FILLERS = [
  'um', 'uh', 'er', 'ah', 'like', 'actually', 'basically',
  'literally', 'so', 'you know', 'i mean', 'kind of', 'sort of',
];

function countFillers(text: string): number {
  const lower = ` ${text.toLowerCase()} `;
  return FILLERS.reduce((n, f) => {
    const matches = lower.match(new RegExp(`\\b${f.replace(/ /g, '\\s+')}\\b`, 'g'));
    return n + (matches ? matches.length : 0);
  }, 0);
}

export function WeeklyTalk({ onExit }: { onExit: () => void }) {
  const { settings } = useSettings();
  const recorder = useRecorder();
  const sr = useSpeechRecognition();

  const defaultTopic = useMemo(
    () => weeklyTopic(Math.floor(Date.now() / (7 * 24 * 3600 * 1000))),
    [],
  );
  const [topic, setTopic] = useState(defaultTopic);
  const [phase, setPhase] = useState<Phase>('setup');
  const [transcript, setTranscript] = useState('');
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST.map(() => false));
  const [saving, setSaving] = useState(false);
  const transcriptCaptured = useRef(false);

  // When the recorder finishes, capture the transcript and move to review.
  useEffect(() => {
    if (recorder.status === 'stopped' && !transcriptCaptured.current) {
      transcriptCaptured.current = true;
      sr.stop();
      setTranscript(sr.finalText);
      setPhase('review');
    }
  }, [recorder.status, sr]);

  const begin = () => {
    transcriptCaptured.current = false;
    setTranscript('');
    sr.reset();
    setPhase('recording');
    recorder.start();
    sr.start();
  };

  const finish = () => {
    sr.stop();
    recorder.stop();
  };

  const reRecord = () => {
    recorder.reset();
    setChecked(CHECKLIST.map(() => false));
    transcriptCaptured.current = false;
    setPhase('setup');
  };

  const save = async () => {
    if (!recorder.audioBlob) return;
    setSaving(true);
    const rec: Recording = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `rec-${Date.now()}`,
      date: todayISO(),
      topic,
      audioBlob: recorder.audioBlob,
      transcript: transcript.trim() || undefined,
    };
    await saveRecording(rec);
    setSaving(false);
    setPhase('saved');
  };

  // -- Setup -----------------------------------------------------------------
  if (phase === 'setup') {
    return (
      <div className="flex flex-col gap-5">
        <Header onExit={onExit} />
        <Card spotlight>
          <p className="text-caption uppercase tracking-wide text-text-muted">
            This week's topic
          </p>
          <p className="mt-2 text-lg text-text">{topic}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <TTSButton text={topic} label="Read topic" describe="the topic" variant="secondary" />
            <Button
              variant="ghost"
              onClick={() =>
                setTopic(TOPICS[Math.floor(Math.random() * TOPICS.length)])
              }
            >
              Shuffle topic
            </Button>
          </div>
        </Card>

        <Card>
          <label htmlFor="custom-topic" className="block text-body font-bold text-text">
            Or use your own topic
          </label>
          <textarea
            id="custom-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={2}
            className="mt-2 w-full rounded-xl border-2 border-border bg-surface-2 p-3 text-body text-text"
          />
        </Card>

        {!recorder.supported && (
          <p className="rounded-xl border-2 border-coral bg-surface-2 p-3 text-body text-text">
            Audio recording isn't supported in this browser. Try Chrome.
          </p>
        )}

        <Button onClick={begin} block disabled={!recorder.supported || !topic.trim()}>
          🎙️ Start the 2-minute talk
        </Button>
      </div>
    );
  }

  // -- Recording -------------------------------------------------------------
  if (phase === 'recording') {
    const denied = recorder.status === 'denied';
    const pct = Math.round((recorder.remainingMs / recorder.maxMs) * 100);
    return (
      <div className="flex flex-col gap-5">
        <Header onExit={onExit} />
        {denied ? (
          <Card>
            <h3 className="text-h3 text-coral">Microphone blocked</h3>
            <p className="mt-2 text-body text-text">
              Spotlight needs microphone access to record your talk. Allow the
              mic in your browser, then try again.
            </p>
            <div className="mt-4 flex gap-2">
              <Button onClick={begin}>Try again</Button>
              <Button variant="secondary" onClick={() => setPhase('setup')}>
                Back
              </Button>
            </div>
          </Card>
        ) : (
          <Card spotlight>
            <p className="text-body text-text-muted">{topic}</p>
            <p
              className="mt-3 text-center font-bold tabular-nums text-gold"
              style={{ fontSize: '4rem', lineHeight: 1 }}
              role="timer"
              aria-live="off"
            >
              {formatClock(recorder.remainingMs)}
            </p>
            <p aria-live="polite" className="sr-only">
              {Math.ceil(recorder.remainingMs / 1000)} seconds remaining
            </p>
            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Time remaining"
            >
              <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
            </div>

            {recorder.status === 'requesting' && (
              <p className="mt-4 text-body text-text-muted">Starting microphone…</p>
            )}
            {recorder.status === 'recording' && (
              <p className="mt-4 text-body font-bold text-teal" aria-live="polite">
                <span aria-hidden="true">●</span> Recording
              </p>
            )}

            {(sr.finalText || sr.interim) && (
              <p className="mt-3 max-h-40 overflow-y-auto rounded-xl border-2 border-border bg-surface-2 p-3 text-body text-text">
                {sr.finalText}{' '}
                <span className="italic text-text-muted">{sr.interim}</span>
              </p>
            )}

            <div className="mt-5">
              <Button onClick={finish} block variant="secondary">
                ⏹ Stop &amp; review
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  // -- Saved -----------------------------------------------------------------
  if (phase === 'saved') {
    return (
      <div className="flex flex-col gap-5">
        <Card spotlight>
          <h3 className="text-h3 text-text">Saved 🎉</h3>
          <p className="mt-2 text-body text-text-muted">
            Your talk is stored on this device. Find it any time under Progress.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <Button onClick={reRecord}>Record another</Button>
            <Button variant="secondary" onClick={onExit}>
              Done
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // -- Review ----------------------------------------------------------------
  const fillers = countFillers(transcript);
  return (
    <div className="flex flex-col gap-5">
      <Header onExit={onExit} />
      <Card>
        <h3 className="text-h3 text-text">Listen back</h3>
        <p className="mt-1 text-caption text-text-muted">{topic}</p>
        {recorder.audioUrl ? (
          // Native audio controls are large and accessible.
          <audio
            controls
            src={recorder.audioUrl}
            className="mt-3 w-full"
            aria-label="Your recorded talk"
          />
        ) : (
          <p className="mt-3 text-body text-text-muted">
            No audio was captured.
          </p>
        )}
      </Card>

      <Card>
        <label htmlFor="talk-transcript" className="block text-h3 text-text">
          Transcript
        </label>
        <p className="mt-1 mb-2 text-caption text-text-muted">
          Auto-captured where supported — edit if a word was misheard.
        </p>
        <textarea
          id="talk-transcript"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={5}
          placeholder="No transcript captured. You can type notes here."
          className="w-full rounded-xl border-2 border-border bg-surface-2 p-3 text-body text-text"
        />
        <p className="mt-2 text-caption text-text-muted">
          Filler words detected:{' '}
          <span className={fillers > 5 ? 'font-bold text-coral' : 'font-bold text-teal'}>
            {fillers}
          </span>
        </p>
      </Card>

      {settings.aiEnabled && (
        <CoachingPanel prompt={topic} getTranscript={() => transcript} />
      )}

      <Card>
        <h3 className="text-h3 text-text">Self-review</h3>
        <ul className="mt-3 flex flex-col gap-2">
          {CHECKLIST.map((item, i) => (
            <li key={item}>
              <label className="flex min-h-tap cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-surface-2 px-4 py-2">
                <input
                  type="checkbox"
                  checked={checked[i]}
                  onChange={() =>
                    setChecked((c) => c.map((v, j) => (j === i ? !v : v)))
                  }
                  className="h-6 w-6 flex-shrink-0 accent-gold"
                />
                <span className="text-body text-text">{item}</span>
              </label>
            </li>
          ))}
        </ul>
      </Card>

      <div className="flex flex-col gap-3">
        <Button onClick={save} block disabled={!recorder.audioBlob || saving}>
          {saving ? 'Saving…' : 'Save this talk'}
        </Button>
        <Button variant="secondary" onClick={reRecord} block>
          Re-record
        </Button>
        <Button variant="ghost" onClick={onExit} block>
          Discard &amp; exit
        </Button>
      </div>
    </div>
  );
}

function Header({ onExit }: { onExit: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-h2 text-text">Weekly talk</h2>
      <button
        type="button"
        onClick={onExit}
        className="inline-flex min-h-tap items-center rounded-xl px-3 text-body font-bold text-text-muted hover:text-text"
      >
        Close
      </button>
    </div>
  );
}
