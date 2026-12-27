import { useQuery } from "@tanstack/react-query";
import { systemService } from "../services/systemService";

export function useSeasons() {
  return useQuery({
    queryKey: ["v2", "seasons"],
    queryFn: async ({ signal }) => {
      const list = await systemService.getSeasons(signal);
      return list.length > 0
        ? list
        : Array.from({ length: 77 }, (_, i) => 2026 - i);
    },
    staleTime: 60 * 60 * 1000,
  });
}

export function useLastSync() {
  return useQuery({
    queryKey: ["v2", "system", "last-sync"],
    queryFn: ({ signal }) => systemService.getLastSync(signal),
    staleTime: 60 * 1000,
  });
}
