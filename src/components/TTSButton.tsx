import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../app/SettingsContext';
import { cancelTTS, isTTSSupported, speak } from '../lib/tts';

interface TTSButtonProps {
  /** The text to read aloud. */
  text: string;
  /** Visible label (kept visible per SPEC §2 — never icon-only). */
  label?: string;
  /** Describe what is being read, for the screen-reader label. */
  describe?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
}

/**
 * A speaker button that reads text aloud via the TTS wrapper, using the user's
 * saved voice and rate. Tapping again stops playback. Always shows a text
 * label beside the icon (SPEC §2).
 */
export function TTSButton({
  text,
  label = 'Listen',
  describe,
  variant = 'secondary',
  className = '',
}: TTSButtonProps) {
  const { settings } = useSettings();
  const [speaking, setSpeaking] = useState(false);
  const supported = isTTSSupported();
  // Track mount so we never set state after unmount.
  const mounted = useRef(true);
  useEffect(() => {
    return () => {
      mounted.current = false;
      cancelTTS();
    };
  }, []);

  const handleClick = () => {
    if (speaking) {
      cancelTTS();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(text, {
      voiceURI: settings.ttsVoiceURI,
      rate: settings.ttsRate,
      onEnd: () => mounted.current && setSpeaking(false),
      onError: () => mounted.current && setSpeaking(false),
    }).catch(() => mounted.current && setSpeaking(false));
  };

  const variants = {
    primary: 'bg-gold text-bg',
    secondary: 'bg-surface-2 text-text border-2 border-border',
    ghost: 'bg-transparent text-text',
  } as const;

  const aria = describe
    ? speaking
      ? `Stop reading ${describe}`
      : `Read aloud: ${describe}`
    : speaking
      ? 'Stop reading'
      : 'Read aloud';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!supported}
      aria-pressed={speaking}
      aria-label={aria}
      title={supported ? aria : 'Speech is not available in this browser'}
      className={`inline-flex items-center justify-center gap-2 min-h-tap min-w-tap rounded-xl px-4 py-3 text-body font-bold transition-colors disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      <span aria-hidden="true" className="text-lg">
        {speaking ? '⏹' : '🔊'}
      </span>
      <span>{speaking ? 'Stop' : label}</span>
    </button>
  );
}
