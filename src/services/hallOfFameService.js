import { fetchV2, toArray, toObject } from "./httpClient";

export const hallOfFameService = {
  getCards: async (signal) =>
    toArray(await fetchV2("/hall-of-fame/cards", { signal })),

  getDetail: async (slug, signal) =>
    toObject(
      await fetchV2(`/hall-of-fame/${encodeURIComponent(slug)}`, { signal })
    ),

  getRecordsTable: async (metric, year, sortBy, sortDir, signal) =>
    toObject(
      await fetchV2(`/hall-of-fame/records/${encodeURIComponent(metric)}`, {
        params: { year, sort_by: sortBy, sort_dir: sortDir },
        signal,
      })
    ) || { columns: [], rows: [] },
};
