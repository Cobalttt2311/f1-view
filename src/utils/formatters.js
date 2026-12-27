export const COUNTRY_CODES = {
  Australia: "AUS",
  China: "CHN",
  Japan: "JPN",
  Bahrain: "BHR",
  "Saudi Arabia": "KSA",
  USA: "USA",
  "United States": "USA",
  Miami: "USA",
  "Las Vegas": "USA",
  Austin: "USA",
  Italy: "ITA",
  Monaco: "MCO",
  Spain: "ESP",
  Canada: "CAN",
  Austria: "AUT",
  UK: "GBR",
  "Great Britain": "GBR",
  Hungary: "HUN",
  Belgium: "BEL",
  Netherlands: "NLD",
  Azerbaijan: "AZE",
  Singapore: "SGP",
  Mexico: "MEX",
  Brazil: "BRA",
  Qatar: "QAT",
  UAE: "UAE",
  "United Arab Emirates": "UAE",
  "Abu Dhabi": "UAE",
  France: "FRA",
  Germany: "GER",
  Portugal: "PRT",
  Russia: "RUS",
  Turkey: "TUR",
  Malaysia: "MYS",
};
export function getCountryCode(countryName) {
  if (!countryName) return "F1";
  return (
    COUNTRY_CODES[countryName] || countryName.substring(0, 3).toUpperCase()
  );
}
export function formatGapTime(gap) {
  if (!gap) return "-";
  if (typeof gap === "string" && gap.startsWith("+")) return gap;
  return `+${gap}`;
}
export function formatLapTime(millis) {
  if (!millis) return "-";
  const minutes = Math.floor(millis / 60000);
  const seconds = ((millis % 60000) / 1000).toFixed(3);
  return `${minutes}:${seconds.padStart(6, "0")}`;
}

export function formatMsToSector(ms) {
  if (ms === null || ms === undefined || Number.isNaN(Number(ms))) return "-";
  const val = Number(ms);
  if (val >= 60000) {
    const mins = Math.floor(val / 60000);
    const secs = ((val % 60000) / 1000).toFixed(3).padStart(6, "0");
    return `${mins}:${secs}`;
  }
  return (val / 1000).toFixed(3);
}

export function formatOrdinal(n) {
  const num = Number(n);
  if (!num || Number.isNaN(num)) return "-";
  const v = num % 100;
  const suffix =
    v >= 11 && v <= 13
      ? "th"
      : num % 10 === 1
        ? "st"
        : num % 10 === 2
          ? "nd"
          : num % 10 === 3
            ? "rd"
            : "th";
  return `${num}${suffix}`;
}

export function formatDriverNumber(val) {
  if (val === undefined || val === null || val === "" || val === "\\N")
    return null;
  const num = Number(val);
  if (!Number.isNaN(num) && num > 0) return Math.trunc(num);
  return String(val);
}

export function formatBirthDate(dateStr) {
  if (!dateStr || dateStr === "-") return "-";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function splitDriverName(fullName, fallback = "") {
  const raw = String(fullName || fallback || "").trim();
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return { firstName: "", lastName: parts[0] || fallback || "" };
  }
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts[parts.length - 1],
  };
}
