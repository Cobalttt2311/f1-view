import { useAppStore } from "../stores/useAppStore";

export function SeasonProvider({ children }) {
  return children;
}

export function useSeason() {
  const season = useAppStore((s) => s.season);
  const setSeason = useAppStore((s) => s.setSeason);
  return { season, setSeason };
}
