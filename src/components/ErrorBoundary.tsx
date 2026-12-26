import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCcw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      let displayMessage = "Something went wrong. Please try again later.";
      let isFirestoreError = false;
      let firestoreDetails = null;

      try {
        if (this.state.errorInfo) {
          const parsed = JSON.parse(this.state.errorInfo);
          if (parsed.error && parsed.operationType) {
            isFirestoreError = true;
            firestoreDetails = parsed;
            displayMessage = `Database Error: ${parsed.error}`;
          }
        }
      } catch (e) {
        // Not a JSON error, use default or error message
        if (this.state.error?.message) {
          displayMessage = this.state.error.message;
        }
      }

      return (
        <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 font-sans">
          <div className="atmosphere" />
          <div className="max-w-md w-full glass-card rounded-3xl p-8 border border-white/10 relative z-10 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            
            <h1 className="text-2xl font-black uppercase tracking-tighter mb-2 italic">
              System Interruption
            </h1>
            
            <p className="text-sm opacity-60 mb-8 leading-relaxed">
              {displayMessage}
            </p>

            {isFirestoreError && (
              <div className="mb-8 p-4 bg-white/5 rounded-xl border border-white/5 text-left">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Technical Details</p>
                <div className="space-y-1">
                  <p className="text-[10px] opacity-50"><span className="font-bold">Operation:</span> {firestoreDetails.operationType}</p>
                  <p className="text-[10px] opacity-50"><span className="font-bold">Path:</span> {firestoreDetails.path || 'N/A'}</p>
                  <p className="text-[10px] opacity-50"><span className="font-bold">User:</span> {firestoreDetails.authInfo?.userId || 'Anonymous'}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={this.handleReset}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/90 transition-all"
              >
                <RefreshCcw className="w-4 h-4" />
                Retry
              </button>
              <button
                onClick={this.handleGoHome}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10"
              >
                <Home className="w-4 h-4" />
                Home
              </button>
            </div>
            
            <p className="mt-8 text-[8px] font-bold uppercase tracking-[0.3em] opacity-20 italic">
              One Click | Viral Vision AI
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
