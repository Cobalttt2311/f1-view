import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { calendarService } from "../services/calendarService";

export function useCalendarRounds(year) {
  return useQuery({
    queryKey: ["v2", "calendar", "rounds", year],
    queryFn: ({ signal }) => calendarService.getRounds(year, signal),
  });
}

export function useCalendarRoundDetail(year, roundNo, tz) {
  return useQuery({
    queryKey: ["v2", "calendar", "round-detail", year, roundNo, tz],
    queryFn: ({ signal }) =>
      calendarService.getRoundDetail(year, roundNo, tz, signal),
    enabled: Boolean(roundNo),
    placeholderData: keepPreviousData,
  });
}

export function usePracticesView(year, roundNo, tz) {
  return useQuery({
    queryKey: ["v2", "practices", "view", year, roundNo, tz],
    queryFn: ({ signal }) =>
      calendarService.getPracticesView(year, roundNo, tz, signal),
    enabled: Boolean(roundNo),
    placeholderData: keepPreviousData,
  });
}

export function useSprintsView(year, tz) {
  return useQuery({
    queryKey: ["v2", "sprints", "view", year, tz],
    queryFn: ({ signal }) => calendarService.getSprintsView(year, tz, signal),
  });
}
