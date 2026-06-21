import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** Render full-width (common on the mobile layout). */
  block?: boolean;
  children: ReactNode;
}

const base =
  'inline-flex items-center justify-center gap-3 min-h-tap min-w-tap rounded-xl ' +
  'px-5 py-3 text-body font-bold leading-tight transition-colors ' +
  'disabled:opacity-50 disabled:pointer-events-none select-none';

const variants: Record<Variant, string> = {
  // Gold on near-black background: high-contrast primary action.
  primary: 'bg-gold text-bg hover:brightness-95 active:brightness-90',
  secondary:
    'bg-surface-2 text-text border-2 border-border hover:border-gold active:brightness-110',
  ghost: 'bg-transparent text-text hover:bg-surface-2 active:bg-surface',
};

/** Accessible button: ≥56px tap target, gold focus ring (global), big text. */
export function Button({
  variant = 'primary',
  block = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
