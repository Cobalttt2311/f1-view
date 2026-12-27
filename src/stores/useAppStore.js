import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAppStore = create(
  persist(
    (set) => ({
      season: 2026,
      timezone: "WIB", // "WIB" | "UTC"
      setSeason: (season) => set({ season: Number(season) }),
      setTimezone: (timezone) =>
        set({ timezone: timezone === "UTC" ? "UTC" : "WIB" }),
      toggleTimezone: () =>
        set((state) => ({
          timezone: state.timezone === "WIB" ? "UTC" : "WIB",
        })),
    }),
    {
      name: "tifosi-app-prefs",
      partialize: (state) => ({ timezone: state.timezone }),
    }
  )
);
