import { navItem, SETTINGS_ITEM, type ViewId } from './nav';

interface HeaderProps {
  current: ViewId;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
}

/**
 * App header: the "Spotlight" wordmark and a gear that opens Settings
 * (SPEC §3 — settings live behind a gear in the header). On the Settings
 * screen the gear becomes a Close control.
 */
export function Header({ current, onOpenSettings, onCloseSettings }: HeaderProps) {
  const onSettings = current === 'settings';
  const section = navItem(current);

  return (
    <header
      className="sticky top-0 z-30 border-b-2 border-border bg-bg/95 backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      {/* The header is fixed-slot chrome: its text uses stable sizes (not the
          scaling content sizes) so the wordmark and action button always fit a
          narrow phone, even at 1.5× text. The 56px tap target is preserved. */}
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="text-[26px] leading-none">
            🔦
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-[22px] font-bold text-text">
              Spotlight
            </span>
            <span className="block truncate text-[14px] text-text-muted">
              {section.label}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSettings ? onCloseSettings : onOpenSettings}
          aria-label={onSettings ? 'Close Settings' : `Open ${SETTINGS_ITEM.label}`}
          className="inline-flex min-h-tap min-w-tap shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-border bg-surface-2 px-4 text-[16px] font-bold text-text"
        >
          <span aria-hidden="true" className="text-[18px]">
            {onSettings ? '✕' : SETTINGS_ITEM.icon}
          </span>
          <span>{onSettings ? 'Close' : 'Settings'}</span>
        </button>
      </div>
    </header>
  );
}
