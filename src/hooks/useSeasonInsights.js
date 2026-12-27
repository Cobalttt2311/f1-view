import { useQuery } from "@tanstack/react-query";
import { seasonInsightsService } from "../services/seasonInsightsService";
import { keepIfSameKey } from "./queryHelpers";

export function useTeammateH2H(year, enabled = true) {
  return useQuery({
    queryKey: ["v2", "season-insights", "teammate-h2h", year],
    queryFn: ({ signal }) => seasonInsightsService.getTeammateH2H(year, signal),
    enabled,
  });
}

export function useSeasonInsightsTable(
  metric,
  year,
  sortBy,
  sortDir,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "v2",
      "season-insights",
      "table",
      metric,
      year,
      sortBy || "",
      sortDir || "",
    ],
    queryFn: ({ signal }) =>
      seasonInsightsService.getInsightsTable(
        metric,
        year,
        sortBy,
        sortDir,
        signal
      ),
    enabled: Boolean(enabled && metric),
    placeholderData: keepIfSameKey(
      "v2",
      "season-insights",
      "table",
      metric,
      year
    ),
  });
}

export function useDriverFormBundle(year, enabled = true) {
  return useQuery({
    queryKey: ["v2", "season-insights", "driver-form", year],
    queryFn: ({ signal }) =>
      seasonInsightsService.getDriverFormBundle(year, signal),
    enabled,
  });
}

export function usePointsProgressionBundle(year, enabled = true) {
  return useQuery({
    queryKey: ["v2", "season-insights", "points-progression", year],
    queryFn: ({ signal }) =>
      seasonInsightsService.getPointsProgressionBundle(year, signal),
    enabled,
  });
}
