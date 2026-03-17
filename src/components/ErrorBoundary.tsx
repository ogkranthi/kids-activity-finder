import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('KidsFinder error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-illustration">😵</div>
          <h2>Something went wrong</h2>
          <p>KidsFinder hit an unexpected error. Try refreshing the page.</p>
          <button
            className="register-btn"
            onClick={() => { this.setState({ hasError: false, error: null }); }}
          >
            Try again
          </button>
          {import.meta.env.DEV && this.state.error && (
            <pre className="error-details">{this.state.error.message}</pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
