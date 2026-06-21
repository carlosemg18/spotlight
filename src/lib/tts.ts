// Text-to-speech wrapper around the Web Speech API's SpeechSynthesis (SPEC §4).
// Used everywhere hearing helps (SPEC §2): words, examples, prompts, model
// answers, shadowing lines. Degrades gracefully where unsupported.

export interface SpeakOptions {
  voiceURI?: string;
  /** 0.1–10. Default 0.95 — a touch slower than natural for clarity. */
  rate?: number;
  pitch?: number; // 0–2
  volume?: number; // 0–1
  lang?: string; // default "en-US"
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (e: SpeechSynthesisErrorEvent) => void;
  /** Fired per word — used later for karaoke-style highlighting (SPEC §7). */
  onBoundary?: (e: SpeechSynthesisEvent) => void;
}

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window
    ? window.speechSynthesis
    : null;

/** Whether speech synthesis is available in this browser. */
export function isTTSSupported(): boolean {
  return synth !== null;
}

/** Voices load asynchronously in most browsers; resolve once they're ready. */
export function loadVoices(timeoutMs = 2000): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!synth) {
      resolve([]);
      return;
    }
    const existing = synth.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener('voiceschanged', onChange);
      resolve(synth.getVoices());
    };
    const onChange = () => finish();
    synth.addEventListener('voiceschanged', onChange);
    // Fallback in case the event never fires (some Safari builds).
    window.setTimeout(finish, timeoutMs);
  });
}

/** Subscribe to voice-list changes; returns an unsubscribe function. */
export function onVoicesChanged(cb: () => void): () => void {
  if (!synth) return () => {};
  synth.addEventListener('voiceschanged', cb);
  return () => synth.removeEventListener('voiceschanged', cb);
}

/** Prefer the user's saved voice, else a sensible English default. */
function pickVoice(voiceURI?: string): SpeechSynthesisVoice | undefined {
  if (!synth) return undefined;
  const voices = synth.getVoices();
  if (voices.length === 0) return undefined;
  if (voiceURI) {
    const match = voices.find((v) => v.voiceURI === voiceURI);
    if (match) return match;
  }
  return (
    voices.find((v) => v.lang?.toLowerCase().startsWith('en-us')) ??
    voices.find((v) => v.lang?.toLowerCase().startsWith('en')) ??
    voices[0]
  );
}

/** Cancel any in-progress or queued speech. */
export function cancelTTS(): void {
  synth?.cancel();
}

export function pauseTTS(): void {
  synth?.pause();
}

export function resumeTTS(): void {
  synth?.resume();
}

export function isSpeaking(): boolean {
  return synth?.speaking ?? false;
}

/**
 * Speak `text`. Cancels any current utterance first (one voice at a time).
 * Resolves when finished, rejects on error. No-op resolve if unsupported so
 * callers never have to branch on availability.
 */
export function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!synth) {
      resolve();
      return;
    }
    const trimmed = text?.trim();
    if (!trimmed) {
      resolve();
      return;
    }

    // Stop anything currently speaking so taps feel responsive.
    synth.cancel();

    const utter = new SpeechSynthesisUtterance(trimmed);
    utter.lang = opts.lang ?? 'en-US';
    utter.rate = clamp(opts.rate ?? 0.95, 0.1, 10);
    utter.pitch = clamp(opts.pitch ?? 1, 0, 2);
    utter.volume = clamp(opts.volume ?? 1, 0, 1);

    const voice = pickVoice(opts.voiceURI);
    if (voice) utter.voice = voice;

    utter.onstart = () => opts.onStart?.();
    utter.onboundary = (e) => opts.onBoundary?.(e);
    utter.onend = () => {
      opts.onEnd?.();
      resolve();
    };
    utter.onerror = (e) => {
      opts.onError?.(e);
      // "interrupted"/"canceled" happen on normal re-taps — treat as success.
      if (e.error === 'interrupted' || e.error === 'canceled') {
        resolve();
      } else {
        reject(e);
      }
    };

    synth.speak(utter);
  });
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
