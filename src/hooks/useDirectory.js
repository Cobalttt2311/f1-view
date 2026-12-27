import { useEffect } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { directoryService } from "../services/directoryService";
import { keepIfSameKey } from "./queryHelpers";

export function useSeasonDrivers(year, search, enabled = true) {
  return useQuery({
    queryKey: ["v2", "drivers", "season", year, search || ""],
    queryFn: ({ signal }) =>
      directoryService.getSeasonDrivers(year, search, signal),
    enabled,
    placeholderData: keepIfSameKey("v2", "drivers", "season", year),
  });
}

export function useDriversDirectory(
  { search, sortBy, sortDir, page, limit = 15 },
  enabled = true
) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["v2", "drivers", "directory", search || "", sortBy, sortDir, page, limit],
    queryFn: ({ signal }) =>
      directoryService.getDriversDirectory(
        { search, sortBy, sortDir, page, limit },
        signal
      ),
    enabled,
    placeholderData: keepPreviousData,
  });

  // Prefetch next page cleanly for instant pagination
  useEffect(() => {
    const totalPages = query.data?.total_pages || 1;
    if (enabled && page < totalPages) {
      const nextPage = page + 1;
      queryClient.prefetchQuery({
        queryKey: ["v2", "drivers", "directory", search || "", sortBy, sortDir, nextPage, limit],
        queryFn: ({ signal }) =>
          directoryService.getDriversDirectory(
            { search, sortBy, sortDir, page: nextPage, limit },
            signal
          ),
      });
    }
  }, [enabled, page, query.data?.total_pages, search, sortBy, sortDir, limit, queryClient]);

  return query;
}

export function useDriverProfile(driverId, year) {
  return useQuery({
    queryKey: ["v2", "drivers", "profile", driverId, year || "all-time"],
    queryFn: ({ signal }) =>
      directoryService.getDriverProfile(driverId, year, signal),
    enabled: Boolean(driverId),
  });
}

export function useSeasonConstructors(year, search, enabled = true) {
  return useQuery({
    queryKey: ["v2", "constructors", "season", year, search || ""],
    queryFn: ({ signal }) =>
      directoryService.getSeasonConstructors(year, search, signal),
    enabled,
    placeholderData: keepIfSameKey("v2", "constructors", "season", year),
  });
}

export function useConstructorsDirectory(
  { search, sortBy, sortDir, page, limit = 15 },
  enabled = true
) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [
      "v2",
      "constructors",
      "directory",
      search || "",
      sortBy,
      sortDir,
      page,
      limit,
    ],
    queryFn: ({ signal }) =>
      directoryService.getConstructorsDirectory(
        { search, sortBy, sortDir, page, limit },
        signal
      ),
    enabled,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    const totalPages = query.data?.total_pages || 1;
    if (enabled && page < totalPages) {
      const nextPage = page + 1;
      queryClient.prefetchQuery({
        queryKey: [
          "v2",
          "constructors",
          "directory",
          search || "",
          sortBy,
          sortDir,
          nextPage,
          limit,
        ],
        queryFn: ({ signal }) =>
          directoryService.getConstructorsDirectory(
            { search, sortBy, sortDir, page: nextPage, limit },
            signal
          ),
      });
    }
  }, [enabled, page, query.data?.total_pages, search, sortBy, sortDir, limit, queryClient]);

  return query;
}

export function useCircuitsDirectory({ search, page, limit = 12 }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["v2", "circuits", "directory", search || "", page, limit],
    queryFn: ({ signal }) =>
      directoryService.getCircuitsDirectory({ search, page, limit }, signal),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    const totalPages = query.data?.total_pages || 1;
    if (page < totalPages) {
      const nextPage = page + 1;
      queryClient.prefetchQuery({
        queryKey: ["v2", "circuits", "directory", search || "", nextPage, limit],
        queryFn: ({ signal }) =>
          directoryService.getCircuitsDirectory(
            { search, page: nextPage, limit },
            signal
          ),
      });
    }
  }, [page, query.data?.total_pages, search, limit, queryClient]);

  return query;
}

export function useCircuitDetail(circuitId) {
  return useQuery({
    queryKey: ["v2", "circuits", "detail", circuitId],
    queryFn: ({ signal }) => directoryService.getCircuitDetail(circuitId, signal),
    enabled: Boolean(circuitId),
  });
}
