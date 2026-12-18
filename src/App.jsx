import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Header from "./components/layout/Header";
import OnboardingIntro from "./components/common/OnboardingIntro";

// Lazy-loaded Route Pages (Code Splitting)
const DashboardPage = lazy(() => import("./pages/Dashboard/DashboardPage"));
const CalendarPage = lazy(() => import("./pages/Calendar/CalendarPage"));
const PracticesPage = lazy(() => import("./pages/Practices/PracticesPage"));
const SprintsPage = lazy(() => import("./pages/Sprints/SprintsPage"));
const StandingsPage = lazy(() => import("./pages/Standings/StandingsPage"));
const WeekendHubPage = lazy(() => import("./pages/WeekendHub/WeekendHubPage"));
const DriversPage = lazy(() => import("./pages/Drivers/DriversPage"));
const ConstructorsPage = lazy(() => import("./pages/Constructors/ConstructorsPage"));
const CircuitsPage = lazy(() => import("./pages/Circuits/CircuitsPage"));
const AnalyticsPage = lazy(() => import("./pages/Analytics/AnalyticsPage"));
const TelemetryPage = lazy(() => import("./pages/Telemetry/TelemetryPage"));
const HallOfFamePage = lazy(() => import("./pages/HallOfFame/HallOfFamePage"));
const ChampionDetailPage = lazy(() => import("./pages/HallOfFame/ChampionDetailPage"));

class ViewErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="f1-empty-state" style={{ marginTop: "24px" }}>
          <h3 style={{ color: "#ffffff", fontSize: "18px" }}>
            Unable to render telemetry view
          </h3>
          <p>{this.state.error?.message || "Unexpected data format received."}</p>
          <button
            type="button"
            className="f1-btn-primary mt-2"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Reload View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const location = useLocation();

  return (
    <>
      <OnboardingIntro />
      <Header />
      <div className="f1-app-container">
        <main className="f1-main-content">
          <ViewErrorBoundary resetKey={location.pathname}>
            <Suspense
              fallback={
                <div className="f1-empty-state" style={{ marginTop: "32px" }}>
                  <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: "8px", color: "var(--f1-red)" }} />
                  Loading view...
                </div>
              }
            >
              <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/practices" element={<PracticesPage />} />
              <Route path="/sprints" element={<SprintsPage />} />
              <Route path="/standings" element={<StandingsPage />} />
              <Route path="/weekend-hub" element={<WeekendHubPage />} />
              <Route
                path="/lap-chart"
                element={<Navigate to="/race-analytics" replace />}
              />
              <Route
                path="/drivers"
                element={<DriversPage mode="grid" />}
              />
              <Route
                path="/drivers-directory"
                element={<DriversPage mode="archive" />}
              />
              <Route
                path="/constructors"
                element={<ConstructorsPage mode="grid" />}
              />
              <Route
                path="/constructors-directory"
                element={<ConstructorsPage mode="archive" />}
              />
              <Route path="/circuits" element={<CircuitsPage />} />
              <Route
                path="/season-insights"
                element={<AnalyticsPage mode="season" />}
              />
              <Route path="/hall-of-fame" element={<HallOfFamePage />} />
              <Route path="/hall-of-fame/:slug" element={<ChampionDetailPage />} />
              <Route path="/records" element={<AnalyticsPage mode="records" />} />
              <Route
                path="/analytics"
                element={<Navigate to="/season-insights" replace />}
              />
              <Route path="/race-analytics" element={<TelemetryPage />} />
              <Route
                path="/telemetry"
                element={<Navigate to="/race-analytics" replace />}
              />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            </Suspense>
          </ViewErrorBoundary>
        </main>
      </div>
    </>
  );
}
