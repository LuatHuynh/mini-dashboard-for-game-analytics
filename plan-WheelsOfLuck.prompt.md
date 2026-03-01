## Plan: Mini Game Analytics Dashboard

**TL;DR:** Build a fullstack game analytics dashboard with a NestJS backend (in-memory storage, REST + WebSocket via socket.io) and a Next.js frontend (MUI + TailwindCSS + Chart.js). The bonus feature will be **Real-time Updates** since socket.io is already in the tech stack. TypeScript throughout.

---

**Steps**

### 1. Project Scaffold

- Initialize monorepo at repo root with `backend/` and `frontend/` folders
- `backend/`: `nest new backend` with TypeScript
- `frontend/`: `npx create-next-app@latest frontend` with TypeScript + Tailwind
- Add `README.md`, `PROCESS.md` stubs at root

---

### 2. Backend — Data Model & In-Memory Store

- Define `AnalyticsEntry` TypeScript interface/class in `backend/src/analytics/analytics.model.ts`:
  - `id: string` (uuid)
  - `game: string`
  - `event: string` (e.g. `"level_complete"`, `"purchase"`, `"session_start"`)
  - `value: number` (score, revenue amount, duration, etc.)
  - `platform: string` (`"ios" | "android" | "web"`)
  - `timestamp: string` (ISO date)
- Create `AnalyticsService` with a plain `AnalyticsEntry[]` array as in-memory store; seed with ~10 fake entries on startup

---

### 3. Backend — REST Endpoints

Implement `AnalyticsController` + `AnalyticsService` in `backend/src/analytics/`:

| Method | Path                 | Description                                                                                      |
| ------ | -------------------- | ------------------------------------------------------------------------------------------------ |
| `GET`  | `/analytics`         | Return all entries; support query params `game`, `event`, `platform`, `from`, `to` for filtering |
| `POST` | `/analytics`         | Create entry; validate with `class-validator` DTO                                                |
| `GET`  | `/analytics/summary` | Return `{ total, avgValue, byGame, byPlatform, byEvent }` aggregated stats                       |

- Use `class-validator` + `class-transformer` for DTO validation
- Global `ValidationPipe` in `main.ts`
- CORS enabled for `http://localhost:3000`

---

### 4. Backend — WebSocket Gateway

- Create `AnalyticsGateway` in `backend/src/analytics/analytics.gateway.ts` using `@WebSocketGateway` from `@nestjs/websockets` + socket.io
- After every `POST /analytics`, emit `analytics:new` event with the new entry to all connected clients
- Also emit `analytics:summary` with updated summary on each new entry

---

### 5. Frontend — Project Structure

```
frontend/src/
├── app/
│   └── page.tsx              ← dashboard page
├── components/
│   ├── AnalyticsTable.tsx    ← MUI DataGrid or Table
│   ├── SummaryCards.tsx      ← MUI Cards for stats
│   ├── AddEntryForm.tsx      ← MUI form + react-hook-form
│   ├── FilterBar.tsx         ← MUI inputs for filtering
│   └── AnalyticsChart.tsx    ← Chart.js bar/line chart
├── hooks/
│   ├── useAnalytics.ts       ← fetch + filter logic
│   └── useSocket.ts          ← socket.io-client connection
├── services/
│   └── api.ts                ← axios/fetch wrapper for backend
└── types/
    └── analytics.ts          ← shared TS types
```

---

### 6. Frontend — API Service & Types

- `services/api.ts`: typed async functions `getAnalytics(filters)`, `postAnalytics(entry)`, `getSummary()`
- `types/analytics.ts`: mirror the backend model (`AnalyticsEntry`, `AnalyticsSummary`, `FilterParams`)

---

### 7. Frontend — Core Components

- **`SummaryCards`**: Row of 4 MUI `Card` components showing `Total Events`, `Avg Value`, `Top Game`, `Top Platform` — data from `GET /analytics/summary`
- **`FilterBar`**: MUI `Select` for `game`/`platform`/`event`, `DatePicker` for range — updates query state
- **`AnalyticsTable`**: MUI `Table` (or `DataGrid`) displaying filtered entries with columns: Game, Event, Platform, Value, Timestamp
- **`AddEntryForm`**: MUI `Dialog` with form fields; on submit calls `POST /analytics`
- **`AnalyticsChart`**: Chart.js `Bar` chart showing event counts per game, rendered via `react-chartjs-2`

---

### 8. Frontend — Real-time via Socket.io

- `hooks/useSocket.ts`: connects to backend with `socket.io-client`; listens to `analytics:new` → appends to local state; listens to `analytics:summary` → updates summary
- No page refresh needed — live indicator badge ("Live") in header using MUI `Chip`

---

### 9. Styling & Layout

- Next.js app shell with MUI `AppBar` (title + Live badge) and `Container`
- TailwindCSS for spacing/layout utilities between MUI components
- Responsive: single-column on mobile, 2-col grid on tablet, full layout on desktop
- No dark mode required (not chosen as bonus)

---

### 10. Documentation

- **`README.md`**: prerequisites, run instructions for backend & frontend, all API endpoints with example request/response
- **`PROCESS.md`**: tech stack rationale, 8-10 AI prompt examples, time breakdown, trade-offs, known limitations
- 2-3 screenshots in `README.md`

---

**Verification**

```bash
# Backend
cd backend && npm install && npm run dev   # → http://localhost:3001

# Frontend
cd frontend && npm install && npm run dev  # → http://localhost:3000

# Manual checks:
# 1. Dashboard loads with seeded data in table + summary cards + chart
# 2. Add entry form submits → new row appears in real-time (no refresh)
# 3. Filter by game/platform → table updates
# 4. GET /analytics/summary returns correct aggregates
# 5. WebSocket "Live" badge is green when connected
```

---

**Decisions**

- **Real-time bonus** chosen because socket.io is already in the tech stack — zero extra cost
- **In-memory store** seeded with 10 fake entries so the dashboard is non-empty on first load
- **MUI DataGrid** skipped in favor of plain MUI Table to avoid the pro-license complexity
- **react-hook-form** for form validation on the frontend to complement `class-validator` on backend
- **axios** for HTTP calls (cleaner interceptors) over raw fetch
- Backend runs on port `3001`, frontend on `3000` to avoid conflict under Next.js defaults
