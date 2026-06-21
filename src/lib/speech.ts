// Speech recognition wrapper around the Web Speech API (SPEC §4). Used for live
// transcription of spoken answers. Best on Chrome/Android; everywhere else this
// degrades gracefully — callers fall back to typing.

// The DOM lib doesn't ship complete SpeechRecognition types across all targets,
// so we describe the slice we use.
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<
    ArrayLike<{ transcript: string }> & { isFinal: boolean }
  >;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getCtor() !== null;
}

export interface RecognizerCallbacks {
  /** Final (committed) transcript chunks, accumulated by the caller. */
  onFinal?: (text: string) => void;
  /** The current in-progress (not yet final) transcript. */
  onInterim?: (text: string) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
  onStart?: () => void;
}

export interface Recognizer {
  start: () => void;
  stop: () => void;
  abort: () => void;
}

/**
 * Create a continuous recognizer. Returns null if unsupported so callers can
 * branch once and fall back to typing.
 */
export function createRecognizer(
  cb: RecognizerCallbacks,
  lang = 'en-US',
): Recognizer | null {
  const Ctor = getCtor();
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  rec.onstart = () => cb.onStart?.();
  rec.onend = () => cb.onEnd?.();
  rec.onerror = (e) => cb.onError?.(e.error);
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const result = e.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        cb.onFinal?.(text);
      } else {
        interim += text;
      }
    }
    if (interim) cb.onInterim?.(interim);
  };

  return {
    start: () => rec.start(),
    stop: () => rec.stop(),
    abort: () => rec.abort(),
  };
}
