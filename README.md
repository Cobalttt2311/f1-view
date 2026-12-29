# Tifosi — Formula 1 Telemetry, Analytics & Historical Archive (`f1-view`)

<p align="center">
  <img src="public/assets/common/logo.png" alt="Tifosi F1 Logo" width="150" style="max-width: 100%; height: auto;"/>
</p>

**Tifosi** is a modern Formula 1 analytics web application built with **React 19**, **Vite 8**, **TanStack Query v5**, **Zustand**, and **Chart.js**. It consumes optimized, server-computed `/api/v2` endpoints from **`f1-api`** so the frontend stays fast and purely presentational.

---

## 🌐 Live Demo (Production)

- **Live Web App:** [https://f1-view-nine.vercel.app/dashboard](https://f1-view-nine.vercel.app/dashboard)
- **Production API Docs (Swagger):** [https://f1-api-neon.vercel.app/docs](https://f1-api-neon.vercel.app/docs)
- **Production API Base URL:** `https://f1-api-neon.vercel.app/api/v2`

---

## 📸 Preview

### 1. Dashboard
![Dashboard](pic/1.png)

### 2. Race Calendar
![Race Calendar](pic/2.png)

### 3. Weekend Hub
![Weekend Hub](pic/3.png)

### 4. Championship Standings
![Championship Standings](pic/4.png)

### 5. Race Analytics — Lap Chart
![Lap Chart](pic/5.png)

### 6. Race Analytics — Qualifying Telemetry Comparison
![Qualifying Analysis](pic/6.png)

---

## 🔗 Ecosystem

| Component | Repository / Link | Description |
| :--- | :--- | :--- |
| **Frontend Web App (This Repo)** | [`f1-view`](https://github.com/Cobalttt2311/f1-view) | React 19 SPA with route code-splitting, TanStack Query, Zustand, and modular domain components |
| **Backend REST API** | [`f1-api`](https://github.com/Cobalttt2311/f1-api) | FastAPI `/api/v2` + Interface CSR + server-side search/sort/pagination/compute + TTL Cache |
| **Data Pipeline (ETL)** | [`f1-race-data`](https://github.com/Cobalttt2311/f1-race-data) | Automated Ergast/Kaggle + FastF1 ingestion into PostgreSQL |

---

## 🌟 Core Views & Capabilities

- **Dashboard**: Upcoming/live Grand Prix hero spotlight with flip countdown, Top 3 Drivers + P1 Constructor cards, Season Grand Prix Schedule, and Top 5 Standings.
- **Race Calendar**: Split-pane GP calendar with live next-session countdown, circuit SVG/photo switcher, and server-formatted session schedules in **WIB (UTC+7)** or **UTC**.
- **Weekend Hub**: Full Grand Prix tabs (Race Results, Starting Grid, Qualifying, Sprint Qualifying, Sprint Results, Pit Stops, and Free Practice 1–3 for 2026+ seasons) with server-side column sorting.
- **Race Analytics (Telemetry)**:
  - **Lap Chart**: F1 broadcast SVG bump chart with driver filter and finish classification.
  - **Qualifying Analysis**: Multi-driver comparison cards (`% Full Throttle`, `% Heavy Braking`, `% Cornering`, animated sector bars), static dominance track map SVG, interactive Speed/Throttle/Brake/Delta charts, and Qualifying Timing Tower — all computed server-side.
  - **Tyre Strategy**: Broadcast stint timeline with Pirelli compound icons and floating tooltips.
  - **Laptime Records**: Chart.js lap progression chart + lap-by-lap matrix table with purple/green/yellow highlights.
- **Championship Standings**: Top 3 Drivers & Constructors podium cards + server-sorted standings tables.
- **Drivers, Constructors & Circuits**: Season editorial cards, all-time directories with server-side debounced search, sorting, pagination (with next-page prefetching), and detail modals.
- **Season Insights & Hall of Fame**: Teammate H2H faceoff cards, Rolling Form & Points Trajectory charts + matrix, historical records tables, and on-demand World Champions biographies.

---

## 🛠️ Tech Stack & Architecture

- **Framework & Bundler**: React 19 + Vite 8 (`React.lazy` route code-splitting + vendor chunk separation)
- **Server State & Caching**: `@tanstack/react-query` v5 (`keepPreviousData`, `AbortSignal` request cancellation, next-page prefetching)
- **Client State**: `zustand` (`useAppStore` with persisted timezone preference + `useRaceAnalyticsStore`)
- **Charts**: `chart.js` + `react-chartjs-2` + custom interactive SVGs

```text
f1-view/src/
├── stores/                # Zustand stores (useAppStore, useRaceAnalyticsStore)
├── services/              # Domain API clients targeting /api/v2 (with AbortSignal)
├── hooks/                 # Custom TanStack Query hooks, useDebouncedValue, useServerSort
├── pages/                 # Route-level page orchestrators (12 pages, lazy-loaded)
│   ├── Calendar/
│   ├── Circuits/
│   ├── Constructors/
│   ├── Dashboard/
│   ├── Drivers/
│   ├── HallOfFame/
│   ├── Practices/
│   ├── RaceAnalytics/
│   ├── SeasonInsights/
│   ├── Sprints/
│   ├── Standings/
│   └── WeekendHub/
├── components/            # Modular UI components mirrored 1-to-1 by page + common/charts/layout
│   ├── common/            # PageHeader, TabBar, SortableTh, SearchInput, EmptyState, DriverFilterDropdown, Modal, ...
│   ├── charts/            # DriverFormChart, PointsProgressionChart, LaptimeRecordsChart
│   ├── layout/            # Header, CustomSeasonDropdown, Sidebar
│   └── <PageName>/        # Page-specific presentational components (RaceAnalytics, SeasonInsights, HallOfFame, ...)
└── utils/                 # Assets, flags, teamColors, formatters, seasonInsightsMetrics, raceAnalyticsHelpers
```

---

## ⚙️ Installation & Development

```bash
cd f1-view
npm install
```

Optionally configure `.env` to point to a local `f1-api` instance (defaults to `https://f1-api-neon.vercel.app/api/v2`):
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v2
```

Run development server or production build:
```bash
npm run dev      # http://localhost:3000
npm run build    # Production bundle in dist/
npm run preview  # Preview production build
```

---

## 📄 Credits
Made with ❤️ by [Cobalt](https://github.com/Cobalttt2311) and [Saga](https://github.com/basganajaah)
