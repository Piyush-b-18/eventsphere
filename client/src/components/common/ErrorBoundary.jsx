import { Component } from 'react';

// Catches any crash in the app and shows a friendly screen instead of a white page
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-gray-600">Please refresh the page or go back to the home page.</p>
          <a href="/" className="mt-6 inline-block rounded-full bg-primary px-5 py-2 font-medium text-white">
            Go home
          </a>
          {import.meta.env.DEV && (
            <pre className="mt-6 overflow-auto rounded-lg bg-red-50 p-4 text-left text-xs text-red-800">
              {String(this.state.error?.stack || this.state.error)}
            </pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}