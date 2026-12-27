import { fetchV2, toArray, toObject } from "./httpClient";

export const seasonInsightsService = {
  getTeammateH2H: async (year, signal) =>
    toArray(
      await fetchV2("/season-insights/teammate-h2h", {
        params: { year },
        signal,
      })
    ),

  getInsightsTable: async (metric, year, sortBy, sortDir, signal) =>
    toObject(
      await fetchV2(`/season-insights/table/${encodeURIComponent(metric)}`, {
        params: { year, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ) || { columns: [], rows: [] },

  getDriverFormBundle: async (year, signal) =>
    toObject(
      await fetchV2("/season-insights/driver-form", {
        params: { year },
        signal,
      })
    ) || { rows: [], standings: [] },

  getPointsProgressionBundle: async (year, signal) =>
    toObject(
      await fetchV2("/season-insights/points-progression", {
        params: { year },
        signal,
      })
    ) || { rows: [], standings: [] },
};
