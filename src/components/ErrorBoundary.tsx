import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface ErrorBoundaryProps {
  resetKey: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Error inesperado al renderizar el módulo.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is contained to the active module boundary.
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section className="error-panel" role="alert">
          <div className="error-kicker">
            <AlertTriangle size={14} />
            <span>Fallo aislado en {this.props.resetKey}</span>
          </div>
          <p className="error-msg">{this.state.message}</p>
          <button className="btn-outline" onClick={this.handleRetry}>
            <RotateCw size={12} />
            <span>Reintentar</span>
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
