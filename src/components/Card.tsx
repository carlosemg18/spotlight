import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Show the signature warm "spotlight" glow behind the card (SPEC §14). */
  spotlight?: boolean;
  children: ReactNode;
}

/** Surface container with generous padding and a strong border. */
export function Card({
  spotlight = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border-2 border-border bg-surface p-5 ${
        spotlight ? 'spotlight-glow' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
