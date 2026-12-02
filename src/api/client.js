const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://f1-api-neon.vercel.app/api/v1";

/**
 * Safely extracts an Array from any API response wrapper.
 * Guarantees an Array [] is always returned, preventing `.map` / `.filter` crashes.
 */
export function toArray(res) {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

/**
 * Safely extracts a single data Object from any API response wrapper.
 * Returns null when data is missing, empty, or an error response.
 */
export function toObject(res) {
  if (!res || typeof res !== "object") return null;
  if ("data" in res) {
    const d = res.data;
    if (d && typeof d === "object" && !Array.isArray(d)) return d;
    return null;
  }
  if (res.detail || res.success === false) return null;
  return !Array.isArray(res) ? res : null;
}

async function fetchJson(endpoint) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`);
    if (res.status === 404) {
      return { success: false, status: 404, data: null };
    }
    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: `API Error: ${res.status} ${res.statusText}`,
        data: null,
      };
    }
    return await res.json();
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Network error",
      data: null,
    };
  }
}

export const F1Api = {
  // Seasons & Lookups
  getSeasons: () => fetchJson("/seasons"),
  getCircuits: () => fetchJson("/circuits"),
  getCircuitHistory: (circuitId) =>
    fetchJson(`/circuits/history?circuit_id=${circuitId}`),
  getDrivers: () => fetchJson("/drivers"),
  getDriverProfile: (driverId, year = null) =>
    fetchJson(
      year
        ? `/drivers/profile?driver_id=${driverId}&year=${year}`
        : `/drivers/profile?driver_id=${driverId}`
    ),
  getConstructors: () => fetchJson("/constructors"),

  // Calendars & Schedules
  getRaceCalendar: (year = 2026) => fetchJson(`/races/calendar?year=${year}`),
  getCalendar: (year = 2026) => fetchJson(`/races/calendar?year=${year}`),
  getPracticeSchedule: (year, roundNo) =>
    fetchJson(`/races/practice-schedule?year=${year}&round_no=${roundNo}`),
  getSprintSchedule: (year = 2026) =>
    fetchJson(`/races/sprint-schedule?year=${year}`),

  // Standings
  getLatestDriverStandings: () => fetchJson("/standings/drivers/latest"),
  getDriverStandings: (year = 2026) =>
    fetchJson(`/standings/drivers?year=${year}`),
  getDriverStandingsByYear: (year = 2026) =>
    fetchJson(`/standings/drivers?year=${year}`),
  getLatestConstructorStandings: () =>
    fetchJson("/standings/constructors/latest"),
  getConstructorStandings: (year = 2026) =>
    fetchJson(`/standings/constructors?year=${year}`),
  getConstructorStandingsByYear: (year = 2026) =>
    fetchJson(`/standings/constructors?year=${year}`),

  // Weekend Hub Telemetry
  getRaceResults: (year, roundNo) =>
    fetchJson(`/races/results?year=${year}&round_no=${roundNo}`),
  getStartingGrid: (year, raceId) =>
    fetchJson(`/races/starting-grid?year=${year}&race_id=${raceId}`),
  getQualifying: (year, roundNo) =>
    fetchJson(`/races/qualifying?year=${year}&round_no=${roundNo}`),
  getSprintResults: (year, roundNo) =>
    fetchJson(`/races/sprint?year=${year}&round_no=${roundNo}`),
  getPitStops: (year, roundNo) =>
    fetchJson(`/races/pit-stops?year=${year}&round_no=${roundNo}`),

  // Lap-by-Lap Progression
  getLapChart: (year, roundNo) =>
    fetchJson(`/races/lap-chart?year=${year}&round_no=${roundNo}`),

  // Advanced Strategy & Performance Analytics
  getBiggestMovers: (year = 2026) =>
    fetchJson(`/analytics/biggest-movers?year=${year}`),
  getPitStopEfficiency: (year = 2026) =>
    fetchJson(`/analytics/pit-stop-efficiency?year=${year}`),
  getTeammateQualifying: (year = 2026) =>
    fetchJson(`/analytics/teammate-qualifying?year=${year}`),
  getDriverForm: (year = 2026) =>
    fetchJson(`/analytics/driver-form?year=${year}`),
  getPointsProgression: (year = 2026) =>
    fetchJson(`/analytics/points-progression?year=${year}`),

  // All-Time Historical Intelligence
  getPoleToWinRate: (startYear = 2015) =>
    fetchJson(`/analytics/pole-to-win-rate?start_year=${startYear}`),
  getHighDnfCircuits: () => fetchJson("/analytics/high-dnf-circuits"),
  getDeepGridWins: () => fetchJson("/analytics/deep-grid-wins"),
  getMostLapsLed: () => fetchJson("/analytics/most-laps-led"),
  getFastestSpeeds: () => fetchJson("/analytics/fastest-speeds"),
  getAllTimeWinners: () => fetchJson("/analytics/all-time-winners"),
  getConstructorOneTwos: () => fetchJson("/analytics/constructor-one-twos"),
  getYoungestWinners: () => fetchJson("/analytics/youngest-winners"),
  getCircuitMasters: () => fetchJson("/analytics/circuit-masters"),
  getHallOfFame: () => fetchJson("/analytics/hall-of-fame"),

  // System Sync Metadata
  getLastSync: () => fetchJson("/analytics/last-sync"),

  // FastF1 Telemetry & Live Replay
  getTelemetryAvailableRounds: (year = 2026) =>
    fetchJson(`/telemetry/available-rounds?year=${year}`),
  getTelemetryOverview: (year = 2026, roundNo = 1, session = "R") =>
    fetchJson(
      `/telemetry/overview?year=${year}&round_no=${roundNo}&session=${session}`
    ),
  getTelemetryLapComparison: (
    year = 2026,
    roundNo = 1,
    session = "Q",
    drivers = ""
  ) =>
    fetchJson(
      `/telemetry/lap-comparison?year=${year}&round_no=${roundNo}&session=${session}${
        drivers ? `&drivers=${encodeURIComponent(drivers)}` : ""
      }`
    ),
  getTelemetryStints: (year = 2026, roundNo = 1, session = "R") =>
    fetchJson(
      `/telemetry/stints?year=${year}&round_no=${roundNo}&session=${session}`
    ),
  getTelemetrySectors: (year = 2026, roundNo = 1, session = "Q") =>
    fetchJson(
      `/telemetry/sectors?year=${year}&round_no=${roundNo}&session=${session}`
    ),
  getTelemetryPractices: (year = 2026, roundNo = 1, session = "") =>
    fetchJson(
      `/telemetry/practices?year=${year}&round_no=${roundNo}${
        session ? `&session=${session}` : ""
      }`
    ),
  getTelemetryRaceLaps: (year = 2026, roundNo = 1, session = "R") =>
    fetchJson(
      `/telemetry/race-laps?year=${year}&round_no=${roundNo}&session=${session}`
    ),
  getTelemetryLapSessions: (year = 2026, roundNo = 1) =>
    fetchJson(`/telemetry/lap-sessions?year=${year}&round_no=${roundNo}`),
  getSprintQualifying: (year = 2026, roundNo = 1) =>
    fetchJson(`/telemetry/sprint-qualifying?year=${year}&round_no=${roundNo}`),
};
