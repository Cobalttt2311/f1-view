import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { raceAnalyticsService } from "../services/raceAnalyticsService";

export function useRaceAnalyticsRounds(year) {
  return useQuery({
    queryKey: ["v2", "race-analytics", "rounds", year],
    queryFn: ({ signal }) => raceAnalyticsService.getRounds(year, signal),
  });
}

export function useQualifyingMeta(
  year,
  roundNo,
  sortDir = "asc",
  enabled = true
) {
  return useQuery({
    queryKey: ["v2", "race-analytics", "qualifying-meta", year, roundNo, sortDir],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getQualifyingMeta(year, roundNo, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useQualifyingComparison(
  year,
  roundNo,
  driversParam,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "v2",
      "race-analytics",
      "qualifying-comparison",
      year,
      roundNo,
      driversParam || "",
    ],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getQualifyingComparison(
        year,
        roundNo,
        driversParam,
        signal
      ),
    enabled: Boolean(enabled && roundNo && driversParam),
  });
}

export function useTyreStrategy(year, roundNo, session = "R", enabled = true) {
  return useQuery({
    queryKey: ["v2", "race-analytics", "tyre-strategy", year, roundNo, session],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getTyreStrategy(year, roundNo, session, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useLaptimeRecords(year, roundNo, session = "R", enabled = true) {
  return useQuery({
    queryKey: ["v2", "race-analytics", "laptime-records", year, roundNo, session],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getLaptimeRecords(year, roundNo, session, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useLapChart(year, roundNo, enabled = true) {
  return useQuery({
    queryKey: ["v2", "race-analytics", "lap-chart", year, roundNo],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getLapChart(year, roundNo, signal),
    enabled: Boolean(enabled && roundNo),
  });
}
