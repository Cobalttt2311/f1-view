import { useQuery } from "@tanstack/react-query";
import { standingsService } from "../services/standingsService";
import { keepIfSameKey } from "./queryHelpers";

export function useDriversStandingsBoard(year, sortBy, sortDir, enabled = true) {
  return useQuery({
    queryKey: ["v2", "standings", "drivers", year, sortBy, sortDir],
    queryFn: ({ signal }) =>
      standingsService.getDriversBoard(year, sortBy, sortDir, signal),
    enabled,
    placeholderData: keepIfSameKey("v2", "standings", "drivers", year),
  });
}

export function useConstructorsStandingsBoard(
  year,
  sortBy,
  sortDir,
  enabled = true
) {
  return useQuery({
    queryKey: ["v2", "standings", "constructors", year, sortBy, sortDir],
    queryFn: ({ signal }) =>
      standingsService.getConstructorsBoard(year, sortBy, sortDir, signal),
    enabled,
    placeholderData: keepIfSameKey("v2", "standings", "constructors", year),
  });
}
