# Driver App — Architecture & Feature Specification

> Staging document. Will move with the folder when extracted to the dedicated repo.

---

## 1. Scope & Boundaries

### In Scope (MVP)

| Feature | Priority | Description |
|---------|----------|-------------|
| Assigned Orders List | P1 | Real-time list of orders assigned to this courier via Firestore `orders` collection |
| Order Detail View | P1 | Pickup & dropoff address, contact info, package notes, lat/lng |
| Status Update | P1 | Toggle: `assigned` → `picked_up` → `in_transit` → `delivered` or `failed` |
| Obstacle Report | P1 | Photo upload (≤5 MB) + type + severity + description → `POST /obstacles/report` |
| Live Location | P1 | `navigator.geolocation.watchPosition` → `POST /driver/location` every 10–30 s |
| Route Overview | P2 | Map with current position + pickup + dropoff + polyline (Google Maps JS API) |
| Turn-by-Turn | P2 | Step-by-step instructions (text + arrow icons), no voice |

### Out of Scope

- Chat with dispatcher (obstacle report is sufficient for MVP)
- Push notifications (rely on Firestore real-time + in-app toasts)
- Offline-first PWA with service worker (graceful degradation only)
- Complex batching / multi-order routing logic (backend responsibility)
- Direct Gemini AI calls

---

## 2. Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Build Tool | Vite 5.x | Fast HMR, same as dispatcher |
| Framework | React 18 + TypeScript (strict) | Consistency with parent repo |
| Styling | Tailwind CSS 3.4 | Reuse `DESIGN.md` tokens |
| Forms | react-hook-form + zod | Proven in dispatcher `OrderForm` |
| Maps | Google Maps JS API (loader) | Lighter than `@react-google-maps/api`; fine for 1 map view |
| Real-time | Firebase v9 modular SDK (Firestore `onSnapshot`) | Same backend data layer |
| HTTP | Axios | Same `api.ts` pattern as dispatcher |
| Toast | Sonner | Same toast system as dispatcher |
| Icons | Lucide React | Same icon library |

---

## 3. File Structure (Planned)

```
driver/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes.tsx
│   ├── pages/
│   │   ├── LoginPage.tsx          # Phone number / simple auth stub
│   │   ├── OrdersPage.tsx         # Assigned orders list (main screen)
│   │   ├── OrderDetailPage.tsx    # Single order detail + status controls
│   │   ├── RoutePage.tsx          # Map + turn-by-turn instructions
│   │   └── ReportObstaclePage.tsx # Standalone obstacle report form
│   ├── components/
│   │   ├── OrderCard.tsx          # Compact list item for OrdersPage
│   │   ├── StatusBadge.tsx        # Colored badge: assigned/picked_up/etc.
│   │   ├── RouteOverview.tsx      # Mini map with markers + polyline
│   │   ├── TurnByTurn.tsx         # Step list with arrow icons
│   │   ├── ObstacleForm.tsx       # Photo upload + type + severity + desc
│   │   ├── LiveLocationToggle.tsx # Toggle + status indicator
│   │   └── Navbar.tsx             # Bottom nav: Orders / Route / Report / Profile
│   ├── hooks/
│   │   ├── useDriverOrders.ts     # Listen to orders where courierId == currentDriver
│   │   ├── useLiveLocation.ts     # Geolocation watcher with cleanup
│   │   ├── useFirestoreDoc.ts     # Generic single-doc onSnapshot hook
│   │   └── useDriverProfile.ts    # Current courier doc from Firestore
│   ├── services/
│   │   ├── firebase.ts            # Firebase init (same config as dispatcher)
│   │   ├── api.ts                 # Axios instance + endpoints
│   │   └── queryClient.ts         # React Query defaults + error toast
│   ├── types/
│   │   └── domain.ts              # Order, Courier, Obstacle, LocationUpdate
│   ├── utils/
│   │   ├── formatTime.ts          # Relative timestamps (reuse from dispatcher)
│   │   ├── formatDistance.ts      # "450 m" / "1.2 km"
│   │   └── polyline.ts            # Google polyline decoder (copy from dispatcher)
│   └── styles/
│       └── index.css              # Tailwind directives + CSS vars (copy tokens)
└── public/
    └── favicon.svg
```

---

## 4. Data Flow

### Read Flow (Orders, Profile)

```
OrdersPage mounts
  → useDriverOrders() calls useFirestoreDoc('orders', { courierId: 'DRIVER_ID' })
    → onSnapshot on Firestore 'orders' collection
      → React state update
        → OrderCard list re-renders
```

### Write Flow (Status Update)

```
Courier taps "Picked Up"
  → OrderDetailPage calls api.updateOrderStatus(orderId, 'picked_up')
    → POST /api/v1/orders/:id/status
      → Backend writes to Firestore
        → onSnapshot fires → UI updates automatically
```

### Live Location Flow

```
LiveLocationToggle ON
  → navigator.geolocation.watchPosition(callback)
    → Every 15s, POST /api/v1/driver/location
      → Backend writes to Firestore 'couriers/{id}'
        → Dispatcher dashboard sees courier move in real-time
```

---

## 5. API Endpoints (Frontend → Backend)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/v1/orders?courierId={id}` | Fetch assigned orders (initial load) |
| `POST` | `/api/v1/orders/:id/status` | Update order status |
| `POST` | `/api/v1/obstacles/report` | Report obstacle (FormData, multipart) |
| `POST` | `/api/v1/driver/location` | Broadcast GPS location |
| `GET` | `/api/v1/routes/:orderId` | Fetch route polyline + turn-by-turn steps |

---

## 6. Design Tokens (from DESIGN.md)

Reuse all tokens. Mobile-specific additions:

- **Bottom nav height:** 64px (safe area + 44px touch target)
- **Card padding:** 16px (same)
- **Status badge sizes:** sm (mobile), md (tablet)
- **Map height:** 40vh on mobile, 60vh on tablet

---

## 7. Responsive Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| Mobile (default) | 320px–767px | Single column, bottom nav, full-width cards |
| Tablet | 768px–1023px | Two-column on OrdersPage, side nav |
| Desktop | 1024px+ | Not primary target; same as tablet but wider |

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Geolocation permission denied | Live location broken | Fallback: manual "Arrived" button; show warning banner |
| Mobile browser throttles GPS | Location updates lag | Increase interval to 30s; batch updates |
| Photo upload >5 MB on slow 3G | Upload fails | Client-side compression before upload; progress indicator |
| Firebase quota exceeded | Real-time sync stops | Implement exponential backoff retry; offline toast |
| Google Maps JS API key missing | Map blank | Show static fallback with pickup/dropoff addresses |

---

## 9. Extraction Checklist

When moving to `pandu-driver-frontend` repo:

- [ ] `mv driver/ ../pandu-driver-frontend/`
- [ ] Update `package.json` name → `pandu-driver-frontend`
- [ ] Remove `"../DESIGN.md"` relative references; copy tokens inline or publish package
- [ ] Initialize new git repo + push to GitHub
- [ ] Set up Firebase Hosting project `pandu-driver-2026`
- [ ] Update CORS on backend to allow new domain
