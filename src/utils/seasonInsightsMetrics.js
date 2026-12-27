export const METRIC_TITLES = {
  "world-champions": "World Champions Hall of Fame",
  "biggest-movers": "Greatest Comebacks & Positions Gained",
  "pit-stops-eff": "Pit Stop Efficiency & Duration",
  "teammate-quali": "Teammate Qualifying Head-to-Head",
  "driver-form": "Driver Rolling Form",
  "points-progression": "Cumulative Season Points Trajectory",
  "pole-to-win": "Pole-to-Win Conversion Rate",
  "dnf-circuits": "High DNF & Incident-Prone Circuits",
  "deep-grid-wins": "Victories from Deepest Grid Slots",
  "most-laps-led": "All-Time Laps Led",
  "fastest-speeds": "Fastest Race Speed Traps",
  "all-time-winners": "All-Time Grand Prix Winners",
  "constructor-one-twos": "Constructor 1–2 Finishes",
  "youngest-winners": "Youngest Grand Prix Winners",
  "circuit-masters": "King of the Circuit",
};

export const METRIC_DESCRIPTIONS = {
  "world-champions":
    "Formula 1 World Drivers' Champions across history with editorial biographies and championship years.",
  "biggest-movers":
    "Drivers who gained the most positions from their starting grid slot to the checkered flag.",
  "pit-stops-eff":
    "Average pit stop duration and efficiency per constructor across the selected season.",
  "teammate-quali":
    "Head-to-head qualifying battle comparing teammates driving the same car.",
  "driver-form":
    "5-race moving average tracking the average points scored across each driver's last 5 Grands Prix.",
  "points-progression":
    "Cumulative championship points trajectory round-by-round throughout the season.",
  "pole-to-win":
    "Percentage of pole-position qualifiers who converted P1 on the grid into a Grand Prix victory.",
  "dnf-circuits":
    "Circuits with the highest historical retirement (Did Not Finish) rates.",
  "deep-grid-wins":
    "Rare Grand Prix victories achieved after starting from P10 or further back on the grid.",
  "most-laps-led":
    "All-time drivers who have led the most race laps in P1 across Formula 1 history.",
  "fastest-speeds":
    "Highest recorded race speed-trap velocities in Formula 1 history.",
  "all-time-winners":
    "Drivers with the most Grand Prix victories in Formula 1 history.",
  "constructor-one-twos":
    "Constructors that achieved the most 1st and 2nd place finishes in the same race.",
  "youngest-winners":
    "The youngest drivers ever to win a Formula 1 World Championship Grand Prix.",
  "circuit-masters":
    "Drivers with the most victories at a single specific circuit.",
};

export const SEASONAL_METRIC_OPTIONS = [
  { value: "teammate-quali", label: "Teammate H2H" },
  { value: "points-progression", label: "Points Trajectory" },
  { value: "driver-form", label: "Driver Rolling Form" },
  { value: "pit-stops-eff", label: "Pit Stop Efficiency" },
  { value: "biggest-movers", label: "Biggest Movers" },
];

export const HISTORICAL_METRIC_OPTIONS = [
  { value: "world-champions", label: "World Champions Hall of Fame" },
  { value: "all-time-winners", label: "All-Time Grand Prix Winners" },
  { value: "circuit-masters", label: "King of the Circuit" },
  { value: "youngest-winners", label: "Youngest Race Winners in F1 History" },
  {
    value: "fastest-speeds",
    label: "Fastest Race Speed Traps Recorded in History",
  },
  { value: "pole-to-win", label: "Pole-to-Win Conversion Rate" },
  { value: "most-laps-led", label: "All-Time Laps Led" },
  { value: "deep-grid-wins", label: "Miracle Wins from Deepest Grid" },
  { value: "dnf-circuits", label: "High DNF & Incident-Prone Tracks" },
  { value: "constructor-one-twos", label: "Constructor 1-2 Finishes in History" },
];

export function formatInsightColumn(key) {
  return String(key || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/\bDnf\b/g, "DNF")
    .replace(/\bGp\b/g, "GP")
    .replace(/\bKph\b/g, "km/h")
    .replace(/\bPct\b/g, "%");
}
