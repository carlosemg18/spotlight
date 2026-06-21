import { useCallback, useEffect, useRef, useState } from 'react';

/** Hard cap for the weekly talk: 2:00 (SPEC §6). */
export const MAX_TALK_MS = 120_000;

export type RecorderStatus =
  | 'unsupported'
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'stopped'
  | 'denied';

/**
 * MediaRecorder wrapper that captures real, replayable audio (SPEC §6) and
 * auto-stops at 2:00. Cleans up the mic stream and any object URLs.
 */
export function useRecorder() {
  const supported =
    typeof window !== 'undefined' &&
    'MediaRecorder' in window &&
    !!navigator.mediaDevices?.getUserMedia;

  const [status, setStatus] = useState<RecorderStatus>(
    supported ? 'idle' : 'unsupported',
  );
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTsRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };
  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const stop = useCallback(() => {
    clearTimer();
    const mr = recorderRef.current;
    if (mr && mr.state !== 'inactive') mr.stop();
  }, []);

  const start = useCallback(async () => {
    if (!supported) return;
    setError(null);
    setAudioBlob(null);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setElapsedMs(0);
    chunksRef.current = [];
    setStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || 'audio/webm',
        });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stopStream();
        setStatus('stopped');
      };
      mr.start();
      startTsRef.current = performance.now();
      setStatus('recording');
      timerRef.current = window.setInterval(() => {
        const e = performance.now() - startTsRef.current;
        setElapsedMs(e);
        if (e >= MAX_TALK_MS) stop();
      }, 200);
    } catch (err) {
      stopStream();
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setStatus('denied');
      } else {
        setStatus('idle');
        setError(
          (err as { message?: string })?.message ??
            'Could not access the microphone.',
        );
      }
    }
  }, [supported, stop]);

  const reset = useCallback(() => {
    clearTimer();
    stopStream();
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setAudioBlob(null);
    setElapsedMs(0);
    setError(null);
    setStatus(supported ? 'idle' : 'unsupported');
  }, [supported]);

  // Tidy up on unmount.
  useEffect(() => {
    return () => {
      clearTimer();
      stopStream();
    };
  }, []);

  return {
    supported,
    status,
    elapsedMs,
    remainingMs: Math.max(0, MAX_TALK_MS - elapsedMs),
    maxMs: MAX_TALK_MS,
    audioBlob,
    audioUrl,
    error,
    start,
    stop,
    reset,
  };
}

/** Format milliseconds as m:ss. */
export function formatClock(ms: number): string {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
