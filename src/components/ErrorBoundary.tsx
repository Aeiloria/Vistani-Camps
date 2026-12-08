import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F3EF] text-[#2D3038] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 shadow-xs space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-[#F8ECEE] text-[#6E2B3A] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="font-display text-lg font-semibold text-[#2D3038]">
                  Archive Interrupted
                </h2>
                <p className="text-sm text-[#52555E]">
                  The compendium encountered a runtime issue while reading or saving data.
                </p>
              </div>
            </div>
            <p className="text-xs font-mono bg-[#F4F3EF] border border-[#DFDBD2] rounded-md p-3 text-[#4B4E57] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Return to Compendium
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
