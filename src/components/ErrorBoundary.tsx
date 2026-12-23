import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('StyleHub ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#1B1B1B] border border-[#313030] p-6 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#68000E] text-[#FFDAD7] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-[20px] font-bold text-white">Something went wrong</h1>
            <p className="text-[13px] text-[#B5B5B5] break-words max-h-32 overflow-y-auto">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold hover:bg-[#E8C176] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload StyleHub
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
