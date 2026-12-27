import { fetchV2, toArray, toObject } from "./httpClient";

const EMPTY_PAGE = { items: [], page: 1, limit: 15, total_items: 0, total_pages: 1 };

export const directoryService = {
  getSeasonDrivers: async (year, search, signal) =>
    toArray(
      await fetchV2("/drivers/season", { params: { year, search }, signal })
    ),

  getDriversDirectory: async ({ search, sortBy, sortDir, page, limit }, signal) =>
    toObject(
      await fetchV2("/drivers/directory", {
        params: { search, sort_by: sortBy, sort_dir: sortDir, page, limit },
        signal,
      })
    ) || EMPTY_PAGE,

  getDriverProfile: async (driverId, year, signal) =>
    toObject(
      await fetchV2("/drivers/profile", {
        params: { driver_id: driverId, year: year || undefined },
        signal,
      })
    ),

  getSeasonConstructors: async (year, search, signal) =>
    toArray(
      await fetchV2("/constructors/season", { params: { year, search }, signal })
    ),

  getConstructorsDirectory: async (
    { search, sortBy, sortDir, page, limit },
    signal
  ) =>
    toObject(
      await fetchV2("/constructors/directory", {
        params: { search, sort_by: sortBy, sort_dir: sortDir, page, limit },
        signal,
      })
    ) || EMPTY_PAGE,

  getCircuitsDirectory: async ({ search, page, limit }, signal) =>
    toObject(
      await fetchV2("/circuits/directory", {
        params: { search, page, limit },
        signal,
      })
    ) || { ...EMPTY_PAGE, limit: 12 },

  getCircuitDetail: async (circuitId, signal) =>
    toObject(
      await fetchV2("/circuits/detail", {
        params: { circuit_id: circuitId },
        signal,
      })
    ),
};
