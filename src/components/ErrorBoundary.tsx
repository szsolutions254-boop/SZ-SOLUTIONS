/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ErrorInfo, ReactNode } from 'react';
import { RefreshCw, ShieldAlert, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
  moduleName?: string;
  fallback?: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  override state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[Module Error Boundary - ${this.props.moduleName || 'System'}] Caught exception:`, error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const moduleTitle = this.props.moduleName || 'Dashboard Module';

      return (
        <div className="w-full bg-zinc-950/90 border border-amber-500/20 rounded-2xl p-6 my-4 space-y-4 shadow-2xl font-mono text-left relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
                <ShieldAlert className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest block">
                  MODULE TELEMETRY GUARDIAN
                </span>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {moduleTitle} Intercepted
                </h3>
              </div>
            </div>

            <span className="text-[9px] px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 font-bold uppercase">
              Isolated Recovery
            </span>
          </div>

          {/* Body Info */}
          <div className="space-y-2">
            <p className="text-xs text-zinc-300 font-sans leading-relaxed">
              The remaining system operations continue running normally. The <strong>{moduleTitle}</strong> encountered a temporary state exception and was safely caught to prevent rendering interruption.
            </p>

            {this.state.error && (
              <div className="p-3 bg-black/60 border border-white/5 rounded-xl text-[10px] text-zinc-400 space-y-1 overflow-x-auto max-h-32 font-mono">
                <span className="text-amber-400 font-bold block">EXCEPTION LOG:</span>
                <p className="text-red-400">{this.state.error.message || this.state.error.toString()}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={this.handleReset}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center gap-2 shadow-lg shadow-amber-500/10"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Module</span>
            </button>

            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Full System Reset</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function ModuleErrorBoundary({
  children,
  moduleName,
  fallback,
  onReset
}: Props) {
  return (
    <ErrorBoundary moduleName={moduleName} fallback={fallback} onReset={onReset}>
      {children}
    </ErrorBoundary>
  );
}

export default ErrorBoundary;
