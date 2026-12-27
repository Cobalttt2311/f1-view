import { useAppStore } from "../stores/useAppStore";

export function TimezoneProvider({ children }) {
  return children;
}

export function useTimezone() {
  const timezone = useAppStore((s) => s.timezone);
  const setTimezone = useAppStore((s) => s.setTimezone);

  const formatSessionTime = (utcTimeStr, wibTimeStr) => {
    if (timezone === "UTC") return utcTimeStr || "-";
    return wibTimeStr || "-";
  };

  return { timezone, setTimezone, formatSessionTime };
}
