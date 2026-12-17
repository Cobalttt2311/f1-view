// Helpers for the Hall of Fame (champion list + detail pages)

export function normalizeName(name = "") {
  return String(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim();
}

/** "2008, 2014, 2015" -> [2008, 2014, 2015] */
export function parseChampionYears(str = "") {
  return String(str || "")
    .split(/[^0-9]+/)
    .map(Number)
    .filter((n) => n >= 1950 && n <= 2100)
    .sort((a, b) => a - b);
}

/** "2007 – 2026" -> { start: 2007, end: 2026 } (null if unparsable) */
export function parseSeasonsActive(str = "", fallbackYears = []) {
  const nums = String(str || "")
    .split(/[^0-9]+/)
    .map(Number)
    .filter((n) => n >= 1950 && n <= 2100);
  if (nums.length >= 2) return { start: nums[0], end: nums[nums.length - 1] };
  if (nums.length === 1) return { start: nums[0], end: nums[0] };
  if (fallbackYears.length)
    return { start: fallbackYears[0], end: fallbackYears[fallbackYears.length - 1] };
  return null;
}

export function yearRange(start, end) {
  if (!start || !end || end < start) return [];
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function toPercent(part, total, digits = 1) {
  const p = Number(part);
  const t = Number(total);
  if (!t || Number.isNaN(p) || Number.isNaN(t)) return 0;
  return Number(((p / t) * 100).toFixed(digits));
}

export function getEraKey(firstTitleYear) {
  if (!firstTitleYear) return "unknown";
  if (firstTitleYear < 1980) return "classic";
  if (firstTitleYear < 2000) return "golden";
  return "modern";
}

export const ERA_OPTIONS = [
  { value: "all", label: "All Eras" },
  { value: "classic", label: "1950 – 1979" },
  { value: "golden", label: "1980 – 1999" },
  { value: "modern", label: "2000 – Present" },
];

export const CHAMPION_SORT_OPTIONS = [
  { value: "titles", label: "Most Titles" },
  { value: "wins", label: "Most Wins" },
  { value: "podiums", label: "Most Podiums" },
  { value: "first", label: "Earliest Title" },
  { value: "latest", label: "Latest Title" },
  { value: "name", label: "Name (A–Z)" },
];

// Patch fields omitted by /analytics/hall-of-fame due to name-join mismatches in the backend.
// Only used when the API returns empty/null values.
const CHAMPION_DATA_FALLBACKS = {
  "nino-farina": {
    championship_years: "1950",
    nationality: "Italian",
  },
  "juan-manuel-fangio": {
    driver_id: 579,
    nationality: "Argentine",
    championship_years: "1951, 1954, 1955, 1956, 1957",
    total_wins: 24,
    total_podiums: 35,
  },
  "kimi-antonelli": {
    driver_id: 863,
    nationality: "Italian",
    championship_years: "2026",
    total_wins: 10,
    total_podiums: 21,
  },
};

export function enrichChampion(ch) {
  const fb = CHAMPION_DATA_FALLBACKS[ch.slug] || {};
  const merged = {
    ...ch,
    driver_id: ch.driver_id ?? fb.driver_id ?? null,
    nationality: ch.nationality || fb.nationality || null,
    championship_years: ch.championship_years || fb.championship_years || "",
    total_wins: ch.total_wins || (!ch.driver_id ? fb.total_wins : ch.total_wins) || 0,
    total_podiums:
      ch.total_podiums || (!ch.driver_id ? fb.total_podiums : ch.total_podiums) || 0,
  };
  const years = parseChampionYears(merged.championship_years);
  return {
    ...merged,
    years,
    firstTitle: years[0] || null,
    lastTitle: years[years.length - 1] || null,
    era: getEraKey(years[0]),
  };
}

export function sortChampions(list, sortKey) {
  const arr = [...list];
  const num = (v) => Number(v) || 0;
  const cmp = {
    titles: (a, b) => num(b.titles_count) - num(a.titles_count) || num(b.total_wins) - num(a.total_wins),
    wins: (a, b) => num(b.total_wins) - num(a.total_wins),
    podiums: (a, b) => num(b.total_podiums) - num(a.total_podiums),
    first: (a, b) => (a.firstTitle || 9999) - (b.firstTitle || 9999),
    latest: (a, b) => (b.lastTitle || 0) - (a.lastTitle || 0),
    name: (a, b) => String(a.driver_name).localeCompare(String(b.driver_name)),
  }[sortKey];
  return cmp ? arr.sort(cmp) : arr;
}

/** Find a driver's rank (1-based) in a list sorted by `valueKey` desc. */
export function findRank(list, driverName, valueKey) {
  if (!Array.isArray(list) || !driverName) return null;
  const target = normalizeName(driverName);
  const sorted = [...list].sort(
    (a, b) => (Number(b[valueKey]) || 0) - (Number(a[valueKey]) || 0),
  );
  const idx = sorted.findIndex((r) => normalizeName(r.driver_name) === target);
  return idx === -1 ? null : { rank: idx + 1, row: sorted[idx] };
}

/** Collapse per-season rows into consecutive team stints. */
export function buildTeamStints(seasonRows) {
  const stints = [];
  seasonRows.forEach((r) => {
    const team = r.team || r.season_team;
    if (!team) return;
    const last = stints[stints.length - 1];
    if (last && last.team === team && r.year - last.to <= 2) {
      last.to = r.year;
    } else {
      stints.push({ team, from: r.year, to: r.year });
    }
  });
  return stints;
}
