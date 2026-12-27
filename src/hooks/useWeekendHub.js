import { useQuery } from "@tanstack/react-query";
import { weekendHubService } from "../services/weekendHubService";
import { keepIfSameKey } from "./queryHelpers";

export function useWeekendHeader(year, roundNo) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "header", year, roundNo],
    queryFn: ({ signal }) => weekendHubService.getHeader(year, roundNo, signal),
    placeholderData: keepIfSameKey("v2", "weekend-hub", "header", year, roundNo),
  });
}

export function useWeekendRaceResults(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "race-results", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getRaceResults(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "race-results",
      year,
      roundNo
    ),
  });
}

export function useWeekendStartingGrid(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "starting-grid", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getStartingGrid(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "starting-grid",
      year,
      roundNo
    ),
  });
}

export function useWeekendQualifying(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "qualifying", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getQualifying(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "qualifying",
      year,
      roundNo
    ),
  });
}

export function useWeekendSprintQualifying(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "sprint-qualifying", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getSprintQualifying(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "sprint-qualifying",
      year,
      roundNo
    ),
  });
}

export function useWeekendSprintResults(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "sprint-results", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getSprintResults(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "sprint-results",
      year,
      roundNo
    ),
  });
}

export function useWeekendPitStops(year, roundNo, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "pit-stops", year, roundNo, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getPitStops(year, roundNo, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "pit-stops",
      year,
      roundNo
    ),
  });
}

export function useWeekendPractice(year, roundNo, session, sortBy, sortDir, enabled) {
  return useQuery({
    queryKey: ["v2", "weekend-hub", "practice", year, roundNo, session, sortBy, sortDir],
    queryFn: ({ signal }) =>
      weekendHubService.getPractice(year, roundNo, session, sortBy, sortDir, signal),
    enabled: Boolean(enabled && roundNo && session),
    placeholderData: keepIfSameKey(
      "v2",
      "weekend-hub",
      "practice",
      year,
      roundNo,
      session
    ),
  });
}
