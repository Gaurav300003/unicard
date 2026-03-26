import React, { Component, ErrorInfo, ReactNode } from 'react';

export default class ErrorBoundary extends Component<any, any> {
  state = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
          <h2 className="mb-4 text-2xl font-bold text-red-600">Something went wrong</h2>
          <p className="mb-6 max-w-md text-slate-600">
            An unexpected error occurred.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-full bg-slate-900 px-6 py-2 font-bold text-white transition-all hover:bg-slate-800"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return (this as any).props.children;
  }
}
