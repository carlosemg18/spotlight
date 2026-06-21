import { NAV_ITEMS, type ViewId } from './nav';

interface BottomNavProps {
  current: ViewId;
  onNavigate: (id: ViewId) => void;
}

/**
 * Large-target bottom navigation (SPEC §3). Each item pairs an icon with a
 * visible text label, is ≥56px tall, and exposes aria-current for the active
 * tab. Rendered as a labelled <nav> landmark for screen readers.
 */
export function BottomNav({ current, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="sticky bottom-0 z-30 border-t-2 border-border bg-surface/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Fixed-slot chrome: icon and label use stable px sizes (not scaling
          content sizes) so all five tabs always fit a narrow phone, even at
          1.5× text. Tap targets stay ≥56px. */}
      <ul className="mx-auto flex max-w-2xl items-stretch justify-between">
        {NAV_ITEMS.map((item) => {
          const active = item.id === current;
          return (
            <li key={item.id} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-tap w-full flex-col items-center justify-center gap-1 px-0.5 py-2 font-bold transition-colors ${
                  active ? 'text-gold' : 'text-text-muted hover:text-text'
                }`}
              >
                <span aria-hidden="true" className="text-[24px] leading-none">
                  {item.icon}
                </span>
                <span className="max-w-full truncate text-[13px]">
                  {item.label}
                </span>
                {/* Active indicator that doesn't rely on color alone. */}
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-1 w-6 rounded-full ${
                    active ? 'bg-gold' : 'bg-transparent'
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
