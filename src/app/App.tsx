import { useEffect, useRef, useState } from 'react';
import { BottomNav } from './BottomNav';
import { ErrorBoundary } from './ErrorBoundary';
import { Header } from './Header';
import { navItem, type ViewId } from './nav';
import { useSettings } from './SettingsContext';
import { SpeakScreen } from '../features/speak/SpeakScreen';
import { ShadowScreen } from '../features/shadow/ShadowScreen';
import { VocabScreen } from '../features/vocab/VocabScreen';
import { InterviewScreen } from '../features/interview/InterviewScreen';
import { ProgressScreen } from '../features/progress/ProgressScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';

function renderView(view: ViewId) {
  switch (view) {
    case 'speak':
      return <SpeakScreen />;
    case 'shadow':
      return <ShadowScreen />;
    case 'vocab':
      return <VocabScreen />;
    case 'interview':
      return <InterviewScreen />;
    case 'progress':
      return <ProgressScreen />;
    case 'settings':
      return <SettingsScreen />;
  }
}

export function App() {
  const { ready } = useSettings();
  const [current, setCurrent] = useState<ViewId>('speak');
  // Where the gear was opened from, so "Close" returns there.
  const lastSection = useRef<ViewId>('speak');
  const mainRef = useRef<HTMLElement>(null);

  const navigate = (id: ViewId) => {
    if (id !== 'settings') lastSection.current = id;
    setCurrent(id);
  };
  const openSettings = () => setCurrent('settings');
  const closeSettings = () => setCurrent(lastSection.current);

  // On view change: update the page title and move focus to the main region so
  // screen-reader and keyboard users land in the new content.
  useEffect(() => {
    document.title = `Spotlight — ${navItem(current).label}`;
    mainRef.current?.focus();
  }, [current]);

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-2xl flex-col">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <Header
        current={current}
        onOpenSettings={openSettings}
        onCloseSettings={closeSettings}
      />

      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        aria-label={`${navItem(current).label} section`}
        className="flex-1 px-4 py-5 outline-none"
      >
        {ready ? (
          // Key by view so navigating away clears a screen-level error.
          <ErrorBoundary key={current}>{renderView(current)}</ErrorBoundary>
        ) : (
          <p className="text-body text-text-muted" aria-live="polite">
            Loading…
          </p>
        )}
      </main>

      {/* The gear-driven Settings screen sits outside the five-tab model, so
          hide the bottom nav's active state while it's open. */}
      <BottomNav
        current={current === 'settings' ? lastSection.current : current}
        onNavigate={navigate}
      />
    </div>
  );
}
