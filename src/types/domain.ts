import type { Timestamp } from 'firebase/firestore';

/** Generic geo coordinate pair used across the domain. */
export interface LatLng {
  lat: number;
  lng: number;
}

/** Courier entity from Firestore `couriers` collection. */
export interface Courier {
  id: string;
  name: string;
  status: 'idle' | 'delivering' | 'rerouted';
  assignedOrderIds?: string[];
  position?: LatLng;
  routePolyline?: string;
  lastUpdated?: Timestamp;
}

/** Order entity from Firestore `orders` collection. */
export interface Order {
  id: string;
  pickup: LatLng & { address?: string };
  dropoff: LatLng & { address?: string };
  status: 'pending' | 'dispatched' | 'in_transit' | 'completed' | 'cancelled';
  assignedCourierId?: string;
  createdAt?: Timestamp;
}

/** AI decision log entry from Firestore `ai_decision_logs` collection. */
export interface AILog {
  id: string;
  timestamp: Timestamp;
  message: string;
  severity: 1 | 2 | 3 | 4 | 5;
  action: string;
  courierId?: string;
  orderId?: string;
  metadata?: Record<string, unknown>;
}

/** Obstacle report entity (returned from API, not necessarily Firestore). */
export interface Obstacle {
  id: string;
  courierId: string;
  photoUrl?: string;
  location: LatLng;
  description: string;
  type?: string;
  severity?: 1 | 2 | 3 | 4 | 5;
  reportedAt: Timestamp;
}

/** Payload for dispatching a new order via REST API. */
export interface DispatchOrderPayload {
  pickup: LatLng;
  dropoff: LatLng;
  priority?: 'normal' | 'high' | 'urgent';
}
