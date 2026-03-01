# PROCESS.md — Development Documentation

## Tech Stack Choice

### Backend: NestJS + socket.io

- **NestJS** chosen for its opinionated structure (modules/controllers/services), native TypeScript support, and built-in `class-validator` integration — great for rapid API development.
- **socket.io** specified in the tech stack; NestJS's `@nestjs/websockets` adapter makes integration seamless with zero extra config.
- **In-memory array** for storage: no setup overhead, meets requirements, seeded with 20 realistic entries on startup.

### Frontend: Next.js 16 + MUI + TailwindCSS + Chart.js

- **Next.js 16 (App Router)** for React; `'use client'` directives isolate client-only code cleanly.
- **MUI v5** for UI components (Table, Dialog, AppBar, Cards, Chips) — production-quality out of the box.
- **TailwindCSS** (preflight disabled) for layout utilities (`flex`, `gap-*`, `grid`) alongside MUI — they coexist without conflicts.
- **Chart.js + react-chartjs-2** as specified; lightweight and integrates in one component.
- **react-hook-form** for the Add Entry form — minimal re-renders, clean validation UX.
- **axios** instead of `fetch` for cleaner error handling and interceptor support.
- **react-virtual** virtualize row display for large dataset

### Alternatives Considered

- **Express** over NestJS — skipped because NestJS gives structure/DI for free
- **MUI DataGrid** — skipped (requires Pro license for key features, overkill for this)
- **Redux / Zustand** — skipped; `useState` + custom hooks sufficient for this scope
- **Prisma + PostgreSQL** — explicitly out of scope; in-memory is fine

---

## AI Tool Usage (GitHub Copilot)

### Which tool

GitHub Copilot (Claude Sonnet 4.6 via VS Code extension)

### Prompt examples

1. **Initial planning**

   > "Make a plan for this requirement and techstack" _(attached requirement.md + techstack.md)_ — generated a full 10-step implementation plan including data model, endpoint contracts, component tree, and decisions.

2. **Backend scaffold**

   > "Follow this plan and build the app" — generated `main.ts`, `app.module.ts`, `analytics.model.ts`, `analytics.service.ts`, `analytics.controller.ts`, `analytics.gateway.ts`, `analytics.module.ts`, DTO, and all config files (`package.json`, `tsconfig.json`, `nest-cli.json`) in one pass.

3. **Seed data generation**

   > Copilot generated `seedData()` in the service with random game/event/platform combinations spread across the past few hours — no prompting needed, inferred from context.

4. **Frontend types & API layer**

   > Generated `types/analytics.ts` (platform unions, entry/summary/filter interfaces) and `services/api.ts` (typed axios wrapper) from the backend model.

5. **`useSocket` hook**

   > Correctly generated `useEffect` + `useRef` pattern to avoid stale closure issues when forwarding `onNewEntry`/`onSummaryUpdate` callbacks — inferred the `optionsRef` pattern without being asked.

6. **`useAnalytics` hook**

   > Generated the combined `getAnalytics + getSummary` parallel fetch, filter dependency array, and `prependEntry`/`updateSummary` callbacks for real-time patching.

7. **MUI + Tailwind coexistence**

   > Generated `tailwind.config.js` with `corePlugins: { preflight: false }` to prevent Tailwind's base reset from breaking MUI's typography — a real integration gotcha it handled correctly.

8. **`AddEntryForm` validation**

   > Generated react-hook-form `Controller`-based form with `rules` validation matching backend DTO constraints (`min: 0` for value, `required` for all fields).

9. **Chart component registration**

   > Generated the required `ChartJS.register(...)` call with all necessary Chart.js tree-shakeable modules — a common missed step when using `react-chartjs-2`.

10. **Adjust applied component/library/technique**

    > apply virtualize row for this table, can use library like react-virtual
    > apply Autocomplete instead of Select, DatePicker instead of Input type date

11. **README API docs**
    > Generated full markdown documentation with endpoint table, request/response JSON examples, and WebSocket event table from the codebase context.

### What worked well

