import { create } from "zustand";

export const useRaceAnalyticsStore = create((set) => ({
  activeTab: "lap-chart",
  stintSession: "R",
  sectorSession: "R",
  lapChartFilter: null,
  qualiSortDir: "asc",
  selectedDrivers: [],
  isPlaying: false,
  playbackSpeed: 1,
  hasRunStarted: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setStintSession: (stintSession) => set({ stintSession }),
  setSectorSession: (sectorSession) => set({ sectorSession }),
  setLapChartFilter: (lapChartFilter) => set({ lapChartFilter }),
  toggleQualiSortDir: () =>
    set((s) => ({ qualiSortDir: s.qualiSortDir === "asc" ? "desc" : "asc" })),
  setSelectedDrivers: (selectedDrivers) =>
    set((s) => {
      const next =
        typeof selectedDrivers === "function"
          ? selectedDrivers(s.selectedDrivers)
          : selectedDrivers;
      if (
        Array.isArray(next) &&
        Array.isArray(s.selectedDrivers) &&
        next.length === s.selectedDrivers.length &&
        next.every((v, i) => v === s.selectedDrivers[i])
      ) {
        return s;
      }
      return { selectedDrivers: next };
    }),
  setIsPlaying: (isPlaying) =>
    set((s) => ({
      isPlaying:
        typeof isPlaying === "function" ? isPlaying(s.isPlaying) : isPlaying,
    })),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  setHasRunStarted: (hasRunStarted) => set({ hasRunStarted }),
}));
