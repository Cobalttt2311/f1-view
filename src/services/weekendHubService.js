import { fetchV2, toArray, toObject } from "./httpClient";

export const weekendHubService = {
  getHeader: async (year, roundNo, signal) =>
    toObject(
      await fetchV2("/weekend-hub/header", {
        params: { year, round_no: roundNo },
        signal,
      })
    ) || { rounds_options: [], active_race: null, available_tabs: [] },

  getRaceResults: async (year, roundNo, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/race-results", {
        params: { year, round_no: roundNo, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ),

  getStartingGrid: async (year, roundNo, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/starting-grid", {
        params: { year, round_no: roundNo, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ),

  getQualifying: async (year, roundNo, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/qualifying", {
        params: { year, round_no: roundNo, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ),

  getSprintQualifying: async (year, roundNo, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/sprint-qualifying", {
        params: { year, round_no: roundNo, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ),

  getSprintResults: async (year, roundNo, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/sprint-results", {
        params: { year, round_no: roundNo, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ),

  getPitStops: async (year, roundNo, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/pit-stops", {
        params: { year, round_no: roundNo, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ),

  getPractice: async (year, roundNo, session, sortBy, sortDir, signal) =>
    toArray(
      await fetchV2("/weekend-hub/practice", {
        params: {
          year,
          round_no: roundNo,
          session,
          sort_by: sortBy,
          sort_dir: sortDir,
        },
        signal,
      })
    ),
};
