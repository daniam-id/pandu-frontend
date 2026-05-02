/**
 * Date divider for log entry groups.
 * Displays "Today", "Yesterday", or a formatted date string.
 */
interface LogEntryGroupProps {
  label: string;
}

export function LogEntryGroup({ label }: LogEntryGroupProps) {
  return (
    <div className="sticky top-0 z-10 flex items-center gap-2 py-2 px-3 bg-surface/90 backdrop-blur-sm">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-text-faint">
        {label}
      </span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}
