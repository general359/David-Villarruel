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
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Sorted Ventures ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Something interrupted this view. Please reload to continue.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          friendlyMessage = parsed.error.includes('permission')
            ? 'Access restricted: please sign in with an authorized Sorted Ventures operator account.'
            : parsed.error;
        }
      } catch {
        // Non-JSON error message; keep default concise copy
      }

      return (
        <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#FAF8F4] border border-[#2B2F36] p-8">
            <p className="font-mono text-xs tracking-wider text-[#C85A28] mb-3">
              Operational Notice
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight mb-3">
              Unable to load this section
            </h1>
            <p className="text-sm text-[#5A606B] leading-relaxed mb-6">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-sm font-medium hover:bg-[#1e2126] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
