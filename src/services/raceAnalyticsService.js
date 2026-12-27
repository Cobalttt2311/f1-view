import { fetchV2, toObject } from "./httpClient";

export const raceAnalyticsService = {
  getRounds: async (year, signal) =>
    toObject(
      await fetchV2("/race-analytics/rounds", { params: { year }, signal })
    ) || {
      has_fastf1: false,
      rounds: [],
    },

  getQualifyingMeta: async (year, roundNo, sortDir = "asc", signal) =>
    toObject(
      await fetchV2("/race-analytics/qualifying-meta", {
        params: { year, round_no: roundNo, sort_dir: sortDir },
        signal,
      })
    ) || {
      weather: null,
      driver_options: [],
      timing_tower: [],
      show_tyre_col: false,
      show_laps_col: false,
    },

  getQualifyingComparison: async (year, roundNo, drivers, signal) =>
    toObject(
      await fetchV2("/race-analytics/qualifying-comparison", {
        params: { year, round_no: roundNo, drivers },
        signal,
      })
    ) || {
      max_time_ms: 0,
      max_dist: 0,
      min_speed: 50,
      max_speed: 340,
      min_delta: -0.1,
      max_delta: 0.2,
      corners: [],
      corner_zones: [],
      track_map: null,
      drivers: [],
    },

  getTyreStrategy: async (year, roundNo, session = "R", signal) =>
    toObject(
      await fetchV2("/race-analytics/tyre-strategy", {
        params: { year, round_no: roundNo, session },
        signal,
      })
    ) || {
      active_session: "R",
      available_sessions: [],
      max_lap: 1,
      total_pit_stops: 0,
      axis_ticks: [],
      grid_lines: [],
      compounds_legend: [],
      drivers: [],
    },

  getLaptimeRecords: async (year, roundNo, session = "R", signal) =>
    toObject(
      await fetchV2("/race-analytics/laptime-records", {
        params: { year, round_no: roundNo, session },
        signal,
      })
    ) || {
      active_session: "R",
      session_label: "Race",
      available_sessions: [],
      max_lap: 0,
      global_best_sec: null,
      drivers: [],
    },

  getLapChart: async (year, roundNo, signal) =>
    toObject(
      await fetchV2("/race-analytics/lap-chart", {
        params: { year, round_no: roundNo },
        signal,
      })
    ),
};
