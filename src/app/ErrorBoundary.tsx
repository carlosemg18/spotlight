import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/**
 * Keeps a crash in one screen from blanking the whole app. Shows a legible,
 * high-contrast fallback with a way to recover. Offline-safe (no network).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Spotlight] Screen error:', error, info.componentStack);
  }

  handleReset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="m-4 rounded-2xl border-2 border-coral bg-surface p-6 text-text"
        >
          <h2 className="text-h3 text-text">Something went wrong</h2>
          <p className="mt-2 text-body text-text-muted">
            This screen hit an unexpected error. Your saved data is safe.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="min-h-tap rounded-xl bg-gold px-5 text-body font-bold text-bg"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-tap rounded-xl border-2 border-border bg-surface-2 px-5 text-body font-bold text-text"
            >
              Reload the app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
