import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { weekendHubService } from "../services/weekendHubService";

export function useWeekendHeader(year, roundNo) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "header", year, roundNo],
    queryFn: ({ signal }) => weekendHubService.getHeader(year, roundNo, signal),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendRaceResults(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "race-results", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getRaceResults(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendStartingGrid(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "starting-grid", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getStartingGrid(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendQualifying(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "qualifying", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getQualifying(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendSprintQualifying(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "sprint-qualifying", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getSprintQualifying(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendSprintResults(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "sprint-results", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getSprintResults(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendPitStops(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "pit-stops", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getPitStops(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useWeekendPractice(year, roundNo, session, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "practice", year, roundNo, session, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getPractice(year, roundNo, session, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo && session),
    placeholderData: keepPreviousData,
  });
}
