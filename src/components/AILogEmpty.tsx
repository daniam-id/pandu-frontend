import { BrainCircuit } from 'lucide-react';

/**
 * Empty state shown when no AI decision logs have arrived yet.
 */
export function AILogEmpty() {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center px-4">
      <div className="relative">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-offset">
          <BrainCircuit className="w-5 h-5 text-text-muted" aria-hidden="true" />
        </div>
        {/* Pulsing status dot */}
        <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-primary" />
        </span>
      </div>
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-text-muted">Waiting for AI activity…</p>
        <p className="text-xs text-text-faint">
          Decision logs will appear here when the AI Dispatcher processes orders.
        </p>
      </div>
    </div>
  );
}
