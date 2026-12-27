import { fetchV2, toObject } from "./httpClient";

export const standingsService = {
  getDriversBoard: async (year, sortBy, sortDir, signal) =>
    toObject(
      await fetchV2("/standings/drivers", {
        params: { year, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ) || { podium: [], items: [] },

  getConstructorsBoard: async (year, sortBy, sortDir, signal) =>
    toObject(
      await fetchV2("/standings/constructors", {
        params: { year, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ) || { podium: [], items: [] },
};
