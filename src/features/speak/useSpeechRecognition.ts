import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createRecognizer,
  isSpeechRecognitionSupported,
  type Recognizer,
} from '../../lib/speech';

/**
 * Live transcription hook. Accumulates final chunks and exposes the in-progress
 * interim text. Falls back cleanly (supported=false) where the browser lacks
 * speech recognition — the caller then offers typing instead.
 */
export function useSpeechRecognition() {
  const supported = isSpeechRecognitionSupported();
  const [listening, setListening] = useState(false);
  const [finalText, setFinalText] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<Recognizer | null>(null);

  useEffect(() => {
    return () => recRef.current?.abort();
  }, []);

  const start = useCallback(() => {
    if (!supported) return;
    setError(null);
    setInterim('');
    const rec = createRecognizer({
      onFinal: (text) =>
        setFinalText((prev) => (prev ? `${prev} ${text}`.trim() : text.trim())),
      onInterim: (text) => setInterim(text),
      onStart: () => setListening(true),
      onEnd: () => {
        setListening(false);
        setInterim('');
      },
      onError: (e) => {
        // "no-speech"/"aborted" are normal; surface real problems only.
        if (e !== 'no-speech' && e !== 'aborted') setError(e);
        setListening(false);
      },
    });
    recRef.current = rec;
    rec?.start();
  }, [supported]);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  const reset = useCallback(() => {
    recRef.current?.abort();
    setFinalText('');
    setInterim('');
    setListening(false);
    setError(null);
  }, []);

  return {
    supported,
    listening,
    /** Everything committed so far plus any in-progress words. */
    transcript: interim ? `${finalText} ${interim}`.trim() : finalText,
    finalText,
    interim,
    error,
    start,
    stop,
    reset,
    setFinalText,
  };
}
