import { AlertTriangle, Bot, ChevronRight, Route } from 'lucide-react';
import { toast } from 'sonner';
import type { AILog } from '@/types/domain';
import { formatRelative, formatClock } from '@/utils/formatTime';

interface LogEntryProps {
  log: AILog;
}

/**
 * Severity-to-icon mapping.
 */
const severityIcon: Record<AILog['severity'], typeof Bot> = {
  1: Bot,
  2: Bot,
  3: Route,
  4: AlertTriangle,
  5: AlertTriangle,
};

/**
 * Severity-to-color mapping (tail / badge / border accents).
 */
const severityColor: Record<AILog['severity'], string> = {
  1: 'bg-text-faint',
  2: 'bg-text-muted',
  3: 'bg-status-warning',
  4: 'bg-status-error',
  5: 'bg-status-error',
};

const severityBorder: Record<AILog['severity'], string> = {
  1: 'border-l-transparent',
  2: 'border-l-transparent',
  3: 'border-l-status-warning',
  4: 'border-l-status-error',
  5: 'border-l-status-error',
};

const severityBg: Record<AILog['severity'], string> = {
  1: 'hover:bg-surface-offset/30',
  2: 'hover:bg-surface-offset/40',
  3: 'bg-status-warning/5 hover:bg-status-warning/10',
  4: 'bg-status-error/5 hover:bg-status-error/10',
  5: 'bg-status-error/10 hover:bg-status-error/15',
};

const severityText: Record<AILog['severity'], string> = {
  1: 'text-text-faint',
  2: 'text-text-muted',
  3: 'text-status-warning',
  4: 'text-status-error',
  5: 'text-status-error font-semibold',
};

/**
 * Single AI decision log row.
 *
 * - Severity ≥ 3 gets alert styling (left border, tinted background, warning/error icon).
 * - Timestamp shows relative + clock time on hover (via title attribute).
 */
export function LogEntry({ log }: LogEntryProps) {
  const ts = log.timestamp.toDate();
  const Icon = severityIcon[log.severity];
  const isAlert = log.severity >= 3;

  return (
    <div
      className={`relative flex items-start gap-2.5 py-2.5 px-3 rounded-sm border-l-[3px] ${severityBorder[log.severity]} ${severityBg[log.severity]} transition-colors`}
      role="listitem"
    >
      {/* Severity dot + icon */}
      <div className="shrink-0 mt-0.5">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isAlert ? 'bg-transparent' : 'bg-surface-offset'}`}>
          <Icon
            className={`w-3.5 h-3.5 ${severityText[log.severity]}`}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        {/* Meta row */}
        <div className="flex items-center gap-2 mb-0.5">
          <time
            className="text-[10px] font-mono text-text-faint"
            dateTime={ts.toISOString()}
            title={formatClock(ts)}
          >
            {formatRelative(ts)}
          </time>
          {isAlert && (
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${severityColor[log.severity]}`} aria-hidden="true" />
          )}
        </div>

        {/* Message */}
        <p className={`text-xs leading-relaxed ${severityText[log.severity]}`}>
          {log.message}
        </p>

        {/* Action tag */}
        <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded-sm bg-surface-offset text-text-muted font-mono">
          {log.action}
        </span>

        {/* View details CTA */}
        <button
          type="button"
          className="mt-1 text-xs text-brand-primary hover:underline flex items-center gap-0.5 transition-colors"
          onClick={() => toast.info('Log detail view not yet implemented')}
        >
          View details
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
