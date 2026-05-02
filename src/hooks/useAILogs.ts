import { useCallback } from 'react';
import { orderBy, limit } from 'firebase/firestore';
import type { AILog } from '@/types/domain';
import { useFirestoreCollection } from './useFirestoreCollection';

/**
 * Subscribe to the live `ai_decision_logs` Firestore collection.
 *
 * Ordered by `timestamp` descending and capped at 100 entries
 * to keep the AI Log Panel performant.
 *
 * Returns `{ data, loading, error }` where `data` is an array of `AILog`.
 */
export function useAILogs() {
  const constraints = [orderBy('timestamp', 'desc'), limit(100)];

  const transform = useCallback(
    (doc: { id: string; data(): Record<string, unknown> }): AILog => ({
      id: doc.id,
      ...(doc.data() as Omit<AILog, 'id'>),
    }),
    [],
  );

  return useFirestoreCollection<AILog>('ai_decision_logs', constraints, transform);
}
