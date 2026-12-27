import { fetchV2, toArray, toObject } from "./httpClient";

export const systemService = {
  getSeasons: async (signal) =>
    toArray(await fetchV2("/seasons", { signal })),

  getLastSync: async (signal) =>
    toObject(await fetchV2("/system/last-sync", { signal })),
};
