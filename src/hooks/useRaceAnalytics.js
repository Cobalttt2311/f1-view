import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { raceAnalyticsService } from "../services/raceAnalyticsService";
import { keepIfSameKey } from "./queryHelpers";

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
    placeholderData: keepIfSameKey(
      "v2",
      "race-analytics",
      "qualifying-meta",
      year,
      roundNo
    ),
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
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["v2", "race-analytics", "tyre-strategy", year, roundNo, session],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getTyreStrategy(year, roundNo, session, signal),
    enabled: Boolean(enabled && roundNo),
  });

  // Warm sibling sessions (e.g. Sprint) in background for instant dropdown switching
  const availableKey = (query.data?.available_sessions || [])
    .map((s) => s.value)
    .join(",");

  useEffect(() => {
    if (!enabled || !roundNo || !availableKey) return;
    const sessions = availableKey.split(",").filter((s) => s && s !== session);
    sessions.forEach((sess) => {
      queryClient.prefetchQuery({
        queryKey: ["v2", "race-analytics", "tyre-strategy", year, roundNo, sess],
        queryFn: ({ signal }) =>
          raceAnalyticsService.getTyreStrategy(year, roundNo, sess, signal),
      });
    });
  }, [enabled, year, roundNo, session, availableKey, queryClient]);

  return query;
}

export function useLaptimeRecords(year, roundNo, session = "R", enabled = true) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["v2", "race-analytics", "laptime-records", year, roundNo, session],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getLaptimeRecords(year, roundNo, session, signal),
    enabled: Boolean(enabled && roundNo),
  });

  // Warm sibling sessions (Q, FP1, FP2, FP3, S, SQ) in background for instant filter switching
  const availableKey = (query.data?.available_sessions || [])
    .map((s) => s.value)
    .join(",");

  useEffect(() => {
    if (!enabled || !roundNo || !availableKey) return;
    const sessions = availableKey.split(",").filter((s) => s && s !== session);
    sessions.forEach((sess) => {
      queryClient.prefetchQuery({
        queryKey: ["v2", "race-analytics", "laptime-records", year, roundNo, sess],
        queryFn: ({ signal }) =>
          raceAnalyticsService.getLaptimeRecords(year, roundNo, sess, signal),
      });
    });
  }, [enabled, year, roundNo, session, availableKey, queryClient]);

  return query;
}

export function useLapChart(year, roundNo, enabled = true) {
  return useQuery({
    queryKey: ["v2", "race-analytics", "lap-chart", year, roundNo],
    queryFn: ({ signal }) =>
      raceAnalyticsService.getLapChart(year, roundNo, signal),
    enabled: Boolean(enabled && roundNo),
  });
}
