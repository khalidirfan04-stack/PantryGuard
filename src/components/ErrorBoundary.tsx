import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center p-gutter-xl">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-section shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-status-red-container text-on-status-red-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  error
                </span>
              </div>
              <div className="flex flex-col">
                <h1 className="font-headline text-title-lg text-light-on-surface">
                  Something went wrong
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  PantryGuard encountered an unexpected issue.
                </p>
              </div>
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                refresh
              </span>
              <span className="font-body text-label-lg">Try Again</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
