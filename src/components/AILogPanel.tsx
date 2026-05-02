import { useRef, useEffect, useMemo, useState, useCallback } from 'react';
import { Brain } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { AILog } from '@/types/domain';
import { formatGroupKey } from '@/utils/formatTime';
import { LogEntry } from './LogEntry';
import { LogEntryGroup } from './LogEntryGroup';
import { AILogSkeleton } from './AILogSkeleton';
import { AILogEmpty } from './AILogEmpty';

interface AILogPanelProps {
  logs: AILog[];
  loading: boolean;
}

/**
 * Group logs by calendar day (newest-first ordering already from Firestore).
 */
function groupByDay(logs: AILog[]): [string, AILog[]][] {
  const groups = new Map<string, AILog[]>();
  for (const log of logs) {
    const key = formatGroupKey(log.timestamp.toDate());
    const arr = groups.get(key) ?? [];
    arr.push(log);
    groups.set(key, arr);
  }
  return Array.from(groups.entries());
}

/**
 * Right sidebar: live AI decision feed.
 *
 * - Groups entries by date (Today / Yesterday / …)
 * - High-severity entries (≥3) get alert styling (from LogEntry)
 * - Auto-scrolls to top when user is near top and new data arrives
 * - Keyboard accessible scroll area
 */
export function AILogPanel({ logs, loading }: AILogPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [userNearTop, setUserNearTop] = useState(true);

  // Detect scroll position
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setUserNearTop(el.scrollTop < 50);
  }, []);

  // Auto-scroll to top when new data arrives and user is near top
  useEffect(() => {
    if (userNearTop && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [logs.length, userNearTop]);

  const grouped = useMemo(() => groupByDay(logs), [logs]);

  return (
    <aside aria-label="AI decision log" className="flex flex-col min-h-[300px]">
      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardHeader className="p-4 pb-2 shrink-0">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="w-4 h-4 text-brand-primary" aria-hidden="true" />
            AI Decision Log
          </CardTitle>
          <CardDescription className="text-xs">
            {loading ? 'Loading…' : `${logs.length} entries`}
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0 flex-1 overflow-hidden min-h-0">
          {loading ? (
            <div className="p-4 pt-2">
              <AILogSkeleton />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-4 pt-2">
              <AILogEmpty />
            </div>
          ) : (
            <ScrollArea
              ref={scrollRef}
              onScroll={handleScroll}
              className="h-full p-4 pt-2"
            >
              <div role="list">
                {grouped.map(([dateLabel, dayLogs]) => (
                  <div key={dateLabel}>
                    <LogEntryGroup label={dateLabel} />
                    <div className="space-y-0.5">
                      {dayLogs.map((log) => (
                        <LogEntry key={log.id} log={log} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </aside>
  );
}
