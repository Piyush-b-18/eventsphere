import { Component } from 'react';

// Temporary helper: shows the crash message on the page instead of a white screen
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-3xl p-8">
          <h1 className="text-xl font-bold text-red-700">Something went wrong on this page</h1>
          <pre className="mt-4 overflow-auto rounded-lg bg-red-50 p-4 text-sm text-red-800">
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}