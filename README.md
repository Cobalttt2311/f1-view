# Tifosi - Telemetry & Information for Formula One Statistics & Insights

<p align="center">
  <img src="public/assets/common/logo.png" alt="Tifosi F1 Logo" width="150" style="max-width: 100%; height: auto;"/>
</p>

**Tifosi** is a modern Formula 1 web application and telemetry dashboard built with **React**, **Vite**, and **Chart.js**. It provides comprehensive race analytics, live session schedules, historical championship archives (1950 – present), interactive telemetry charts, and a dedicated World Champions Hall of Fame powered by an asynchronous RESTful API.

🌐 **Live Web Dashboard**: [Tifosi - Telemetry & Information for Formula One Statistics & Insights](https://f1-view-nine.vercel.app/dashboard)

---

## 🔗 Related Repositories & Ecosystem

This web application is the frontend client in the complete **Formula 1 End-to-End Analytics Platform**:

| Component | Repository / Live Link | Description |
| :--- | :--- | :--- |
| **🏎️ Frontend Web App (This Repo)** | [`f1-view`](https://github.com/Cobalttt2311/f1-view) • [Live Dashboard](https://f1-view-nine.vercel.app/dashboard) | Interactive motorsport dashboard built with React, Vite & Chart.js |
| **⚡ Backend REST API** | [**`f1-api`**](https://github.com/Cobalttt2311/f1-api) | High-performance FastAPI service connected to PostgreSQL |
| **🔄 Data Pipeline (ETL)** | [**`f1-race-data`**](https://github.com/Cobalttt2311/f1-race-data) | Automated Kaggle-to-PostgreSQL data ingestion and synchronization pipeline |

---

## 🌟 Key Features

* **🏎️ Season Dashboard (`/dashboard`)**:
  * Top 5 Drivers & Constructors Championship standings preview with team color badges.
  * Upcoming / Live Grand Prix widget with flip countdown, circuit track map, and session schedule.
  * Season race calendar matrix with dynamic sorting.
* **🏁 Racing (`/calendar`, `/weekend-hub`, `/standings`)**:
  * **Race Calendar**: Complete Grand Prix timetable for all seasons (1950 – 2026+) with split-view track details and session times.
  * **Weekend Hub**: Detailed Grand Prix telemetry tabs — **Race Results**, **Official Starting Grid**, **Qualifying (Q1–Q3)**, **Sprint Race Results**, and **Pit Stop Telemetry**.
  * **Championship Standings**: Driver (WDC) and Constructor (WCC) standings with automatic mathematical champion clinch detection.
* **👥 Grid & Archive (`/drivers`, `/drivers-directory`, `/constructors`, `/constructors-directory`, `/circuits`)**:
  * **Drivers & Constructors**: Current season grid cards plus searchable all-time historical directories with driver career profile modals.
  * **Circuits Directory**: Track locations, altitudes, circuit maps, and historical Grand Prix winners per circuit.
* **📈 Analytics (`/race-analytics`, `/season-insights`)**:
  * **Race Analytics**: Interactive lap-by-lap progression charts, laptime records tower, tyre stints, sector comparisons, and practice/sprint qualifying telemetry.
  * **Season Insights**: Teammate Head-to-Head qualifying battles, cumulative points trajectory, 5-race rolling driver form, pit stop efficiency, and biggest movers.
* **🏆 Legacy (`/hall-of-fame`, `/hall-of-fame/:slug`, `/records`)**:
  * **Hall of Fame**: Searchable, era-filterable, and sortable gallery of all F1 World Drivers' Champions. Clicking any champion opens a full dedicated detail page with KPI stats, **Career Trajectory Chart**, **Conversion Rate Donuts**, **Career Timeline**, **All-Time Rankings**, **Teams Journey** (with team logos), and **Biography**.
  * **Records**: All-time historical milestones including All-Time Winners, Circuit Masters, Youngest Winners, Fastest Speed Traps, Pole-to-Win Conversion Rate, Most Laps Led, Deep Grid Wins, High DNF Circuits, and Constructor 1–2 Finishes.
* **🌐 Global Controls & Navigation**:
  * **Dual Timezone Switcher**: One-click conversion between **WIB (UTC+7)** and **UTC**.
  * **Global Season Selector**: Custom scrollable season dropdown (1950 – 2026+).
  * **Database Sync Indicator**: Live sync status pill with WIB/UTC timestamp popover.
  * **Grouped Navigation**: Top navbar dropdowns and slide-over navigation drawer organized into *Overview*, *Racing*, *Grid & Archive*, *Analytics*, and *Legacy*.

---

## 🛠️ Technology Stack

* **Framework & Build Tool**: [React 19](https://react.dev/) + [Vite 8](https://vite.dev/)
* **Routing**: [React Router DOM v7](https://reactrouter.com/)
* **Data Fetching & Caching**: [TanStack React Query v5](https://tanstack.com/query)
* **Data Visualization**: [Chart.js v4](https://www.chartjs.org/) + `react-chartjs-2`
* **Styling**: Custom Motorsport Dark CSS3 Design System (`src/styles.css`) with responsive breakpoints
* **Icons & Fonts**: [Font Awesome 6](https://fontawesome.com/), Google Fonts (*Titillium Web*, *Barlow Condensed*, *Inter*, *JetBrains Mono*)

---

## ⚙️ Installation & Running the Project

### 1. Clone the Repository

```bash
git clone https://github.com/Cobalttt2311/f1-view.git
cd f1-view
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Backend API Endpoint (Optional)

By default, the app connects to `https://f1-api-neon.vercel.app/api/v1` (configured in `src/api/client.js`).
To point to a local `f1-api` instance, create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

### 4. Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`.

### 5. Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```text
f1-view/
├── public/
│   └── assets/                  # Static branding, driver headshots, team logos, car liveries & track maps
├── src/
│   ├── api/
│   │   └── client.js            # RESTful API client & response normalizers
│   ├── components/
│   │   ├── charts/              # Chart.js components (DriverForm, PointsProgression, LaptimeRecords)
│   │   ├── common/              # Reusable UI (F1Select, DriverBadge, TeamBadge, Modal, Skeleton, etc.)
│   │   └── layout/              # Header, grouped navbar dropdowns, drawer & CustomSeasonDropdown
│   ├── context/
│   │   ├── SeasonContext.jsx    # Global selected season state
│   │   └── TimezoneContext.jsx  # Global WIB / UTC timezone state
│   ├── pages/
│   │   ├── Analytics/           # Season Insights & Historical Records
│   │   ├── Calendar/            # Race Calendar & Circuit Split View
│   │   ├── Circuits/            # Circuits Directory & Past Winners modal
│   │   ├── Constructors/        # Constructors Grid & Archive
│   │   ├── Dashboard/           # Main Season Dashboard
│   │   ├── Drivers/             # Drivers Grid & Archive + Profile modal
│   │   ├── HallOfFame/          # World Champions Hall of Fame & ChampionDetailPage
│   │   ├── LapChart/            # Lap-by-Lap Progression Chart
│   │   ├── Practices/           # Free Practice Schedules
│   │   ├── Sprints/             # Sprint Weekends
│   │   ├── Standings/           # WDC & WCC Standings
│   │   ├── Telemetry/           # Race Analytics & Telemetry
│   │   └── WeekendHub/          # Grand Prix Weekend Hub
│   ├── utils/                   # Team colors, flags, asset resolvers, formatters & table sort hook
│   ├── App.jsx                  # Route definitions & ErrorBoundary
│   ├── main.jsx                 # React & QueryClient entrypoint
│   └── styles.css               # Motorsport dark design system & responsive styles
├── index.html                   # SPA entrypoint
├── package.json                 # Dependencies & Vite scripts
├── vite.config.js               # Vite configuration
└── README.md                    # Project documentation
```

---

## 🏎️ Complete Pipeline Workflow

```text
┌────────────────────────────────────────┐
│  Kaggle Motorsport Data (1950 - 2026)  │
└───────────────────┬────────────────────┘
                    │ (KaggleHub Download)
                    ▼
┌────────────────────────────────────────┐
│    f1-race-data (ETL Pipeline)         │
│  - Data Cleaning & Normalization       │
│  - 14 Relational PostgreSQL Tables     │
└───────────────────┬────────────────────┘
                    │ (SQLAlchemy / Psycopg2)
                    ▼
┌────────────────────────────────────────┐
│         PostgreSQL Database            │
└───────────────────┬────────────────────┘
                    │ (Raw SQL Queries)
                    ▼
┌────────────────────────────────────────┐
│         f1-api (FastAPI REST)          │
│  - Repository-Service-Controller       │
│  - Live on Vercel / Local :8000        │
└───────────────────┬────────────────────┘
                    │ (JSON REST Endpoints)
                    ▼
┌────────────────────────────────────────┐
│       f1-view (Tifosi Dashboard)       │
│  - React + Vite + Chart.js             │
│  - Dual Timezone (WIB ↔ UTC)           │
└────────────────────────────────────────┘
```

---

## 📄 License & Credits

* **Data Source**: [Formula 1 Race Data by James Trotman](https://www.kaggle.com/datasets/jtrotman/formula-1-race-data) on Kaggle.
* **Live Dashboard**: [Tifosi - Telemetry & Information for Formula One Statistics & Insights](https://f1-view-nine.vercel.app/dashboard)
* **License**: This project is developed for educational and portfolio demonstration purposes.

Made with ❤️ by [Cobalt](https://github.com/Cobalttt2311) and [Saga](https://github.com/basganajaah)
