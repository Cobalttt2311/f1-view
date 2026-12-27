import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboardService";

export function useDashboardSpotlight(year) {
  return useQuery({
    queryKey: ["v2", "dashboard", "spotlight", year],
    queryFn: ({ signal }) => dashboardService.getSpotlight(year, signal),
  });
}

export function useDashboardSchedule(year) {
  return useQuery({
    queryKey: ["v2", "dashboard", "schedule", year],
    queryFn: ({ signal }) => dashboardService.getSchedule(year, signal),
  });
}

export function useDashboardTopDrivers(year, limit = 5) {
  return useQuery({
    queryKey: ["v2", "dashboard", "top-drivers", year, limit],
    queryFn: ({ signal }) => dashboardService.getTopDrivers(year, limit, signal),
  });
}

export function useDashboardTopConstructor(year) {
  return useQuery({
    queryKey: ["v2", "dashboard", "top-constructor", year],
    queryFn: ({ signal }) => dashboardService.getTopConstructor(year, signal),
  });
}
