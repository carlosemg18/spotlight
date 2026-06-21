import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cancelTTS, speak } from '../../lib/tts';

export interface Token {
  word: string;
  start: number;
  end: number;
}

/** Split text into words with their character offsets (for boundary mapping). */
export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    tokens.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  return tokens;
}

/**
 * Word-level karaoke for a line: speaks it via TTS and tracks the active word
 * from SpeechSynthesis boundary events. Where boundary events aren't supported,
 * audio still plays — the highlight simply doesn't advance (graceful).
 */
export function useKaraoke(
  text: string,
  opts: { rate: number; voiceURI?: string },
) {
  const tokens = useMemo(() => tokenize(text), [text]);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelTTS();
    };
  }, []);

  // Stop any playback if the line changes.
  useEffect(() => {
    return () => cancelTTS();
  }, [text]);

  const stop = useCallback(() => {
    cancelTTS();
    setPlaying(false);
    setActive(-1);
  }, []);

  const play = useCallback(() => {
    setActive(-1);
    setPlaying(true);
    speak(text, {
      rate: opts.rate,
      voiceURI: opts.voiceURI,
      onBoundary: (e) => {
        if (!mounted.current) return;
        const ci = e.charIndex ?? 0;
        const idx = tokens.findIndex((t) => ci >= t.start && ci < t.end);
        if (idx >= 0) setActive(idx);
      },
      onEnd: () => {
        if (!mounted.current) return;
        setPlaying(false);
        setActive(-1);
      },
    }).catch(() => {
      if (!mounted.current) return;
      setPlaying(false);
      setActive(-1);
    });
  }, [text, opts.rate, opts.voiceURI, tokens]);

  return { tokens, active, playing, play, stop };
}
