import { fetchV2, toArray, toObject } from "./httpClient";

export const dashboardService = {
  getSpotlight: async (year, signal) =>
    toObject(await fetchV2("/dashboard/spotlight", { params: { year }, signal })),

  getSchedule: async (year, signal) =>
    toArray(await fetchV2("/dashboard/schedule", { params: { year }, signal })),

  getTopDrivers: async (year, limit = 5, signal) =>
    toArray(
      await fetchV2("/dashboard/top-drivers", { params: { year, limit }, signal })
    ),

  getTopConstructor: async (year, signal) =>
    toObject(
      await fetchV2("/dashboard/top-constructor", { params: { year }, signal })
    ),
};
