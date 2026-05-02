import { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

/**
 * Global React Query client with sensible defaults for the dashboard.
 *
 * - `retry: 1`      — one automatic retry to smooth transient blips
 * - `staleTime: 30s` — cache stays fresh for 30s to reduce re-fetch churn
 * - Global `onError` — every mutation failure surfaces as a sonner toast
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
      onError: (error: unknown) => {
        toast.error('Terjadi kesalahan. Silakan coba lagi.');
        // eslint-disable-next-line no-console
        console.error('Mutation failed:', error);
      },
    },
  },
});
