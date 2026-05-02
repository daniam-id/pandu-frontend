import axios from 'axios';
import type { DispatchOrderPayload } from '@/types/domain';

const API_BASE = import.meta.env.REACT_APP_API_BASE_URL;

/**
 * Shared axios instance for all backend REST calls.
 * Timeout 8s to fail fast during hackathon demos.
 */
const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Dispatch a new order to the backend.
 * Backend writes to Firestore → onSnapshot updates the UI.
 */
export async function dispatchOrder(payload: DispatchOrderPayload) {
  const { data } = await apiClient.post('/orders/dispatch', payload);
  return data;
}

/**
 * Report an obstacle (with photo) from the courier simulator.
 * Accepts a pre-built FormData so the caller can attach the image blob.
 */
export async function reportObstacle(formData: FormData) {
  const { data } = await apiClient.post('/obstacles/report', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/**
 * Trigger a traffic simulation anomaly on the backend.
 */
export async function simulateTraffic(payload?: Record<string, unknown>) {
  const { data } = await apiClient.post('/simulation/traffic', payload ?? {});
  return data;
}

/**
 * Lightweight backend health check.
 *
 * Hits the `/health` endpoint with a short timeout.
 * Returns `true` if the server responds (any 2xx), `false` otherwise.
 */
export async function checkHealth(): Promise<boolean> {
  try {
    await apiClient.get('/health', { timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

export default apiClient;
