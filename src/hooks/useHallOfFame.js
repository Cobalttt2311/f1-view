import { useQuery } from "@tanstack/react-query";
import { hallOfFameService } from "../services/hallOfFameService";
import { keepIfSameKey } from "./queryHelpers";

export function useHallOfFameCards(enabled = true) {
  return useQuery({
    queryKey: ["v2", "hall-of-fame", "cards"],
    queryFn: ({ signal }) => hallOfFameService.getCards(signal),
    enabled,
  });
}

export function useHallOfFameDetail(slug) {
  return useQuery({
    queryKey: ["v2", "hall-of-fame", "detail", slug],
    queryFn: ({ signal }) => hallOfFameService.getDetail(slug, signal),
    enabled: Boolean(slug),
  });
}

export function useHallOfFameRecordsTable(
  metric,
  year,
  sortBy,
  sortDir,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "v2",
      "hall-of-fame",
      "records",
      metric,
      year,
      sortBy || "",
      sortDir || "",
    ],
    queryFn: ({ signal }) =>
      hallOfFameService.getRecordsTable(metric, year, sortBy, sortDir, signal),
    enabled: Boolean(enabled && metric),
    placeholderData: keepIfSameKey(
      "v2",
      "hall-of-fame",
      "records",
      metric,
      year
    ),
  });
}