- Copilot consistently produced accurate TypeScript with correct generic types across the codebase
- Generated idiomatic NestJS patterns (dependency injection, decorators) without hand-holding
- Inferred the opt-in real-time pattern (prepend new WS entries without full refetch) from surrounding code context
- Produced MUI + Tailwind coexistence config correctly first try

### What didn't work / needed fixes

- Initial `useAnalytics` dependency array included the entire `filters` object, causing infinite re-renders; fixed by spreading individual filter keys as deps
- First pass of `AnalyticsChart` didn't memoize `chartData`, causing unnecessary Chart.js re-initializations; added `useMemo`
- `react-hook-form` `value` field needed explicit `onChange={(e) => field.onChange(parseFloat(e.target.value))}` since HTML inputs return strings; Copilot missed this initially

### Time saved estimate

AI assistance cut implementation time by ~60–70%. Manual typing + googling NestJS/MUI/socket.io API references would have taken 3–4x longer.

---

## Development Workflow

### Step-by-step process

1. **Planning** — Attached requirement + techstack to Copilot, generated plan, reviewed and confirmed
2. **Backend scaffold** — Created NestJS project structure, model, service, controller, gateway, module
3. **Frontend scaffold** — Created Next.js project, configured Tailwind + MUI coexistence
4. **Types & API layer** — Shared types, axios service
5. **Hooks** — `useAnalytics` (data fetching + filtering) + `useSocket` (realtime)
6. **Components** — SummaryCards, FilterBar, AnalyticsTable, AddEntryForm, AnalyticsChart
7. **Dashboard page** — Composed all components in `page.tsx` with AppBar, Live badge
8. **Docs** — README + PROCESS.md

### Time breakdown

| Phase       | Time         |
| ----------- | ------------ |
| Planning    | 10 min       |
| Backend     | 35 min       |
| Frontend    | 60 min       |
| Integration | 10 min       |
| Testing     | 10 min       |
| Docs        | 15 min       |
| **Total**   | **~140 min** |

---

## Technical Decisions

### State management

No external state library. `useState` in `page.tsx` for filters + dialog state; custom hooks encapsulate fetch/socket logic. At this scale, Context/Redux would be over-engineering.

### Filtering approach

Filters applied **server-side** (query params to backend) rather than client-side array filtering. This keeps the pattern correct for a real DB later — just add indexes.

### Real-time strategy

WebSocket events **patch** local state (`prependEntry`) rather than triggering a full refetch. Avoids unnecessary HTTP round-trips and keeps the list scroll position intact.

### Validation

- Backend: `class-validator` + NestJS `ValidationPipe` — authoritative validation
- Frontend: `react-hook-form` — fast client-side feedback before hitting the API; errors from 422 responses surfaced via `serverError` state

### Port assignment

Backend: 3001, Frontend: 3000 — avoids conflict with Next.js default (3000).

### Trade-offs made to ship

- No pagination on the table (full list rendered; fine for demo scale)
- No debounce on filter selects (instant re-fetch; acceptable at local/demo latency)
- MUI DataGrid skipped in favor of plain Table (avoids Pro license dependency)

---

## Results & Limitations

### What works

- Full CRUD: list, filter, create analytics entries
- Real-time: new entries pushed via WebSocket appear instantly without page refresh
- Summary cards update in real-time via `analytics:summary` WS event
- Chart updates when summary changes
- Live badge turns green/red based on WS connection state
- Form validation on both frontend and backend
- Seeded data so dashboard is non-empty on first load

### What's incomplete / known limitations

- No pagination — table renders all entries (fine for ≤1000 rows)
- No DELETE or UPDATE endpoints (not required)
- In-memory store resets on server restart
- No tests written (unit/e2e skipped due to time)
- No authentication/authorization (explicitly out of scope)
- Date filter uses raw datetime-local input — could be improved with a date picker component

### What I'd improve with more time

- Add MUI DataGrid with server-side pagination
- Write Jest unit tests for the service and Cypress E2E tests
- Add debounced search input for game name
- Deploy to Vercel (frontend) + Railway/Render (backend)
- Add a second chart: events over time (line chart)
