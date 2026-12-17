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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this section.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = `Database access notice: ${parsed.error}`;
        }
      } catch {
        friendly = this.state.message;
      }

      return (
        <div className="min-h-screen royal-beige-canvas text-[#F6EFE6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full royal-beige-surface rounded-xl border border-[#E2BA82]/35 p-8 text-center space-y-5">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E2BA82]">
              HAMED&apos;S ROYAL
            </p>
            <h1 className="font-serif-display text-3xl text-[#FAF3EA]">
              We encountered a brief interruption
            </h1>
            <p className="text-sm text-[#E9DDD0]/80 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-chocolate px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer whitespace-nowrap"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
