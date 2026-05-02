import { Skeleton } from '@/components/ui/skeleton';

/**
 * Loading skeleton for the AI log panel.
 * Renders 5 placeholder rows matching LogEntry shape.
 */
export function AILogSkeleton() {
  return (
    <div className="space-y-3 py-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-2.5 items-start px-1">
          <Skeleton className="w-2 h-2 rounded-full mt-1.5 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-10" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-2.5 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
