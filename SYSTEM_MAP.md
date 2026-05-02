# Project Summary
- Tujuan aplikasi: Dashboard web real-time yang memvisualisasikan pergerakan kurir, status pesanan, dan keputusan routing AI secara langsung tanpa perlu refresh. Dilengkapi juga dengan Simulator Antarmuka Kurir.
- Tech stack utama: React.js, Vite, Tailwind CSS, Google Maps API, Firebase SDK (Firestore listeners), Axios, React Query, shadcn/ui.
- Entrypoint utama: `src/main.tsx` (yang melakukan mounting `src/App.tsx` dan React Router).

# Architecture Overview
- Layer/struktur utama:
  - Views/UI (Components & Pages): `src/components/`, `src/pages/`
  - Routes: `src/routes.tsx`
  - Data Access/Hooks (Client State & Real-time): `src/hooks/`
  - Services/Adapter (API & Firebase init): `src/services/`
  - Utilities & Types: `src/utils/`, `src/types/`
- Pola arsitektur yang dipakai: Real-time event-driven UI. Pembacaan data dilakukan secara real-time dari Firestore (`onSnapshot`), sementara penulisan/mutasi data (Command) dilakukan via REST API ke backend. Frontend tidak memuat logika AI atau routing kompleks; semuanya di-offload ke backend.

# Key File Index
- `src/main.tsx`: Entrypoint aplikasi React.
- `src/App.tsx`: Global root yang mengatur ErrorBoundary, QueryClientProvider, dan Toaster.
- `src/routes.tsx`: Konfigurasi React Router (`/` untuk Dashboard, `/simulator` untuk Courier Simulator).
- `src/pages/DashboardPage.tsx`: Layout utama yang menggabungkan `ControlPanel`, `MapView`, dan `AILogPanel`.
- `src/pages/SimulatorPage.tsx`: Halaman mandiri (standalone) bagi operator kurir untuk melaporkan rintangan (obstacle).
- `src/services/api.ts`: Kumpulan fungsi untuk interaksi REST API ke backend (`dispatchOrder`, `reportObstacle`, `simulateTraffic`, `checkHealth`).
- `src/services/firebase.ts`: Inisialisasi SDK Firebase (app, db, storage).
- `src/hooks/useCouriers.ts`: Hook spesifik untuk melisten koleksi `couriers` di Firestore secara live.
- `src/hooks/useOrders.ts`: Hook spesifik untuk melisten koleksi `orders` di Firestore secara live.
- `src/hooks/useAILogs.ts`: Hook spesifik untuk melisten koleksi `ai_decision_logs` secara live (dibatasi 100 entri).
- `src/hooks/useFirestoreCollection.ts`: Generic hook pembungkus `onSnapshot` yang menangani memory management (unsubscribe) untuk real-time data sync.

# Flow Map
1. **Real-time Data Read Flow (Query):**
   - Trigger: Komponen (misal `DashboardPage`) dirender.
   - Hook: Memanggil `useCouriers`, `useOrders`, `useAILogs`.
   - Data Access: Fungsi ini membungkus `useFirestoreCollection`, yang melakukan attach `onSnapshot` ke Firestore (`src/services/firebase.ts`).
   - Database: Firebase Firestore.
   - UI Update: Perubahan di Firestore men-trigger update state di React, dan UI (seperti peta dan log AI) di-render ulang.
   
2. **Data Write Flow (Command - ex: Dispatch Order/Report Obstacle):**
   - Trigger: User men-submit form (misal `OrderForm` atau `SimulatorPage`).
   - Handler/Component: Validasi form lokal (menggunakan zod), lalu memanggil fungsi service.
   - Service/Adapter: `src/services/api.ts` mengambil payload/FormData dan melakukan HTTP POST via `axios`.
   - Backend/API: Backend Cloud Run memproses logika, dan melakukan penulisan ke Firestore.
   - UI Update: Begitu Firestore berubah, aliran Read Flow (1) mengambil alih untuk mengupdate antarmuka.

# Known Gaps
- Komponen internal shadcn/ui atau primitive seperti map polylines dan markers tidak dipetakan dalam-dalam di sini, karena merupakan presentational component belaka.
- Konfigurasi module bundler (Vite, Tailwind, PostCSS) dan file env ada di luar siklus data layer.
- Backend routing logic dan pemanggilan Gemini AI berjalan secara asynchronous di luar konteks frontend ini.
