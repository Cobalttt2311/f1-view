import { fetchV2, toArray, toObject } from "./httpClient";

export const calendarService = {
  getRounds: async (year, signal) =>
    toObject(await fetchV2("/calendar/rounds", { params: { year }, signal })) || {
      default_round: null,
      next_session: null,
      rounds: [],
    },

  getRoundDetail: async (year, roundNo, tz = "WIB", signal) =>
    toObject(
      await fetchV2("/calendar/round-detail", {
        params: { year, round_no: roundNo, tz },
        signal,
      })
    ),

  getPracticesView: async (year, roundNo, tz = "WIB", signal) =>
    toObject(
      await fetchV2("/practices/view", {
        params: { year, round_no: roundNo, tz },
        signal,
      })
    ) || { rounds_options: [], practice: null },

  getSprintsView: async (year, tz = "WIB", signal) =>
    toArray(await fetchV2("/sprints/view", { params: { year, tz }, signal })),
};
