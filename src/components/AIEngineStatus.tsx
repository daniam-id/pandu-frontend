import { useQuery } from '@tanstack/react-query';
import { Gauge } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { checkHealth } from '@/services/api';

/**
 * Backend AI engine health badge.
 *
 * Polls the backend `/health` endpoint every 30 seconds.
 * Falls back to red "Offline" on network or server errors.
 */
export function AIEngineStatus() {
  const { data: healthy } = useQuery({
    queryKey: ['health'],
    queryFn: checkHealth,
    refetchInterval: 30_000,
    retry: 1,
    staleTime: 30_000,
  });

  const isUp = healthy ?? false;

  return (
    <Badge
      variant="outline"
      className={
        isUp
          ? 'border-brand-accent/40 text-brand-accent bg-brand-primary-hover'
          : 'border-status-error/40 text-status-error bg-status-error/10'
      }
    >
      <Gauge className="w-3 h-3" aria-hidden="true" />
      <span className="hidden sm:inline">AI Engine</span>
    </Badge>
  );
}
