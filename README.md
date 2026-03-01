# Game Analytics Dashboard

A fullstack real-time game analytics dashboard built with **NestJS** (backend) and **Next.js** (frontend).

## Screenshots

![Dashboard Overview](screenshots/main_page.png)

![Add Entry & Real-time Update](screenshots/add_entry.png)

---

## Prerequisites

- **Node.js** v20+
- **npm** v9+

---

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at **http://localhost:3001**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:3000**

> Run the backend **before** the frontend.

---

## API Endpoints

### `GET /analytics`

Fetch analytics entries. Supports optional query parameters:

| Param      | Type   | Description                         |
| ---------- | ------ | ----------------------------------- |
| `game`     | string | Filter by game name (partial match) |
| `event`    | string | Filter by event type                |
| `platform` | string | `ios` \| `android` \| `web`         |
| `from`     | string | ISO date — entries after this time  |
| `to`       | string | ISO date — entries before this time |

**Example:**

```
GET /analytics?platform=ios&event=purchase
```

**Response:** `AnalyticsEntry[]`

```json
[
  {
    "id": "uuid",
    "game": "Wheels of Luck",
    "event": "purchase",
    "value": 42.5,
    "platform": "ios",
    "timestamp": "2026-03-01T10:00:00.000Z"
  }
]
```

---

### `POST /analytics`

Create a new analytics entry.

**Request body:**

```json
{
  "game": "Wheels of Luck",
  "event": "level_complete",
  "value": 75,
  "platform": "android"
}
```

**Response:** `AnalyticsEntry` (201 Created)

---

### `GET /analytics/summary`

Returns aggregated statistics.

**Response:**

```json
{
  "total": 20,
  "avgValue": 53.21,
  "byGame": { "Wheels of Luck": 6, "Dragon Blast": 5 },
  "byPlatform": { "ios": 8, "android": 7, "web": 5 },
  "byEvent": { "purchase": 4, "session_start": 5 }
}
```

---

## WebSocket Events

The backend exposes a socket.io server on `http://localhost:3001`.

| Event               | Direction       | Payload            |
| ------------------- | --------------- | ------------------ |
| `analytics:new`     | server → client | `AnalyticsEntry`   |
| `analytics:summary` | server → client | `AnalyticsSummary` |

---

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── analytics/
│   │   │   ├── dto/create-analytics.dto.ts
│   │   │   ├── analytics.controller.ts
│   │   │   ├── analytics.gateway.ts
│   │   │   ├── analytics.model.ts
│   │   │   ├── analytics.module.ts
│   │   │   └── analytics.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── nest-cli.json
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   └── globals.css
    │   ├── components/
    │   │   ├── AddEntryForm.tsx
    │   │   ├── AnalyticsChart.tsx
    │   │   ├── AnalyticsTable.tsx
    │   │   ├── FilterBar.tsx
    │   │   ├── MuiProvider.tsx
    │   │   └── SummaryCards.tsx
    │   ├── hooks/
    │   │   ├── useAnalytics.ts
    │   │   └── useSocket.ts
    │   ├── services/
    │   │   └── api.ts
    │   └── types/
    │       └── analytics.ts
    ├── next.config.js
    ├── tailwind.config.js
    └── package.json
```
