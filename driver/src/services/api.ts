// Tujuan    : Axios HTTP client with error handling, offline retry queue, and backend API wrappers
// Caller    : OrderActions, ReportObstaclePage, useLiveLocation, RoutePage
// Dependensi: axios, sonner (toast), domain types
// Main Func : apiClient instance + fetchOrders, updateOrderStatus, reportObstacle, updateLocation, fetchRoute
// Side Effects: HTTP POST/GET, Sonner toast on errors, navigator.onLine listener for retry queue

import axios, { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { OrderStatus } from '@/types/domain';

const API_BASE = import.meta.env.REACT_APP_API_BASE_URL;

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

/* ---------- Offline retry queue for status updates ---------- */
interface QueuedUpdate {
  orderId: string;
  status: OrderStatus;
  failureReason?: string;
  attempts: number;
}

let offlineQueue: QueuedUpdate[] = [];

function processQueue() {
  if (!navigator.onLine || offlineQueue.length === 0) return;

  const remaining: QueuedUpdate[] = [];

  offlineQueue.forEach((item) => {
    if (item.attempts >= 3) {
      toast.error('Gagal memperbarui status. Mohon coba lagi.', {
        action: {
          label: 'Coba lagi',
          onClick: () => {
            item.attempts = 0;
            offlineQueue.push(item);
            processQueue();
          },
        },
      });
      return;
    }

    updateOrderStatus(item.orderId, item.status, item.failureReason)
      .then(() => {
        toast.success('Status berhasil diperbarui');
      })
      .catch(() => {
        item.attempts++;
        remaining.push(item);
      });
  });

  offlineQueue = remaining;
}

window.addEventListener('online', processQueue);

/* ---------- Interceptors ---------- */
apiClient.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const data = err.response?.data as { error?: { message?: string } } | undefined;
    const msg = data?.error?.message ?? 'Terjadi kesalahan. Coba lagi.';
    if (!navigator.onLine) {
      toast.warning('Koneksi terputus. Menunggu jaringan...');
    } else {
      toast.error(msg as string);
    }
    return Promise.reject(err);
  },
);

/* ---------- API functions ---------- */

export async function fetchOrders(courierId: string) {
  const { data } = await apiClient.get('/api/v1/orders', { params: { courierId } });
  return data.orders;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  failureReason?: string,
) {
  if (!navigator.onLine) {
    offlineQueue.push({ orderId, status, failureReason, attempts: 0 });
    toast.info('Status akan diperbarui saat koneksi kembali');
    return Promise.resolve({ queued: true });
  }

  const payload: Record<string, unknown> = { status, timestamp: new Date().toISOString() };
  if (failureReason) payload.failureReason = failureReason;

  const { data } = await apiClient.post(`/api/v1/orders/${orderId}/status`, payload);
  return data;
}

export async function reportObstacle(formData: FormData) {
  const { data } = await apiClient.post('/api/v1/obstacles/report', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateLocation(courierId: string, lat: number, lng: number) {
  const { data } = await apiClient.post('/api/v1/driver/location', {
    courierId,
    lat,
    lng,
    timestamp: new Date().toISOString(),
  });
  return data;
}

export async function fetchRoute(orderId: string) {
  const { data } = await apiClient.get(`/api/v1/routes/${orderId}`);
  return data;
}

export default apiClient;
