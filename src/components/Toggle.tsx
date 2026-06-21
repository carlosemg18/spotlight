import { useId } from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}

/**
 * Accessible on/off switch (role="switch"). The whole 56px row is the tap
 * target; the label and description are tied to it for screen readers.
 */
export function Toggle({ checked, onChange, label, description }: ToggleProps) {
  const descId = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={description ? descId : undefined}
      onClick={() => onChange(!checked)}
      className="flex min-h-tap w-full items-center justify-between gap-4 rounded-xl border-2 border-border bg-surface-2 px-4 py-3 text-left"
    >
      <span className="flex-1">
        <span className="block text-body font-bold text-text">{label}</span>
        {description && (
          <span id={descId} className="mt-1 block text-caption text-text-muted">
            {description}
          </span>
        )}
      </span>
      {/* Track + knob. State is conveyed by aria-checked AND by an ON/OFF word,
          so it never relies on color or position alone. */}
      <span
        aria-hidden="true"
        className={`relative inline-flex h-9 w-16 flex-shrink-0 items-center rounded-full border-2 transition-colors ${
          checked ? 'border-gold bg-gold' : 'border-border bg-surface'
        }`}
      >
        <span
          className={`absolute text-[0.7rem] font-bold ${
            checked ? 'left-2 text-bg' : 'right-2 text-text-muted'
          }`}
        >
          {checked ? 'ON' : 'OFF'}
        </span>
        <span
          className={`inline-block h-7 w-7 transform rounded-full transition-transform ${
            checked ? 'translate-x-8 bg-bg' : 'translate-x-1 bg-text-muted'
          }`}
        />
      </span>
    </button>
  );
}
