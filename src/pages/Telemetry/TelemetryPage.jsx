import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSeason } from "../../context/SeasonContext";
import { F1Api, toArray, toObject } from "../../api/client";
import F1Select from "../../components/common/F1Select";
import DriverBadge from "../../components/common/DriverBadge";
import TeamBadge from "../../components/common/TeamBadge";
import { ChartSkeleton, TablePanelSkeleton } from "../../components/common/Skeleton";
import { getHeroImage, getTeamLogo } from "../../utils/f1Assets";
import { getTeamColor } from "../../utils/teamColors";
import LaptimeRecordsChart from "../../components/charts/LaptimeRecordsChart";
import LapChart from "../LapChart/LapChart";

const COMPOUND_META = {
  SOFT: { label: "SOFT", short: "S", color: "#ef4444", icon: "/assets/tyres/0.0.png" },
  MEDIUM: { label: "MEDIUM", short: "M", color: "#facc15", icon: "/assets/tyres/1.0.png" },
  HARD: { label: "HARD", short: "H", color: "#f3f4f6", icon: "/assets/tyres/2.0.png" },
  INTERMEDIATE: { label: "INTERMEDIATE", short: "I", color: "#22c55e", icon: "/assets/tyres/3.0.png" },
  WET: { label: "WET", short: "W", color: "#3b82f6", icon: "/assets/tyres/4.0.png" },
};

// Fallback lookup so driver full names & team logos always render even if API was not restarted
const DRIVER_FALLBACK_MAP = {
  RUS: { name: "George Russell", team: "Mercedes" },
  ANT: { name: "Kimi Antonelli", team: "Mercedes" },
  LEC: { name: "Charles Leclerc", team: "Ferrari" },
  HAM: { name: "Lewis Hamilton", team: "Ferrari" },
  VER: { name: "Max Verstappen", team: "Red Bull" },
  HAD: { name: "Isack Hadjar", team: "Red Bull" },
  LAW: { name: "Liam Lawson", team: "RB F1 Team" },
  TSU: { name: "Yuki Tsunoda", team: "RB F1 Team" },
  LIN: { name: "Arvid Lindblad", team: "RB F1 Team" },
  NOR: { name: "Lando Norris", team: "McLaren" },
  PIA: { name: "Oscar Piastri", team: "McLaren" },
  ALO: { name: "Fernando Alonso", team: "Aston Martin" },
  STR: { name: "Lance Stroll", team: "Aston Martin" },
  GAS: { name: "Pierre Gasly", team: "Alpine" },
  DOO: { name: "Jack Doohan", team: "Alpine" },
  COL: { name: "Franco Colapinto", team: "Alpine" },
  ALB: { name: "Alexander Albon", team: "Williams" },
  SAI: { name: "Carlos Sainz", team: "Williams" },
  OCO: { name: "Esteban Ocon", team: "Haas F1 Team" },
  BEA: { name: "Oliver Bearman", team: "Haas F1 Team" },
  HUL: { name: "Nico Hulkenberg", team: "Audi" },
  BOR: { name: "Gabriel Bortoleto", team: "Audi" },
  PER: { name: "Sergio Perez", team: "Cadillac" },
  BOT: { name: "Valtteri Bottas", team: "Cadillac" },
  RIC: { name: "Daniel Ricciardo", team: "RB F1 Team" },
  MAG: { name: "Kevin Magnussen", team: "Haas F1 Team" },
  ZHO: { name: "Guanyu Zhou", team: "Kick Sauber" },
};

function enrichDriverMeta(d) {
  if (!d) return d;
  const code = String(d.driver_code || "").trim().toUpperCase();
  const fb = DRIVER_FALLBACK_MAP[code] || {};
  const rawName = d.driver_name && d.driver_name !== code ? d.driver_name : fb.name || code;
  const rawTeam = d.team_name || fb.team || "";
  return {
    ...d,
    driver_code: code,
    driver_name: rawName,
    team_name: rawTeam,
  };
}

function getCompoundMeta(compound) {
  const key = String(compound || "").trim().toUpperCase();
  return (
    COMPOUND_META[key] || {
      label: key || "UNKNOWN",
      short: key ? key[0] : "?",
      color: "#64748b",
      icon: null,
    }
  );
}

function formatMsToSector(ms) {
  if (ms === undefined || ms === null || Number.isNaN(Number(ms))) return "-";
  const totalSec = Number(ms) / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec - mins * 60;
  return mins > 0 ? `${mins}:${secs.toFixed(3).padStart(6, "0")}` : secs.toFixed(3);
}

function getPointAtTime(points, targetTimeMs) {
  if (!Array.isArray(points) || points.length === 0) return null;
  if (targetTimeMs <= (points[0].t ?? 0)) return points[0];
  const last = points[points.length - 1];
  if (targetTimeMs >= (last.t ?? 0)) return last;
  for (let i = 1; i < points.length; i++) {
    if ((points[i].t ?? 0) >= targetTimeMs) return points[i];
  }
  return last;
}

function splitDriverName(fullName = "") {
  const parts = String(fullName || "").trim().split(/\s+/);
  if (parts.length <= 1) return { first: "", last: parts[0] || "-" };
  return {
    first: parts.slice(0, -1).join(" "),
    last: parts[parts.length - 1],
  };
}

function interpolateAtDistance(points, targetDist) {
  if (!Array.isArray(points) || points.length === 0) return null;
  if (targetDist <= (points[0].d ?? 0)) return points[0];
  const last = points[points.length - 1];
  if (targetDist >= (last.d ?? 0)) return last;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    if ((p1.d ?? 0) >= targetDist) {
      const span = Math.max(0.001, (p1.d ?? 0) - (p0.d ?? 0));
      const ratio = (targetDist - (p0.d ?? 0)) / span;
      return {
        d: targetDist,
        t: (p0.t ?? 0) + ((p1.t ?? 0) - (p0.t ?? 0)) * ratio,
        s: (p0.s ?? 0) + ((p1.s ?? 0) - (p0.s ?? 0)) * ratio,
        th: (p0.th ?? 0) + ((p1.th ?? 0) - (p0.th ?? 0)) * ratio,
        b: ratio < 0.5 ? Boolean(p0.b) : Boolean(p1.b),
      };
    }
  }
  return last;
}

function computeLapBreakdown(points) {
  if (!Array.isArray(points) || points.length === 0) {
    return { fullThrottle: 0, heavyBraking: 0, cornering: 0 };
  }
  let fullT = 0;
  let braking = 0;
  let corner = 0;
  points.forEach((p) => {
    if (p.b) braking += 1;
    else if ((p.th ?? 0) >= 95) fullT += 1;
    else corner += 1;
  });
  const total = Math.max(1, points.length);
  const ftPct = Math.round((fullT / total) * 100);
  const brPct = Math.round((braking / total) * 100);
  const coPct = Math.max(0, 100 - ftPct - brPct);
  return { fullThrottle: ftPct, heavyBraking: brPct, cornering: coPct };
}

const ALT_TRACE_PALETTE = [
  "#fde047",
  "#38bdf8",
  "#a855f7",
  "#fb923c",
  "#f43f5e",
  "#4ade80",
  "#22d3ee",
  "#e879f9",
  "#facc15",
];

function resolveComparisonColors(drivers) {
  if (!Array.isArray(drivers) || drivers.length === 0) return [];
  const used = new Set();
  let altIdx = 0;

  return drivers.map((drv, idx) => {
    const base = drv?.team_name
      ? getTeamColor(drv.team_name)
      : ALT_TRACE_PALETTE[idx % ALT_TRACE_PALETTE.length];
    const norm = String(base).toLowerCase();
    if (!used.has(norm)) {
      used.add(norm);
      return base;
    }
    while (
      altIdx < ALT_TRACE_PALETTE.length &&
      used.has(ALT_TRACE_PALETTE[altIdx].toLowerCase())
    ) {
      altIdx += 1;
    }
    const chosen =
      ALT_TRACE_PALETTE[altIdx % ALT_TRACE_PALETTE.length] || "#fde047";
    altIdx += 1;
    used.add(chosen.toLowerCase());
    return chosen;
  });
}

function buildCornerZones(corners, points, maxDist) {
  if (!Array.isArray(corners) || corners.length === 0) return [];
  const zones = [];
  let i = 0;
  while (i < corners.length) {
    const startC = corners[i];
    let endC = startC;
    const nums = [`${startC.number}${startC.letter || ""}`];
    const groupCorners = [startC];
    while (
      i + 1 < corners.length &&
      (corners[i + 1].distance ?? 0) - (endC.distance ?? 0) < 260
    ) {
      i += 1;
      endC = corners[i];
      nums.push(`${endC.number}${endC.letter || ""}`);
      groupCorners.push(endC);
    }
    const dStart = Math.max(0, (startC.distance ?? 0) - 90);
    const dEnd = Math.min(maxDist, (endC.distance ?? 0) + 90);
    // Evaluate minimum apex speed across the corner zone
    let minZoneSpd = Infinity;
    groupCorners.forEach((gc) => {
      const pt = interpolateAtDistance(points, gc.distance ?? 0);
      if (pt?.s != null && pt.s < minZoneSpd) minZoneSpd = pt.s;
    });
    const spd = Number.isFinite(minZoneSpd) ? minZoneSpd : 180;
    const speedClass =
      spd < 145 ? "LOW SPEED" : spd < 225 ? "MEDIUM SPEED" : "HIGH SPEED";
    zones.push({
      dStart,
      dEnd,
      dCenter: (dStart + dEnd) / 2,
      nums,
      groupCorners,
      speedClass,
    });
    i += 1;
  }
  return zones;
}

function getFloatingTooltipStyle(x, y) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const flipLeft = x > vw - 220;
  const flipDown = y < 150;
  return {
    left: `${flipLeft ? x - 14 : x + 14}px`,
    top: `${flipDown ? y + 16 : y - 12}px`,
    transform: `translate(${flipLeft ? "-100%" : "0"}, ${flipDown ? "0" : "-100%"})`,
  };
}

function AwsTelemetryChart({
  axisTitle,
  minLabel,
  maxLabel,
  yMin,
  yMax,
  maxDist,
  currentDist,
  drivers,
  driverColors,
  corners,
  cornerZones,
  valueAccessor,
  formatTooltipValue,
  showTurnHeader = false,
  zeroReferenceLine = false,
}) {
  const [hoverInfo, setHoverInfo] = useState(null);
  const svgW = 1040;
  const topHeaderH = showTurnHeader ? 34 : 10;
  const plotH = 165;
  const botPad = 14;
  const svgH = topHeaderH + plotH + botPad;
  const padL = 44;
  const padR = 14;
  const plotW = svgW - padL - padR;
  const safeMaxDist = Math.max(1, maxDist || 1);

  const xForDist = (d) =>
    padL + (Math.min(Math.max(0, d), safeMaxDist) / safeMaxDist) * plotW;
  const yForVal = (v) => {
    const clamped = Math.min(yMax, Math.max(yMin, v ?? yMin));
    return topHeaderH + plotH - ((clamped - yMin) / Math.max(0.001, yMax - yMin)) * (plotH - 12) - 6;
  };

  const handleSvgMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * svgW;
    if (svgX < padL || svgX > svgW - padR) {
      setHoverInfo(null);
      return;
    }
    const rawDist = ((svgX - padL) / plotW) * safeMaxDist;
    const targetDist = Math.min(rawDist, currentDist);

    const rows = [];
    drivers.forEach((drv, dIdx) => {
      const pts = (drv.points || []).filter((p) => (p.d ?? 0) <= currentDist + 1);
      if (pts.length === 0) return;
      let lo = 0;
      let hi = pts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((pts[mid].d ?? 0) < targetDist) lo = mid + 1;
        else hi = mid;
      }
      let bestPt = pts[lo];
      if (lo > 0) {
        const prevPt = pts[lo - 1];
        if (
          Math.abs((prevPt.d ?? 0) - targetDist) <
          Math.abs((bestPt.d ?? 0) - targetDist)
        ) {
          bestPt = prevPt;
        }
      }
      const val = valueAccessor(bestPt);
      rows.push({
        driver_code: drv.driver_code,
        color: driverColors[dIdx] || "#e10600",
        val,
        x: xForDist(bestPt.d ?? 0),
        y: yForVal(val),
      });
    });

    if (rows.length === 0) {
      setHoverInfo(null);
      return;
    }
    setHoverInfo({
      clientX: e.clientX,
      clientY: e.clientY,
      dist: targetDist,
      x: xForDist(targetDist),
      rows,
    });
  };

  const cursorX = xForDist(currentDist);
  const gridCols = 44;
  const gridRows = 6;

  return (
    <div className="aws-chart-panel">
      <div className="aws-chart-scroll">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="aws-chart-svg"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setHoverInfo(null)}
        >
          {/* Shaded Corner Speed Zones + Bracket Headers */}
          {cornerZones.map((z, idx) => {
            const x1 = xForDist(z.dStart);
            const x2 = xForDist(z.dEnd);
            const w = Math.max(16, x2 - x1);
            const cx = (x1 + x2) / 2;
            return (
              <g key={`zone-${idx}`}>
                <rect
                  x={x1}
                  y={topHeaderH}
                  width={w}
                  height={plotH}
                  fill="rgba(255, 255, 255, 0.045)"
                />
                {showTurnHeader && (
                  <>
                    <text
                      x={cx}
                      y={11}
                      textAnchor="middle"
                      className="aws-zone-speed-lbl"
                    >
                      {z.speedClass}
                    </text>
                    <path
                      d={`M ${x1 + 2} 19 L ${x1 + 2} 14 L ${x2 - 2} 14 L ${x2 - 2} 19`}
                      fill="none"
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="1"
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* Fine Mesh Grid */}
          {Array.from({ length: gridCols + 1 }).map((_, idx) => {
            const gx = padL + (idx / gridCols) * plotW;
            return (
              <line
                key={`gx-${idx}`}
                x1={gx}
                y1={topHeaderH}
                x2={gx}
                y2={topHeaderH + plotH}
                stroke="rgba(255,255,255,0.035)"
                strokeWidth="1"
              />
            );
          })}

          {zeroReferenceLine && yMin < 0 && yMax > 0 && (
            <line
              x1={padL}
              y1={yForVal(0)}
              x2={svgW - padR}
              y2={yForVal(0)}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}
          {Array.from({ length: gridRows + 1 }).map((_, idx) => {
            const gy = topHeaderH + (idx / gridRows) * plotH;
            return (
              <line
                key={`gy-${idx}`}
                x1={padL}
                y1={gy}
                x2={svgW - padR}
                y2={gy}
                stroke="rgba(255,255,255,0.045)"
                strokeWidth="1"
              />
            );
          })}

          {/* Turn Numbers Inside Top of Plot (De-overlapped) */}
          {showTurnHeader &&
            (() => {
              const items = [];
              let lastRightEdge = padL;
              corners.forEach((c, idx) => {
                if (c.distance === null || c.distance === undefined) return;
                const rawCx = xForDist(c.distance);
                const isFirst = items.length === 0;
                const label = isFirst
                  ? `TURN ${c.number}${c.letter || ""}`
                  : `${c.number}${c.letter || ""}`;
                const halfWidth = isFirst ? 28 : 9;
                const minGap = 6;
                let cx = rawCx;
                if (cx - halfWidth < lastRightEdge + minGap) {
                  cx = lastRightEdge + minGap + halfWidth;
                }
                lastRightEdge = cx + halfWidth;
                items.push({ key: `turn-lbl-${idx}`, cx, label });
              });
              return items.map((it) => (
                <text
                  key={it.key}
                  x={it.cx}
                  y={topHeaderH + 17}
                  textAnchor="middle"
                  className="aws-turn-num-lbl"
                >
                  {it.label}
                </text>
              ));
            })()}

          {/* Left Y-Axis Accent Line & Rotated Labels (AWS Style) */}
          <line
            x1={padL}
            y1={topHeaderH}
            x2={padL}
            y2={topHeaderH + plotH}
            stroke={driverColors[1] || "#fde047"}
            strokeWidth="1.6"
          />
          <text
            x={16}
            y={topHeaderH + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90, 16, ${topHeaderH + plotH / 2})`}
            className="aws-yaxis-title"
          >
            {axisTitle}
          </text>
          <text
            x={33}
            y={topHeaderH + 22}
            textAnchor="middle"
            transform={`rotate(-90, 33, ${topHeaderH + 22})`}
            className="aws-yaxis-bound"
          >
            {maxLabel}
          </text>
          <text
            x={33}
            y={topHeaderH + plotH - 22}
            textAnchor="middle"
            transform={`rotate(-90, 33, ${topHeaderH + plotH - 22})`}
            className="aws-yaxis-bound"
          >
            {minLabel}
          </text>

          {/* Animated Telemetry Traces */}
          {drivers.map((drv, dIdx) => {
            const color = driverColors[dIdx] || "#e10600";
            const pts = (drv.points || []).filter((p) => (p.d ?? 0) <= currentDist + 1);
            if (pts.length === 0) return null;

            const pathD = pts
              .map((p, idx) => {
                const x = xForDist(p.d ?? 0).toFixed(1);
                const y = yForVal(valueAccessor(p)).toFixed(1);
                return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
              })
              .join(" ");

            const lastPt = pts[pts.length - 1];
            const lx = xForDist(lastPt.d ?? 0);
            const ly = yForVal(valueAccessor(lastPt));

            return (
              <g key={drv.driver_code}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={lx} cy={ly} r="3.2" fill={color} />
              </g>
            );
          })}

          {/* Playback Cursor */}
          <line
            x1={cursorX}
            y1={topHeaderH}
            x2={cursorX}
            y2={topHeaderH + plotH}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Interactive Hover Crosshair + Dots */}
          {hoverInfo && (
            <g pointerEvents="none">
              <line
                x1={hoverInfo.x}
                y1={topHeaderH}
                x2={hoverInfo.x}
                y2={topHeaderH + plotH}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1"
              />
              {hoverInfo.rows.map((r) => (
                <circle
                  key={`hover-${r.driver_code}`}
                  cx={r.x}
                  cy={r.y}
                  r="4.2"
                  fill={r.color}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
              ))}
            </g>
          )}
        </svg>
      </div>

      {hoverInfo && (
        <div
          className="f1-stint-tooltip aws-telemetry-tooltip"
          style={getFloatingTooltipStyle(hoverInfo.clientX, hoverInfo.clientY)}
        >
          <div className="f1-stint-tooltip-head">
            <strong className="f1-stint-tooltip-code">
              {(hoverInfo.dist / 1000).toFixed(3)} km
            </strong>
          </div>
          <div className="f1-stint-tooltip-body">
            {hoverInfo.rows.map((r) => (
              <div key={r.driver_code} className="aws-telemetry-tooltip-row">
                <span
                  className="aws-telemetry-tooltip-line"
                  style={{ backgroundColor: r.color }}
                />
                <span className="aws-telemetry-tooltip-code">
                  {r.driver_code}
                </span>
                <strong className="aws-telemetry-tooltip-val">
                  {formatTooltipValue ? formatTooltipValue(r.val) : Math.round(r.val)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TelemetryPage() {
  const { season } = useSeason();
  const [searchParams] = useSearchParams();
  const roundParam = Number(searchParams.get("round"));
  const [selectedRound, setSelectedRound] = useState(
    roundParam > 0 ? roundParam : 1
  );

  useEffect(() => {
    if (roundParam > 0) {
      setSelectedRound(roundParam);
    }
  }, [roundParam]);

  const [activeTab, setActiveTab] = useState("lap-chart");
  const [stintSession, setStintSession] = useState("R");
  const [sectorSession, setSectorSession] = useState("R");
  const [lapChartFilter, setLapChartFilter] = useState(null);
  const [qualiSortAsc, setQualiSortAsc] = useState(true);

  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsPickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Live graph animation state (track remains static)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [hasRunStarted, setHasRunStarted] = useState(false);
  const [hoveredStint, setHoveredStint] = useState(null);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(null);

  // 1. Available rounds for current season (FastF1 telemetry + calendar fallback for Lap Chart)
  const { data: availableRounds = [], isLoading: loadingRounds } = useQuery({
    queryKey: ["telemetryAvailableRounds", season],
    queryFn: async () => {
      const res = await F1Api.getTelemetryAvailableRounds(season);
      return toArray(res);
    },
  });

  const { data: calendarRounds = [], isLoading: loadingCalendarRounds } =
    useQuery({
      queryKey: ["raceCalendar", season],
      queryFn: async () => {
        const res = await F1Api.getRaceCalendar(season);
        return toArray(res);
      },
    });

  const hasRounds = availableRounds.length > 0;
  const roundOptions = hasRounds ? availableRounds : calendarRounds;
  const hasAnyRounds = roundOptions.length > 0;
  const loadingAnyRounds = loadingRounds && loadingCalendarRounds;

  useEffect(() => {
    if (roundOptions.length > 0) {
      const exists = roundOptions.some(
        (r) => Number(r.round) === Number(selectedRound)
      );
      if (!exists) {
        setSelectedRound(Number(roundOptions[0].round));
      }
    }
  }, [roundOptions, season]);

  const activeRoundObj = useMemo(
    () =>
      roundOptions.find((r) => Number(r.round) === Number(selectedRound)) ||
      roundOptions[0] ||
      {},
    [roundOptions, selectedRound]
  );

  const heroBgUrl = activeRoundObj?.circuit_name
    ? getHeroImage(
        activeRoundObj.circuit_name,
        activeRoundObj.grand_prix_name,
        activeRoundObj.location,
        activeRoundObj.country,
        activeRoundObj.circuit_id
      )
    : "/assets/hero/dashboard_hero.jpg";

  // 2. Qualifying overview (weather + driver list)
  const {
    data: overviewData = {},
    isLoading: loadingOverview,
    isFetching: fetchingOverview,
  } = useQuery({
    queryKey: ["telemetryOverview", season, selectedRound, "Q"],
    queryFn: async () => {
      const res = await F1Api.getTelemetryOverview(season, selectedRound, "Q");
      return toObject(res);
    },
    enabled: hasRounds && !!selectedRound,
  });

  const driverOptions = useMemo(() => {
    const raw = Array.isArray(overviewData.drivers) ? overviewData.drivers : [];
    return raw.map(enrichDriverMeta);
  }, [overviewData.drivers]);

  const weather = overviewData.weather || null;

  useEffect(() => {
    if (driverOptions.length > 0) {
      setSelectedDrivers((prev) => {
        const valid = prev.filter((code) =>
          driverOptions.some((d) => d.driver_code === code)
        );
        if (valid.length > 0) return valid;
        return driverOptions.slice(0, 2).map((d) => d.driver_code);
      });
    } else {
      setSelectedDrivers([]);
    }
  }, [driverOptions]);

  const toggleDriverCode = (code) => {
    setSelectedDrivers((prev) => {
      if (prev.includes(code)) {
        if (prev.length <= 1) return prev; // keep at least 1 driver selected
        return prev.filter((c) => c !== code);
      }
      return [...prev, code];
    });
  };

  const applyDriverPreset = (preset) => {
    if (!driverOptions.length) return;
    if (preset === "top2") {
      setSelectedDrivers(driverOptions.slice(0, 2).map((d) => d.driver_code));
    } else if (preset === "top3") {
      setSelectedDrivers(driverOptions.slice(0, 3).map((d) => d.driver_code));
    } else if (preset === "top5") {
      setSelectedDrivers(driverOptions.slice(0, 5).map((d) => d.driver_code));
    } else if (preset === "all") {
      setSelectedDrivers(driverOptions.map((d) => d.driver_code));
    }
  };

  const driversParam = useMemo(() => {
    return selectedDrivers.filter(Boolean).join(",");
  }, [selectedDrivers]);

  // 3. Qualifying Lap telemetry comparison
  const {
    data: lapCompData = {},
    isLoading: loadingLapComp,
    isFetching: fetchingLapComp,
  } = useQuery({
    queryKey: ["telemetryLapComp", season, selectedRound, "Q", driversParam],
    queryFn: async () => {
      const res = await F1Api.getTelemetryLapComparison(
        season,
        selectedRound,
        "Q",
        driversParam
      );
      return toObject(res);
    },
    enabled:
      hasRounds &&
      activeTab === "lap-telemetry" &&
      !!selectedRound &&
      selectedDrivers.length > 0,
  });

  // 3b. Qualifying sectors for driver cards (S1/S2/S3 purple/green/yellow)
  const { data: qualiSectorsRaw = [] } = useQuery({
    queryKey: ["telemetryQualiSectors", season, selectedRound, "Q"],
    queryFn: async () => {
      const res = await F1Api.getTelemetrySectors(season, selectedRound, "Q");
      return toArray(res).map(enrichDriverMeta);
    },
    enabled: hasRounds && activeTab === "lap-telemetry" && !!selectedRound,
  });

  // 3c. Qualifying laps for LAPS count & TYRE compound/age in Qualifying Timing Tower
  const { data: qualiLapsRaw = [] } = useQuery({
    queryKey: ["telemetryQualiLaps", season, selectedRound, "Q"],
    queryFn: async () => {
      const res = await F1Api.getTelemetryRaceLaps(season, selectedRound, "Q");
      return toArray(res).map(enrichDriverMeta);
    },
    enabled: hasRounds && activeTab === "lap-telemetry" && !!selectedRound,
  });

  const { qualiSectorMap, qualiSectorMins } = useMemo(() => {
    const map = {};
    let minS1 = Infinity;
    let minS2 = Infinity;
    let minS3 = Infinity;
    qualiSectorsRaw.forEach((row) => {
      if (!row?.driver_code) return;
      map[row.driver_code] = row;
      if (row.best_s1_ms > 0 && row.best_s1_ms < minS1) minS1 = row.best_s1_ms;
      if (row.best_s2_ms > 0 && row.best_s2_ms < minS2) minS2 = row.best_s2_ms;
      if (row.best_s3_ms > 0 && row.best_s3_ms < minS3) minS3 = row.best_s3_ms;
    });
    return {
      qualiSectorMap: map,
      qualiSectorMins: {
        s1: Number.isFinite(minS1) ? minS1 : null,
        s2: Number.isFinite(minS2) ? minS2 : null,
        s3: Number.isFinite(minS3) ? minS3 : null,
      },
    };
  }, [qualiSectorsRaw]);

  const qualiTimingRows = useMemo(() => {
    const lapStats = {};
    qualiLapsRaw.forEach((r) => {
      const code = r?.driver_code;
      if (!code) return;
      if (!lapStats[code]) {
        lapStats[code] = {
          driver_code: code,
          driver_name: r.driver_name || code,
          team_name: r.team_name || "",
          totalLaps: 0,
          bestLapMs: Infinity,
          lastCompound: null,
          lastLapNo: 0,
          laps: {},
        };
      }
      const lapNo = Number(r.lap_number || 0);
      if (lapNo > lapStats[code].totalLaps) lapStats[code].totalLaps = lapNo;
      if (lapNo >= lapStats[code].lastLapNo && r.compound) {
        lapStats[code].lastLapNo = lapNo;
        lapStats[code].lastCompound = r.compound;
      }
      lapStats[code].laps[lapNo] = r.compound || null;
      const ms =
        r.lap_time_ms != null
          ? Number(r.lap_time_ms)
          : r.lap_time_sec != null
            ? Number(r.lap_time_sec) * 1000
            : null;
      if (ms != null && ms > 0 && !r.is_pit_out && ms < lapStats[code].bestLapMs) {
        lapStats[code].bestLapMs = ms;
      }
    });

    const codes = new Set([
      ...qualiSectorsRaw.map((s) => s?.driver_code).filter(Boolean),
      ...Object.keys(lapStats),
    ]);
    if (codes.size === 0) return [];

    let globalBestMs = Infinity;
    const rawRows = Array.from(codes).map((code) => {
      const secRow = qualiSectorMap[code] || {};
      const lapRow = lapStats[code] || {};
      const fullName = secRow.driver_name || lapRow.driver_name || code;
      const parts = String(fullName).trim().split(/\s+/);
      const lastName = (parts[parts.length - 1] || code).toUpperCase();
      const teamName = secRow.team_name || lapRow.team_name || "";

      const bestMs =
        secRow.best_lap_ms != null && secRow.best_lap_ms > 0
          ? Number(secRow.best_lap_ms)
          : Number.isFinite(lapRow.bestLapMs)
            ? lapRow.bestLapMs
            : null;
      if (bestMs != null && bestMs < globalBestMs) globalBestMs = bestMs;

      let tyreAge = null;
      if (lapRow.lastCompound && lapRow.totalLaps > 0) {
        let count = 0;
        for (let l = lapRow.totalLaps; l >= 1; l--) {
          const c = lapRow.laps[l];
          if (!c || c === lapRow.lastCompound) count++;
          else break;
        }
        tyreAge = count > 0 ? count : null;
      }

      return {
        driver_code: code,
        driver_name: fullName,
        lastName,
        team_name: teamName,
        bestMs,
        bestLapStr:
          secRow.best_lap_str ||
          (bestMs != null ? formatMsToSector(bestMs) : "-"),
        secRow,
        compound: lapRow.lastCompound || null,
        tyreAge,
        totalLaps: lapRow.totalLaps || 0,
      };
    });

    const getSectorBar = (ms, minMs, isPurpleFlag) => {
      if (ms == null) return null;
      const val = Number(ms);
      const isPurple =
        Boolean(isPurpleFlag) || (minMs != null && Math.abs(val - minMs) < 1);
      const status = isPurple
        ? "is-purple"
        : minMs != null && val - minMs <= 500
          ? "is-green"
          : "is-yellow";
      return { status, str: `${(val / 1000).toFixed(3)}s` };
    };

    const validGlobalBest = Number.isFinite(globalBestMs) ? globalBestMs : null;

    return rawRows
      .map((r) => ({
        ...r,
        isGlobalBest:
          r.bestMs != null &&
          validGlobalBest != null &&
          Math.abs(r.bestMs - validGlobalBest) < 1,
        gapSec:
          r.bestMs != null && validGlobalBest != null
            ? (r.bestMs - validGlobalBest) / 1000
            : null,
        s1: getSectorBar(
          r.secRow.best_s1_ms,
          qualiSectorMins.s1,
          r.secRow.is_purple_s1
        ),
        s2: getSectorBar(
          r.secRow.best_s2_ms,
          qualiSectorMins.s2,
          r.secRow.is_purple_s2
        ),
        s3: getSectorBar(
          r.secRow.best_s3_ms,
          qualiSectorMins.s3,
          r.secRow.is_purple_s3
        ),
      }))
      .sort((a, b) => {
        if (a.bestMs == null && b.bestMs == null) return 0;
        if (a.bestMs == null) return 1;
        if (b.bestMs == null) return -1;
        return qualiSortAsc ? a.bestMs - b.bestMs : b.bestMs - a.bestMs;
      });
  }, [
    qualiSectorsRaw,
    qualiLapsRaw,
    qualiSectorMap,
    qualiSectorMins,
    qualiSortAsc,
  ]);

  const renderSectorStrip = (sectorRow, driverLapMs = null) => {
    if (!sectorRow) return null;
    const rawSectors = [
      {
        label: "S1",
        ms: sectorRow.best_s1_ms,
        isPurple: sectorRow.is_purple_s1,
        minMs: qualiSectorMins.s1,
      },
      {
        label: "S2",
        ms: sectorRow.best_s2_ms,
        isPurple: sectorRow.is_purple_s2,
        minMs: qualiSectorMins.s2,
      },
      {
        label: "S3",
        ms: sectorRow.best_s3_ms,
        isPurple: sectorRow.is_purple_s3,
        minMs: qualiSectorMins.s3,
      },
    ];
    if (!rawSectors.some((s) => s.ms > 0)) return null;

    const sumSectorsMs = rawSectors.reduce(
      (acc, s) => acc + (s.ms > 0 ? s.ms : 0),
      0
    );
    const totalLapMs =
      driverLapMs > 0 ? driverLapMs : maxTimeMs > 0 ? maxTimeMs : sumSectorsMs;

    let cumulativeMs = 0;
    const sectors = rawSectors.map((sec) => {
      const share =
        sumSectorsMs > 0 && sec.ms > 0 ? sec.ms / sumSectorsMs : 1 / 3;
      const durMs = share * totalLapMs;
      const startMs = cumulativeMs;
      const endMs = cumulativeMs + durMs;
      cumulativeMs = endMs;
      return { ...sec, startMs, endMs };
    });

    return (
      <div className="aws-sector-strip">
        {sectors.map((sec) => {
          const span = Math.max(1, sec.endMs - sec.startMs);
          const progress = hasRunStarted
            ? Math.min(1, Math.max(0, (currentTimeMs - sec.startMs) / span))
            : 0;
          const isCompleted = hasRunStarted && progress >= 0.999;
          const isActive = hasRunStarted && progress > 0 && !isCompleted;

          let toneClass = "is-pending";
          if (isCompleted) {
            toneClass = "is-yellow";
            if (sec.isPurple || (sec.minMs && sec.ms === sec.minMs)) {
              toneClass = "is-purple";
            } else if (
              sec.minMs &&
              sec.ms > 0 &&
              sec.ms <= sec.minMs * 1.012
            ) {
              toneClass = "is-green";
            }
          } else if (isActive) {
            toneClass = "is-active";
          }

          return (
            <div key={sec.label} className={`aws-sector-cell ${toneClass}`}>
              <span className="aws-sector-lbl">{sec.label}</span>
              <div className="aws-sector-bar">
                <div
                  className="aws-sector-bar-fill"
                  style={{ width: `${(progress * 100).toFixed(2)}%` }}
                />
              </div>
              <span className="aws-sector-time">
                {isCompleted && sec.ms > 0
                  ? formatMsToSector(sec.ms)
                  : "--.---"}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const rawCompDrivers = useMemo(() => {
    const raw = Array.isArray(lapCompData.drivers) ? lapCompData.drivers : [];
    const enriched = raw.map(enrichDriverMeta);
    // Keep order aligned with selectedDrivers
    const ordered = [];
    selectedDrivers.forEach((code) => {
      const match = enriched.find((d) => d.driver_code === code);
      if (match && !ordered.some((o) => o.driver_code === match.driver_code)) {
        ordered.push(match);
      }
    });
    enriched.forEach((d) => {
      if (!ordered.some((o) => o.driver_code === d.driver_code)) ordered.push(d);
    });
    return ordered;
  }, [lapCompData.drivers, selectedDrivers]);

  const corners = Array.isArray(lapCompData.corners) ? lapCompData.corners : [];

  const {
    compDrivers,
    maxTimeMs,
    maxDist,
    minSpeed,
    maxSpeed,
    minDelta,
    maxDelta,
  } = useMemo(() => {
    let mTime = 0;
    let mDist = 0;
    let minS = Infinity;
    let maxS = 0;
    rawCompDrivers.forEach((d) => {
      const pts = d.points || [];
      pts.forEach((p) => {
        if ((p.t ?? 0) > mTime) mTime = p.t ?? 0;
        if ((p.d ?? 0) > mDist) mDist = p.d ?? 0;
        if (p.s != null) {
          if (p.s < minS) minS = p.s;
          if (p.s > maxS) maxS = p.s;
        }
      });
    });
    if (!Number.isFinite(minS)) minS = 50;
    if (maxS <= 0) maxS = 340;

    // Pick fastest driver as 0.000s delta reference
    let refIdx = 0;
    let bestLapMs = Infinity;
    rawCompDrivers.forEach((d, idx) => {
      if (d.lap_time_ms != null && d.lap_time_ms < bestLapMs) {
        bestLapMs = d.lap_time_ms;
        refIdx = idx;
      }
    });

    const refDriver = rawCompDrivers[refIdx];
    const refRawPts = refDriver?.points || [];
    const refStartT = refRawPts[0]?.t ?? 0;
    const refPts = refRawPts.map((p) => ({
      d: p.d ?? 0,
      t: (p.t ?? 0) - refStartT,
    }));

    const interpolateRefTime = (targetDist) => {
      if (refPts.length === 0) return 0;
      if (targetDist <= refPts[0].d) return refPts[0].t;
      const last = refPts[refPts.length - 1];
      if (targetDist >= last.d) return last.t;
      let lo = 0;
      let hi = refPts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (refPts[mid].d < targetDist) lo = mid + 1;
        else hi = mid;
      }
      if (lo === 0) return refPts[0].t;
      const p0 = refPts[lo - 1];
      const p1 = refPts[lo];
      const span = p1.d - p0.d;
      if (span <= 1e-6) return p1.t;
      const ratio = (targetDist - p0.d) / span;
      return p0.t + ratio * (p1.t - p0.t);
    };

    let minD = 0;
    let maxD = 0;
    const enrichedDrivers = rawCompDrivers.map((d, idx) => {
      const pts = d.points || [];
      const startT = pts[0]?.t ?? 0;
      const isRef = idx === refIdx;
      const nextPts = pts.map((p) => {
        const delta = isRef
          ? 0
          : (((p.t ?? 0) - startT) - interpolateRefTime(p.d ?? 0)) / 1000;
        if (delta < minD) minD = delta;
        if (delta > maxD) maxD = delta;
        return { ...p, delta };
      });
      return { ...d, points: nextPts };
    });

    // Ensure non-zero y-axis span for delta chart
    if (maxD - minD < 0.05) {
      minD = -0.1;
      maxD = 0.2;
    } else {
      const pad = Math.max(0.03, (maxD - minD) * 0.1);
      minD = minD < 0 ? minD - pad : Math.min(0, minD);
      maxD = maxD + pad;
    }

    return {
      compDrivers: enrichedDrivers,
      maxTimeMs: mTime,
      maxDist: mDist,
      minSpeed: Math.round(minS),
      maxSpeed: Math.round(maxS),
      minDelta: Number(minD.toFixed(2)),
      maxDelta: Number(maxD.toFixed(2)),
    };
  }, [rawCompDrivers]);

  const driverColors = useMemo(() => resolveComparisonColors(compDrivers), [compDrivers]);

  // Default to full lap visible on load; clicking Run animates from 0 -> maxTimeMs
  useEffect(() => {
    setIsPlaying(false);
    setHasRunStarted(maxTimeMs > 0);
    setCurrentTimeMs(maxTimeMs);
    lastFrameRef.current = null;
  }, [season, selectedRound, driversParam, maxTimeMs]);

  useEffect(() => {
    if (!isPlaying || maxTimeMs <= 0) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const tick = (now) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const deltaMs = now - lastFrameRef.current;
      lastFrameRef.current = now;

      setCurrentTimeMs((prev) => {
        const next = prev + deltaMs * playbackSpeed * 3.2;
        if (next >= maxTimeMs) {
          setIsPlaying(false);
          return maxTimeMs;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackSpeed, maxTimeMs]);

  const primaryDriver = compDrivers[0] || null;
  const secondaryDriver = compDrivers[1] || null;
  const currentPrimaryPoint = getPointAtTime(primaryDriver?.points || [], currentTimeMs);
  const currentDist = currentPrimaryPoint?.d ?? maxDist;

  const cornerZones = useMemo(
    () => buildCornerZones(corners, primaryDriver?.points || [], maxDist),
    [corners, primaryDriver, maxDist]
  );

  // Normalize Static Track Map colored by faster driver per segment + speed callouts
  const trackMapGeometry = useMemo(() => {
    const pts = primaryDriver?.points || [];
    if (pts.length < 2) return null;
    const valid = pts.filter((p) => p.x !== null && p.y !== null);
    if (valid.length < 2) return null;

    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    valid.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const w = 640;
    const h = 360;
    const padX = 28;
    const padY = 26;
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const scale = Math.min((w - padX * 2) / spanX, (h - padY * 2) / spanY);
    const offsetX = (w - spanX * scale) / 2;
    const offsetY = (h - spanY * scale) / 2;

    const project = (x, y) => ({
      px: offsetX + (x - minX) * scale,
      py: h - (offsetY + (y - minY) * scale),
    });

    const projectedPts = valid.map((p) => ({
      ...p,
      ...project(p.x, p.y),
    }));

    // Compute track centroid
    let sumX = 0,
      sumY = 0;
    projectedPts.forEach((p) => {
      sumX += p.px;
      sumY += p.py;
    });
    const centerX = sumX / projectedPts.length;
    const centerY = sumY / projectedPts.length;

    const c1 = driverColors[0] || "#e10600";

    const segments = [];
    for (let i = 1; i < projectedPts.length; i++) {
      const a = projectedPts[i - 1];
      const b = projectedPts[i];
      let bestSpd = b.s ?? 0;
      let segColor = c1;
      for (let dIdx = 1; dIdx < compDrivers.length; dIdx++) {
        const dPts = compDrivers[dIdx]?.points || [];
        if (dPts.length > 1) {
          const pOther = interpolateAtDistance(dPts, b.d ?? 0);
          if (pOther && (pOther.s ?? 0) > bestSpd) {
            bestSpd = pOther.s ?? 0;
            segColor = driverColors[dIdx] || c1;
          }
        }
      }
      segments.push({
        x1: a.px,
        y1: a.py,
        x2: b.px,
        y2: b.py,
        color: segColor,
      });
    }

    const fullPathD = projectedPts
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`)
      .join(" ");

    // Helper: minimum distance from point (x, y) to any track segment
    const minDistToTrack = (x, y) => {
      let minD = Infinity;
      for (let i = 1; i < projectedPts.length; i++) {
        const ax = projectedPts[i - 1].px;
        const ay = projectedPts[i - 1].py;
        const bx = projectedPts[i].px;
        const by = projectedPts[i].py;
        const dx = bx - ax;
        const dy = by - ay;
        const len2 = dx * dx + dy * dy;
        let t = 0;
        if (len2 > 0) {
          t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
        }
        const cx = ax + t * dx;
        const cy = ay + t * dy;
        const d = Math.hypot(x - cx, y - cy);
        if (d < minD) minD = d;
      }
      return minD;
    };

    // Helper: locate corner anchor on track + local perpendicular normal
    const getCornerAnchor = (c) => {
      let bestIdx = 0;
      let bestDiff = Infinity;
      if (c.distance != null) {
        for (let i = 0; i < projectedPts.length; i++) {
          const diff = Math.abs((projectedPts[i].d ?? 0) - c.distance);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestIdx = i;
          }
        }
      } else if (c.x != null && c.y != null) {
        const pr = project(c.x, c.y);
        for (let i = 0; i < projectedPts.length; i++) {
          const diff = Math.hypot(projectedPts[i].px - pr.px, projectedPts[i].py - pr.py);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestIdx = i;
          }
        }
      }
      const nPts = projectedPts.length;
      const iPrev = (bestIdx - 4 + nPts) % nPts;
      const iNext = (bestIdx + 4) % nPts;
      const p0 = projectedPts[bestIdx];
      const pPrev = projectedPts[iPrev];
      const pNext = projectedPts[iNext];

      // Local tangent
      const tx = pNext.px - pPrev.px;
      const ty = pNext.py - pPrev.py;
      const tLen = Math.hypot(tx, ty) || 1;
      const ux = tx / tLen;
      const uy = ty / tLen;

      // Two perpendicular candidate normals
      const n1x = -uy;
      const n1y = ux;
      const n2x = uy;
      const n2y = -ux;

      // Also check bisector (convex outside of corner bend)
      const v1x = pPrev.px - p0.px;
      const v1y = pPrev.py - p0.py;
      const v2x = pNext.px - p0.px;
      const v2y = pNext.py - p0.py;
      let bx = -(v1x + v2x);
      let by = -(v1y + v2y);
      const bLen = Math.hypot(bx, by);
      if (bLen > 0.5) {
        bx /= bLen;
        by /= bLen;
      } else {
        bx = n1x;
        by = n1y;
      }

      return { px: p0.px, py: p0.py, ux, uy, n1x, n1y, n2x, n2y, bx, by };
    };

    // Place each turn number in the clearest spot around its corner apex
    const turnLabels = [];
    const offsetDist = 17.5;
    corners.forEach((c, idx) => {
      if (c.distance == null && (c.x == null || c.y == null)) return;
      const { px, py, ux, uy, n1x, n1y, n2x, n2y, bx, by } = getCornerAnchor(c);

      // Candidate directions around the apex (normal 1, normal 2, bisector, angled normals)
      const dirs = [
        { dx: n1x, dy: n1y, bias: 1.0 },
        { dx: n2x, dy: n2y, bias: 1.0 },
        { dx: bx, dy: by, bias: 1.2 },
        { dx: -bx, dy: -by, bias: 0.9 },
        {
          dx: (n1x + 0.45 * ux) / Math.hypot(n1x + 0.45 * ux, n1y + 0.45 * uy),
          dy: (n1y + 0.45 * uy) / Math.hypot(n1x + 0.45 * ux, n1y + 0.45 * uy),
          bias: 0.7,
        },
        {
          dx: (n1x - 0.45 * ux) / Math.hypot(n1x - 0.45 * ux, n1y - 0.45 * uy),
          dy: (n1y - 0.45 * uy) / Math.hypot(n1x - 0.45 * ux, n1y - 0.45 * uy),
          bias: 0.7,
        },
        {
          dx: (n2x + 0.45 * ux) / Math.hypot(n2x + 0.45 * ux, n2y + 0.45 * uy),
          dy: (n2y + 0.45 * uy) / Math.hypot(n2x + 0.45 * ux, n2y + 0.45 * uy),
          bias: 0.7,
        },
        {
          dx: (n2x - 0.45 * ux) / Math.hypot(n2x - 0.45 * ux, n2y - 0.45 * uy),
          dy: (n2y - 0.45 * uy) / Math.hypot(n2x - 0.45 * ux, n2y - 0.45 * uy),
          bias: 0.7,
        },
      ];

      let bestPos = { lx: px + n1x * offsetDist, ly: py + n1y * offsetDist };
      let bestScore = -Infinity;

      dirs.forEach((d) => {
        const cx = px + d.dx * offsetDist;
        const cy = py + d.dy * offsetDist;
        const trackClearance = minDistToTrack(cx, cy);
        let minLabelDist = 999;
        turnLabels.forEach((prev) => {
          const ld = Math.hypot(cx - prev.lx, cy - prev.ly);
          if (ld < minLabelDist) minLabelDist = ld;
        });

        // Penalize edge clipping
        const edgeMargin = Math.min(cx - 12, w - 12 - cx, cy - 12, h - 12 - cy);
        const edgePenalty = edgeMargin < 0 ? edgeMargin * 4 : 0;
        const overlapPenalty = minLabelDist < 17 ? (17 - minLabelDist) * 3.5 : 0;

        const score =
          trackClearance * 2.2 +
          Math.min(minLabelDist, 24) * 1.4 +
          d.bias -
          overlapPenalty +
          edgePenalty;

        if (score > bestScore) {
          bestScore = score;
          bestPos = { lx: cx, ly: cy };
        }
      });

      turnLabels.push({
        key: `map-turn-${idx}`,
        text: `${c.number}${c.letter || ""}`,
        px,
        py,
        lx: bestPos.lx,
        ly: bestPos.ly,
      });
    });

    // Global relaxation pass: ensure no two labels overlap and none sit on the track
    for (let iter = 0; iter < 6; iter++) {
      for (let i = 0; i < turnLabels.length; i++) {
        for (let j = i + 1; j < turnLabels.length; j++) {
          const a = turnLabels[i];
          const b = turnLabels[j];
          const dx = b.lx - a.lx;
          const dy = b.ly - a.ly;
          const dist = Math.hypot(dx, dy) || 0.1;
          const minSep = 16.5;
          if (dist < minSep) {
            const push = ((minSep - dist) / 2) * 0.85;
            const ux = dx / dist;
            const uy = dy / dist;
            a.lx -= ux * push;
            a.ly -= uy * push;
            b.lx += ux * push;
            b.ly += uy * push;
          }
        }
      }
      // Keep labels away from the track ribbon and within viewBox
      turnLabels.forEach((lbl) => {
        const dTrack = minDistToTrack(lbl.lx, lbl.ly);
        if (dTrack < 12.5) {
          const vx = lbl.lx - lbl.px;
          const vy = lbl.ly - lbl.py;
          const vLen = Math.hypot(vx, vy) || 1;
          lbl.lx = lbl.px + (vx / vLen) * 16.5;
          lbl.ly = lbl.py + (vy / vLen) * 16.5;
        }
        lbl.lx = Math.max(12, Math.min(w - 12, lbl.lx));
        lbl.ly = Math.max(12, Math.min(h - 12, lbl.ly));
      });
    }

    return {
      w,
      h,
      project,
      segments,
      fullPathD,
      turnLabels,
    };
  }, [primaryDriver, compDrivers, driverColors, corners]);

  // 4. Stints, Sectors, Practices queries
  const { data: raceStintsRaw = [], isLoading: loadingRaceStints } = useQuery({
    queryKey: ["telemetryStints", season, selectedRound, "R"],
    queryFn: async () => {
      const res = await F1Api.getTelemetryStints(season, selectedRound, "R");
      return toArray(res);
    },
    enabled: hasRounds && activeTab === "stints" && !!selectedRound,
  });

  const { data: sprintStintsRaw = [], isLoading: loadingSprintStints } = useQuery({
    queryKey: ["telemetryStints", season, selectedRound, "S"],
    queryFn: async () => {
      const res = await F1Api.getTelemetryStints(season, selectedRound, "S");
      return toArray(res);
    },
    enabled: hasRounds && activeTab === "stints" && !!selectedRound,
  });

  const availableStintSessions = useMemo(() => {
    const opts = [];
    if (raceStintsRaw.length > 0) opts.push({ value: "R", label: "Race" });
    if (sprintStintsRaw.length > 0) opts.push({ value: "S", label: "Sprint" });
    return opts;
  }, [raceStintsRaw, sprintStintsRaw]);

  useEffect(() => {
    if (availableStintSessions.length > 0) {
      if (!availableStintSessions.some((o) => o.value === stintSession)) {
        setStintSession(availableStintSessions[0].value);
      }
    } else {
      setStintSession("R");
    }
  }, [availableStintSessions, stintSession]);

  const stintsData = stintSession === "S" ? sprintStintsRaw : raceStintsRaw;
  const loadingStints = loadingRaceStints || loadingSprintStints;

  const { data: apiLapSessions = [] } = useQuery({
    queryKey: ["telemetryLapSessions", season, selectedRound],
    queryFn: async () => {
      const res = await F1Api.getTelemetryLapSessions(season, selectedRound);
      return toArray(res);
    },
    enabled: hasRounds && activeTab === "sectors" && !!selectedRound,
  });

  const { data: raceLapsRaw = [], isLoading: loadingRaceLaps } = useQuery({
    queryKey: ["telemetryRaceLaps", season, selectedRound, sectorSession],
    queryFn: async () => {
      const res = await F1Api.getTelemetryRaceLaps(
        season,
        selectedRound,
        sectorSession
      );
      return toArray(res).map(enrichDriverMeta);
    },
    enabled: hasRounds && activeTab === "sectors" && !!selectedRound,
  });

  // Fallback to /races/{year}/{round}/lap-chart if backend was not restarted yet
  const { data: fallbackLapChartRaw = [] } = useQuery({
    queryKey: ["telemetryFallbackLapChart", season, selectedRound],
    queryFn: async () => {
      const res = await F1Api.getLapChart(season, selectedRound);
      return toArray(res);
    },
    enabled:
      hasRounds &&
      activeTab === "sectors" &&
      !!selectedRound &&
      sectorSession === "R" &&
      !loadingRaceLaps &&
      raceLapsRaw.length === 0,
  });

  const LAP_SESSION_LABELS = {
    R: "Race",
    Q: "Qualifying",
    S: "Sprint",
    SQ: "Sprint Qualifying",
    FP1: "Free Practice 1",
    FP2: "Free Practice 2",
    FP3: "Free Practice 3",
  };

  const availableSectorSessions = useMemo(() => {
    const base =
      apiLapSessions.length > 0
        ? apiLapSessions
        : raceLapsRaw.length > 0 || fallbackLapChartRaw.length > 0
          ? ["R"]
          : [];
    return base.map((code) => ({
      value: code,
      label: LAP_SESSION_LABELS[code] || code,
    }));
  }, [apiLapSessions, raceLapsRaw.length, fallbackLapChartRaw.length]);

  useEffect(() => {
    if (availableSectorSessions.length > 0) {
      if (!availableSectorSessions.some((o) => o.value === sectorSession)) {
        setSectorSession(availableSectorSessions[0].value);
      }
    } else {
      setSectorSession("R");
    }
  }, [availableSectorSessions, sectorSession]);

  useEffect(() => {
    setLapChartFilter(null);
  }, [season, selectedRound, sectorSession]);

  const loadingSectors = loadingRaceLaps;

  const stintsByDriver = useMemo(() => {
    const map = {};
    let maxLap = 1;
    let totalPitStops = 0;

    // Build qualifying order map as fallback for grid position
    const qualiOrderMap = {};
    driverOptions.forEach((d, idx) => {
      qualiOrderMap[d.driver_code] = idx + 1;
    });

    stintsData.forEach((raw) => {
      const s = enrichDriverMeta(raw);
      if ((s.lap_end ?? 0) > maxLap) maxLap = s.lap_end;
      if (!map[s.driver_code]) {
        map[s.driver_code] = {
          driver_code: s.driver_code,
          driver_name: s.driver_name || s.driver_code,
          team_name: s.team_name || "",
          position_order:
            s.position_order != null ? Number(s.position_order) : null,
          grid_position:
            s.grid_position != null
              ? Number(s.grid_position)
              : qualiOrderMap[s.driver_code] || null,
          max_lap: 0,
          stints: [],
        };
      }
      if ((s.lap_end ?? 0) > map[s.driver_code].max_lap) {
        map[s.driver_code].max_lap = s.lap_end ?? 0;
      }
      map[s.driver_code].stints.push(s);
    });

    const list = Object.values(map).map((drv) => {
      drv.stints.sort((a, b) => (a.stint_number ?? 0) - (b.stint_number ?? 0));
      totalPitStops += Math.max(0, drv.stints.length - 1);
      return drv;
    });

    // Sort by official race finish position if available; otherwise by laps completed descending, then qualifying order
    list.sort((a, b) => {
      if (a.position_order != null && b.position_order != null) {
        return a.position_order - b.position_order;
      }
      if (a.position_order != null) return -1;
      if (b.position_order != null) return 1;
      if (b.max_lap !== a.max_lap) return b.max_lap - a.max_lap;
      const qa = a.grid_position ?? 99;
      const qb = b.grid_position ?? 99;
      return qa - qb;
    });

    return { list, maxLap, totalPitStops };
  }, [stintsData, driverOptions]);

  // Build Race Lap-by-Lap Matrix (with Pit Out (PO) markers)
  const raceLapMatrix = useMemo(() => {
    const pitOutLookup = new Set();
    raceStintsRaw.forEach((st) => {
      const code = String(st.driver_code || "").trim().toUpperCase();
      if ((st.stint_number ?? 1) > 1 && st.lap_start != null) {
        pitOutLookup.add(`${code}:${st.lap_start}`);
      }
    });

    const sourceRows =
      raceLapsRaw.length > 0
        ? raceLapsRaw
        : fallbackLapChartRaw.map((lt) => {
            const enriched = enrichDriverMeta({
              driver_code: lt.driver_code,
              driver_name: lt.driver_name,
            });
            const lapNo = Number(lt.lap);
            const ms = lt.lap_time_ms != null ? Number(lt.lap_time_ms) : null;
            return {
              ...enriched,
              lap_number: lapNo,
              lap_time_ms: ms,
              lap_time_sec: ms != null ? Number((ms / 1000).toFixed(3)) : null,
              lap_time_str: lt.lap_time_str || (ms != null ? formatMsToSector(ms) : null),
              is_pit_out: pitOutLookup.has(`${enriched.driver_code}:${lapNo}`),
            };
          });

    if (sourceRows.length === 0) return { drivers: [], maxLap: 0, globalBestSec: null };

    const byDriver = {};
    let maxLap = 1;
    let globalBestSec = Infinity;

    // Order fallback from qualifying / race stints
    const finishOrderMap = {};
    stintsByDriver.list.forEach((d, idx) => {
      finishOrderMap[d.driver_code] = d.position_order ?? idx + 1;
    });

    sourceRows.forEach((r) => {
      const code = r.driver_code;
      if (!code) return;
      const lapNo = Number(r.lap_number);
      if (lapNo > maxLap) maxLap = lapNo;
      if (!byDriver[code]) {
        const parts = String(r.driver_name || code).trim().split(/\s+/);
        const lastName = (parts[parts.length - 1] || code).toUpperCase();
        byDriver[code] = {
          driver_code: code,
          driver_name: r.driver_name || code,
          lastName,
          team_name: r.team_name || "",
          position_order:
            r.position_order != null
              ? Number(r.position_order)
              : finishOrderMap[code] ?? 99,
          bestSec: Infinity,
          totalLaps: 0,
          lastLapNo: 0,
          lastCompound: null,
          laps: {},
        };
      }
      const sec =
        r.lap_time_sec != null
          ? Number(r.lap_time_sec)
          : r.lap_time_ms != null
            ? Number((Number(r.lap_time_ms) / 1000).toFixed(3))
            : null;
      const timeStr =
        r.lap_time_str ||
        (r.lap_time_ms != null
          ? formatMsToSector(r.lap_time_ms)
          : sec != null
            ? formatMsToSector(sec * 1000)
            : null);
      const isPo =
        Boolean(r.is_pit_out) || pitOutLookup.has(`${code}:${lapNo}`);

      byDriver[code].laps[lapNo] = {
        sec,
        str: timeStr,
        isPo,
        compound: r.compound || null,
      };
      if (lapNo > byDriver[code].totalLaps) {
        byDriver[code].totalLaps = lapNo;
      }
      if (lapNo >= byDriver[code].lastLapNo && r.compound) {
        byDriver[code].lastLapNo = lapNo;
        byDriver[code].lastCompound = r.compound;
      }
      if (sec != null && sec > 0 && !isPo) {
        if (sec < byDriver[code].bestSec) byDriver[code].bestSec = sec;
        if (sec < globalBestSec) globalBestSec = sec;
      }
    });

    const drivers = Object.values(byDriver).sort(
      (a, b) => (a.position_order ?? 99) - (b.position_order ?? 99)
    );

    return {
      drivers,
      maxLap,
      globalBestSec: Number.isFinite(globalBestSec) ? globalBestSec : null,
    };
  }, [raceLapsRaw, fallbackLapChartRaw, raceStintsRaw, stintsByDriver.list]);

  return (
    <section id="view-telemetry" className="content-view active">
      {/* Circuit Hero Banner Header */}
      <div
        className="telemetry-hero-banner"
        style={{
          backgroundImage: `linear-gradient(95deg, rgba(10,11,16,0.94) 0%, rgba(10,11,16,0.78) 55%, rgba(10,11,16,0.92) 100%), url("${heroBgUrl}")`,
        }}
      >
        <div className="telemetry-hero-left">
          <h2 className="page-main-title">
            {hasAnyRounds
              ? activeRoundObj.grand_prix_name || `Round ${selectedRound}`
              : "Race Analytics"}
          </h2>
          {hasAnyRounds && activeRoundObj.circuit_name && (
            <p className="telemetry-hero-sub">
              {activeRoundObj.circuit_name}
              {activeRoundObj.location ? ` | ${activeRoundObj.location}` : ""}
            </p>
          )}
        </div>

        <div className="telemetry-hero-right">
          {hasAnyRounds && (
            <F1Select
              id="telemetry-round-select"
              value={selectedRound}
              onChange={(val) => setSelectedRound(Number(val))}
              options={roundOptions.map((r) => ({
                value: r.round,
                label: r.grand_prix_name || `Round ${r.round}`,
              }))}
            />
          )}

          {weather && (
            <div className="telemetry-weather-strip">
              <span className="telemetry-weather-pill">
                <i className="fa-solid fa-temperature-half"></i> Air{" "}
                {weather.air_temp_avg ?? "-"}°C
              </span>
              <span className="telemetry-weather-pill">
                <i className="fa-solid fa-road"></i> Track{" "}
                {weather.track_temp_avg ?? "-"}°C
              </span>
              <span className="telemetry-weather-pill">
                <i className="fa-solid fa-droplet"></i>{" "}
                {weather.humidity_avg ?? "-"}%
              </span>
              <span className="telemetry-weather-pill">
                <i
                  className={`fa-solid ${
                    weather.rainfall ? "fa-cloud-rain" : "fa-sun"
                  }`}
                ></i>{" "}
                {weather.rainfall ? "Wet" : "Dry"}
              </span>
            </div>
          )}
        </div>
      </div>

      {loadingAnyRounds ? (
        <ChartSkeleton />
      ) : !hasAnyRounds ? (
        <div className="f1-minimal-panel p-4">
          <div className="f1-empty-state">No data available.</div>
        </div>
      ) : (
        <>
          <div className="telemetry-top-meta">
            <div className="f1-minimal-tabs mb-0">
              {[
                { id: "lap-chart", label: "Lap Chart" },
                { id: "lap-telemetry", label: "Qualifying Analysis" },
                { id: "stints", label: "Tyre Strategy" },
                { id: "sectors", label: "Laptime Records" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`f1-minimal-tab ${activeTab === t.id ? "active" : ""}`}
                  onClick={() => setActiveTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* TAB 0: LAP CHART (LEFTMOST TAB) */}
          {activeTab === "lap-chart" && (
            <LapChart embedded roundOverride={selectedRound} />
          )}

          {activeTab !== "lap-chart" && !loadingRounds && !hasRounds && (
            <div className="f1-minimal-panel p-4">
              <div className="f1-empty-state">No data available.</div>
            </div>
          )}

          {/* TAB 1: AWS QUALIFYING ANALYSIS */}
          {activeTab === "lap-telemetry" && (hasRounds || loadingRounds) && (
            <div className="telemetry-live-stack">
              {/* External Control Bar (AWS Broadcast Style) */}
              <div className="aws-controls-console">
                <div className="aws-console-top-row">
                  <div className="aws-console-left">
                    {driverOptions.length > 0 && (
                      <div className="aws-multi-picker-row">
                        <div className="aws-multi-dropdown-wrap" ref={pickerRef}>
                          <button
                            type="button"
                            className="aws-multi-trigger-btn"
                            onClick={() => setIsPickerOpen((o) => !o)}
                          >
                            <i className="fa-solid fa-users-viewfinder"></i>
                            <span>
                              Select Drivers ({selectedDrivers.length})
                            </span>
                            <i
                              className={`fa-solid fa-chevron-${
                                isPickerOpen ? "up" : "down"
                              } aws-multi-chevron`}
                            ></i>
                          </button>

                          {isPickerOpen && (
                            <div className="aws-multi-menu">
                              <div className="aws-multi-menu-head">
                                <span>SELECT DRIVERS</span>
                                <div className="aws-multi-presets">
                                  <button
                                    type="button"
                                    className="aws-preset-link"
                                    onClick={() => applyDriverPreset("top2")}
                                  >
                                    Top 2
                                  </button>
                                  <button
                                    type="button"
                                    className="aws-preset-link"
                                    onClick={() => applyDriverPreset("top3")}
                                  >
                                    Top 3
                                  </button>
                                  <button
                                    type="button"
                                    className="aws-preset-link"
                                    onClick={() => applyDriverPreset("top5")}
                                  >
                                    Top 5
                                  </button>
                                  <button
                                    type="button"
                                    className="aws-preset-link"
                                    onClick={() => applyDriverPreset("all")}
                                  >
                                    All
                                  </button>
                                </div>
                              </div>

                              <div className="aws-multi-list">
                                {driverOptions.map((d, dIdx) => {
                                  const checked = selectedDrivers.includes(
                                    d.driver_code
                                  );
                                  return (
                                    <label
                                      key={d.driver_code}
                                      className={`aws-multi-option ${
                                        checked ? "is-checked" : ""
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() =>
                                          toggleDriverCode(d.driver_code)
                                        }
                                      />
                                      <span className="aws-multi-opt-pos">
                                        P{dIdx + 1}
                                      </span>
                                      <DriverBadge
                                        name={d.driver_name || d.driver_code}
                                        code={d.driver_code}
                                        team={d.team_name}
                                        season={season}
                                        size={22}
                                      />
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Graph Animation Controls */}
                  <div className="aws-console-right">
                    <div className="aws-playback-bar">
                      <button
                        type="button"
                        className={`aws-play-btn ${isPlaying ? "is-playing" : ""}`}
                        onClick={() => {
                          if (!hasRunStarted || (currentTimeMs >= maxTimeMs && maxTimeMs > 0)) {
                            setCurrentTimeMs(0);
                          }
                          setHasRunStarted(true);
                          setIsPlaying((p) => !p);
                        }}
                        disabled={maxTimeMs <= 0}
                      >
                        <i
                          className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"}`}
                        ></i>
                        <span>{isPlaying ? "PAUSE" : "RUN"}</span>
                      </button>

                      <button
                        type="button"
                        className="aws-console-btn"
                        onClick={() => {
                          setIsPlaying(false);
                          setHasRunStarted(false);
                          setCurrentTimeMs(0);
                        }}
                      >
                        <i className="fa-solid fa-rotate-left"></i>
                        <span>RESET</span>
                      </button>

                      <div className="aws-speed-group">
                        {[1, 1.5, 2].map((spd) => (
                          <button
                            key={spd}
                            type="button"
                            className={`aws-speed-btn ${
                              playbackSpeed === spd ? "is-active" : ""
                            }`}
                            onClick={() => setPlaybackSpeed(spd)}
                          >
                            {spd}X
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {maxTimeMs > 0 && (
                  <div className="aws-scrubber-bar">
                    <div className="aws-scrubber-meta">
                      <span className="aws-scrubber-lbl">TRACK DISTANCE</span>
                      <strong className="aws-scrubber-val">
                        {Math.round(currentDist)}{" "}
                        <span className="aws-scrubber-total">
                          / {Math.round(maxDist)} M
                        </span>
                      </strong>
                    </div>
                    <div className="aws-scrubber-track-wrap">
                      <div
                        className="aws-scrubber-progress-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, (currentTimeMs / Math.max(1, maxTimeMs)) * 100)
                          )}%`,
                        }}
                      />
                      <input
                        type="range"
                        min={0}
                        max={maxTimeMs}
                        step={50}
                        value={currentTimeMs}
                        onChange={(e) => {
                          setIsPlaying(false);
                          setHasRunStarted(true);
                          setCurrentTimeMs(Number(e.target.value));
                        }}
                        className="aws-scrubber-input"
                      />
                    </div>
                  </div>
                )}
              </div>

              {loadingRounds ||
              loadingOverview ||
              fetchingOverview ||
              loadingLapComp ||
              fetchingLapComp ||
              (driverOptions.length > 0 && selectedDrivers.length === 0) ? (
                <ChartSkeleton />
              ) : compDrivers.length === 0 ? (
                <div className="f1-minimal-panel p-4">
                  <div className="f1-empty-state">
                    No Qualifying car telemetry available for this round.
                  </div>
                </div>
              ) : (
                /* UNIFIED AWS QUALIFYING ANALYSIS BOARD */
                <div className="aws-quali-board">
                  {/* Top F1 Broadcast Title */}
                  <div className="aws-board-top-bar">
                    <h3 className="aws-board-heading">
                      {(() => {
                        const rawGp = String(
                          activeRoundObj.grand_prix_name || `ROUND ${selectedRound}`
                        )
                          .trim()
                          .toUpperCase();
                        const withPrefix = rawGp.startsWith("FORMULA 1")
                          ? rawGp
                          : `FORMULA 1 ${rawGp}`;
                        return withPrefix.endsWith(String(season))
                          ? withPrefix
                          : `${withPrefix} ${season}`;
                      })()}
                    </h3>
                  </div>

                  {/* 3-Column Comparison: Left Driver | Static Circuit Map | Right Driver */}
                  <div className="aws-board-comparison-grid">
                    {[0, 1].map((slotIdx) => {
                      const drv = compDrivers[slotIdx];
                      if (!drv) return <div key={`empty-${slotIdx}`} />;
                      const other = compDrivers[slotIdx === 0 ? 1 : 0];
                      const color = driverColors[slotIdx] || "#e10600";
                      const posIdx =
                        driverOptions.findIndex(
                          (o) => o.driver_code === drv.driver_code
                        ) + 1 || slotIdx + 1;
                      const breakdown = computeLapBreakdown(drv.points || []);
                      const logoUrl = drv.team_name
                        ? getTeamLogo(drv.team_name, season)
                        : null;
                      const gapMs =
                        drv.lap_time_ms != null && other?.lap_time_ms != null
                          ? drv.lap_time_ms - other.lap_time_ms
                          : null;
                      const gapText =
                        gapMs === null
                          ? "-"
                          : `${gapMs <= 0 ? "" : "+"}${(gapMs / 1000).toFixed(3)}s`;
                      const nameParts = splitDriverName(
                        drv.driver_name || drv.driver_code
                      );
                      const isRight = slotIdx === 1;

                      const driverPanel = (
                        <div
                          key={drv.driver_code}
                          className={`aws-driver-col ${isRight ? "is-right" : ""}`}
                        >
                          {/* Column Overlines: POSITION | DRIVER */}
                          <div className={`aws-col-overlines ${isRight ? "is-right" : ""}`}>
                            <span>{isRight ? "DRIVER" : "POSITION"}</span>
                            <span>{isRight ? "POSITION" : "DRIVER"}</span>
                          </div>

                          {/* Driver Identity Banner */}
                          <div
                            className={`aws-driver-banner ${isRight ? "is-right" : ""}`}
                            style={{
                              borderLeft: isRight ? "none" : `3px solid ${color}`,
                              borderRight: isRight ? `3px solid ${color}` : "none",
                            }}
                          >
                            {!isRight && (
                              <div className="aws-pos-box">{posIdx}</div>
                            )}
                            {isRight && (
                              <div className="aws-logo-box">
                                {logoUrl && (
                                  <img
                                    src={logoUrl}
                                    alt={drv.team_name}
                                    className="aws-team-logo-img"
                                  />
                                )}
                              </div>
                            )}

                            <div className={`aws-name-stack ${isRight ? "is-right" : ""}`}>
                              {nameParts.first && (
                                <span className="aws-first-name">
                                  {nameParts.first.toUpperCase()}
                                </span>
                              )}
                              <strong className="aws-last-name" style={{ color }}>
                                {nameParts.last.toUpperCase()}
                              </strong>
                              <span className="aws-team-name">
                                {(drv.team_name || "FORMULA 1").toUpperCase()}
                              </span>
                            </div>

                            {!isRight && (
                              <div className="aws-logo-box">
                                {logoUrl && (
                                  <img
                                    src={logoUrl}
                                    alt={drv.team_name}
                                    className="aws-team-logo-img"
                                  />
                                )}
                              </div>
                            )}
                            {isRight && (
                              <div className="aws-pos-box">{posIdx}</div>
                            )}
                          </div>

                          {/* LAP TIME | GAP */}
                          <div className={`aws-lap-gap-row ${isRight ? "is-right" : ""}`}>
                            <div className="aws-lap-gap-cell">
                              <span className="aws-meta-lbl">
                                {isRight ? "GAP" : "LAP TIME"}
                              </span>
                              <strong className="aws-meta-val">
                                {isRight ? gapText : drv.lap_time_str || "-"}
                              </strong>
                            </div>
                            <div className="aws-lap-gap-divider" />
                            <div className="aws-lap-gap-cell">
                              <span className="aws-meta-lbl">
                                {isRight ? "LAP TIME" : "GAP"}
                              </span>
                              <strong className="aws-meta-val">
                                {isRight ? drv.lap_time_str || "-" : gapText}
                              </strong>
                            </div>
                          </div>

                          {/* % LAP TIME + 3 Stacked Progress Bars */}
                          <div className={`aws-lap-pct-wrap ${isRight ? "is-right" : ""}`}>
                            {!isRight && (
                              <span className="aws-vertical-pct-lbl">% LAP TIME</span>
                            )}

                            <div className="aws-bars-stack">
                              {[
                                { label: "FULL THROTTLE", val: breakdown.fullThrottle },
                                { label: "HEAVY BRAKING", val: breakdown.heavyBraking },
                                { label: "CORNERING", val: breakdown.cornering },
                              ].map((m) => (
                                <div
                                  key={m.label}
                                  className={`aws-bar-item ${isRight ? "is-right" : ""}`}
                                >
                                  <span className="aws-bar-item-lbl">{m.label}</span>
                                  <div className={`aws-bar-line ${isRight ? "is-right" : ""}`}>
                                    {isRight && (
                                      <strong className="aws-bar-pct-val">{m.val}%</strong>
                                    )}
                                    <div
                                      className={`aws-bar-rail ${isRight ? "is-right" : ""}`}
                                    >
                                      <div
                                        className="aws-bar-fill"
                                        style={{
                                          width: `${m.val}%`,
                                          backgroundColor: color,
                                        }}
                                      />
                                    </div>
                                    {!isRight && (
                                      <strong className="aws-bar-pct-val">{m.val}%</strong>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {isRight && (
                              <span className="aws-vertical-pct-lbl">% LAP TIME</span>
                            )}
                          </div>
                          {renderSectorStrip(
                            qualiSectorMap[drv.driver_code],
                            drv.lap_time_ms
                          )}
                        </div>
                      );

                      if (slotIdx === 0) {
                        return (
                          <React.Fragment key="left-and-map">
                            {driverPanel}
                            {/* Center Static Circuit Track Map */}
                            <div className="aws-center-map-col">
                              {trackMapGeometry && (
                                <svg
                                  viewBox={`0 0 ${trackMapGeometry.w} ${trackMapGeometry.h}`}
                                  className="aws-track-map-svg"
                                >
                                  {/* Outer Track Outline */}
                                  <path
                                    d={trackMapGeometry.fullPathD}
                                    fill="none"
                                    stroke="rgba(255,255,255,0.22)"
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  <path
                                    d={trackMapGeometry.fullPathD}
                                    fill="none"
                                    stroke="#0d0c13"
                                    strokeWidth="7.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  {/* Colored Dominance Segments */}
                                  {trackMapGeometry.segments.map((seg, i) => (
                                    <line
                                      key={i}
                                      x1={seg.x1}
                                      y1={seg.y1}
                                      x2={seg.x2}
                                      y2={seg.y2}
                                      stroke={seg.color}
                                      strokeWidth="4.2"
                                      strokeLinecap="round"
                                    />
                                  ))}
                                  {/* Turn Numbers + Subtle Leader Ticks */}
                                  {trackMapGeometry.turnLabels.map((tl) => {
                                    const vx = tl.lx - tl.px;
                                    const vy = tl.ly - tl.py;
                                    const vLen = Math.hypot(vx, vy) || 1;
                                    const ux = vx / vLen;
                                    const uy = vy / vLen;
                                    const tickStart = 6.2;
                                    const tickEnd = Math.max(tickStart + 1, vLen - 7.5);
                                    return (
                                      <g key={tl.key}>
                                        <line
                                          x1={tl.px + ux * tickStart}
                                          y1={tl.py + uy * tickStart}
                                          x2={tl.px + ux * tickEnd}
                                          y2={tl.py + uy * tickEnd}
                                          stroke="rgba(255,255,255,0.32)"
                                          strokeWidth="1"
                                          strokeLinecap="round"
                                        />
                                        <text
                                          x={tl.lx}
                                          y={tl.ly}
                                          textAnchor="middle"
                                          dominantBaseline="central"
                                          className="aws-map-turn-num"
                                        >
                                          {tl.text}
                                        </text>
                                      </g>
                                    );
                                  })}
                                </svg>
                              )}
                            </div>
                          </React.Fragment>
                        );
                      }
                      return driverPanel;
                    })}
                  </div>

                  {/* EXTRA DRIVERS ROW (3rd, 4th, 5th+ Drivers — Same card size as top row) */}
                  {compDrivers.length > 2 &&
                    (() => {
                      const extras = compDrivers.slice(2);
                      const renderExtraCard = (drv, extraIdx, isRightAligned = false) => {
                        const realIdx = extraIdx + 2;
                        const leader = compDrivers[0];
                        const color = driverColors[realIdx] || "#38bdf8";
                        const posIdx =
                          driverOptions.findIndex(
                            (o) => o.driver_code === drv.driver_code
                          ) + 1 || realIdx + 1;
                        const breakdown = computeLapBreakdown(drv.points || []);
                        const logoUrl = drv.team_name
                          ? getTeamLogo(drv.team_name, season)
                          : null;
                        const gapMs =
                          drv.lap_time_ms != null && leader?.lap_time_ms != null
                            ? drv.lap_time_ms - leader.lap_time_ms
                            : null;
                        const gapText =
                          gapMs === null
                            ? "-"
                            : `${gapMs <= 0 ? "" : "+"}${(gapMs / 1000).toFixed(3)}s`;
                        const nameParts = splitDriverName(
                          drv.driver_name || drv.driver_code
                        );

                        return (
                          <div
                            key={drv.driver_code}
                            className={`aws-driver-col ${isRightAligned ? "is-right" : ""}`}
                          >
                            <div
                              className={`aws-col-overlines ${
                                isRightAligned ? "is-right" : ""
                              }`}
                            >
                              <span>{isRightAligned ? "DRIVER" : "POSITION"}</span>
                              <span>{isRightAligned ? "POSITION" : "DRIVER"}</span>
                            </div>

                            <div
                              className={`aws-driver-banner ${
                                isRightAligned ? "is-right" : ""
                              }`}
                              style={{
                                borderLeft: isRightAligned ? "none" : `3px solid ${color}`,
                                borderRight: isRightAligned
                                  ? `3px solid ${color}`
                                  : "none",
                              }}
                            >
                              {!isRightAligned && (
                                <div className="aws-pos-box">{posIdx}</div>
                              )}
                              {isRightAligned && (
                                <div className="aws-logo-box">
                                  {logoUrl && (
                                    <img
                                      src={logoUrl}
                                      alt={drv.team_name}
                                      className="aws-team-logo-img"
                                    />
                                  )}
                                </div>
                              )}

                              <div
                                className={`aws-name-stack ${
                                  isRightAligned ? "is-right" : ""
                                }`}
                              >
                                {nameParts.first && (
                                  <span className="aws-first-name">
                                    {nameParts.first.toUpperCase()}
                                  </span>
                                )}
                                <strong className="aws-last-name" style={{ color }}>
                                  {nameParts.last.toUpperCase()}
                                </strong>
                                <span className="aws-team-name">
                                  {(drv.team_name || "FORMULA 1").toUpperCase()}
                                </span>
                              </div>

                              {!isRightAligned && (
                                <div className="aws-logo-box">
                                  {logoUrl && (
                                    <img
                                      src={logoUrl}
                                      alt={drv.team_name}
                                      className="aws-team-logo-img"
                                    />
                                  )}
                                </div>
                              )}
                              {isRightAligned && (
                                <div className="aws-pos-box">{posIdx}</div>
                              )}
                            </div>

                            <div
                              className={`aws-lap-gap-row ${
                                isRightAligned ? "is-right" : ""
                              }`}
                            >
                              <div className="aws-lap-gap-cell">
                                <span className="aws-meta-lbl">
                                  {isRightAligned ? "GAP" : "LAP TIME"}
                                </span>
                                <strong className="aws-meta-val">
                                  {isRightAligned ? gapText : drv.lap_time_str || "-"}
                                </strong>
                              </div>
                              <div className="aws-lap-gap-divider" />
                              <div className="aws-lap-gap-cell">
                                <span className="aws-meta-lbl">
                                  {isRightAligned ? "LAP TIME" : "GAP"}
                                </span>
                                <strong className="aws-meta-val">
                                  {isRightAligned ? drv.lap_time_str || "-" : gapText}
                                </strong>
                              </div>
                            </div>

                            <div
                              className={`aws-lap-pct-wrap ${
                                isRightAligned ? "is-right" : ""
                              }`}
                            >
                              {!isRightAligned && (
                                <span className="aws-vertical-pct-lbl">% LAP TIME</span>
                              )}

                              <div className="aws-bars-stack">
                                {[
                                  {
                                    label: "FULL THROTTLE",
                                    val: breakdown.fullThrottle,
                                  },
                                  {
                                    label: "HEAVY BRAKING",
                                    val: breakdown.heavyBraking,
                                  },
                                  { label: "CORNERING", val: breakdown.cornering },
                                ].map((m) => (
                                  <div
                                    key={m.label}
                                    className={`aws-bar-item ${
                                      isRightAligned ? "is-right" : ""
                                    }`}
                                  >
                                    <span className="aws-bar-item-lbl">{m.label}</span>
                                    <div
                                      className={`aws-bar-line ${
                                        isRightAligned ? "is-right" : ""
                                      }`}
                                    >
                                      {isRightAligned && (
                                        <strong className="aws-bar-pct-val">
                                          {m.val}%
                                        </strong>
                                      )}
                                      <div
                                        className={`aws-bar-rail ${
                                          isRightAligned ? "is-right" : ""
                                        }`}
                                      >
                                        <div
                                          className="aws-bar-fill"
                                          style={{
                                            width: `${m.val}%`,
                                            backgroundColor: color,
                                          }}
                                        />
                                      </div>
                                      {!isRightAligned && (
                                        <strong className="aws-bar-pct-val">
                                          {m.val}%
                                        </strong>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {isRightAligned && (
                                <span className="aws-vertical-pct-lbl">% LAP TIME</span>
                              )}
                            </div>
                            {renderSectorStrip(
                            qualiSectorMap[drv.driver_code],
                            drv.lap_time_ms
                          )}
                          </div>
                        );
                      };

                      return (
                        <div className="aws-extra-drivers-section">
                          <div className="aws-extra-drivers-wrap">
                            {extras.map((drv, eIdx) => (
                              <div
                                key={drv.driver_code}
                                className="aws-extra-card-sized"
                              >
                                {renderExtraCard(drv, eIdx, false)}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                  {/* BOTTOM: 4 TELEMETRY CHARTS (SPEED, THROTTLE, BRAKE, DELTA) */}
                  <div className="aws-charts-container">
                    <AwsTelemetryChart
                      axisTitle="SPEED"
                      minLabel={`${minSpeed} KM/H`}
                      maxLabel={`${maxSpeed} KM/H`}
                      yMin={Math.max(0, minSpeed - 15)}
                      yMax={maxSpeed + 15}
                      maxDist={maxDist}
                      currentDist={currentDist}
                      drivers={compDrivers}
                      driverColors={driverColors}
                      corners={corners}
                      cornerZones={cornerZones}
                      valueAccessor={(p) => p.s ?? 0}
                      formatTooltipValue={(v) => `${Math.round(v)} km/h`}
                      showTurnHeader
                    />
                    <AwsTelemetryChart
                      axisTitle="THROTTLE"
                      minLabel="0 %"
                      maxLabel="100 %"
                      yMin={0}
                      yMax={100}
                      maxDist={maxDist}
                      currentDist={currentDist}
                      drivers={compDrivers}
                      driverColors={driverColors}
                      corners={corners}
                      cornerZones={cornerZones}
                      valueAccessor={(p) => p.th ?? 0}
                      formatTooltipValue={(v) => `${Math.round(v)}%`}
                    />
                    <AwsTelemetryChart
                      axisTitle="BRAKE"
                      minLabel="OFF"
                      maxLabel="ON"
                      yMin={0}
                      yMax={1}
                      maxDist={maxDist}
                      currentDist={currentDist}
                      drivers={compDrivers}
                      driverColors={driverColors}
                      corners={corners}
                      cornerZones={cornerZones}
                      valueAccessor={(p) => (p.b ? 1 : 0)}
                      formatTooltipValue={(v) => (v >= 0.5 ? "ON" : "OFF")}
                    />
                    <AwsTelemetryChart
                      axisTitle="DELTA"
                      minLabel={`${minDelta >= 0 ? "+" : ""}${minDelta.toFixed(2)} s`}
                      maxLabel={`${maxDelta >= 0 ? "+" : ""}${maxDelta.toFixed(2)} s`}
                      yMin={minDelta}
                      yMax={maxDelta}
                      maxDist={maxDist}
                      currentDist={currentDist}
                      drivers={compDrivers}
                      driverColors={driverColors}
                      corners={corners}
                      cornerZones={cornerZones}
                      valueAccessor={(p) => p.delta ?? 0}
                      formatTooltipValue={(v) =>
                        `${v >= 0 ? "+" : ""}${v.toFixed(3)} s`
                      }
                      zeroReferenceLine
                    />
                  </div>
                </div>
              )}

              {qualiTimingRows.length > 0 && (() => {
                const showTyreCol = qualiTimingRows.some((r) => Boolean(r.compound));
                const showLapsCol = qualiTimingRows.some((r) => r.totalLaps > 0);
                return (
                <div className="f1-minimal-panel f1-live-timing-panel mt-3">
                  <div className="f1-live-timing-scroll">
                    <table className="f1-live-timing-table is-f1-timing-tower">
                      <thead>
                        <tr>
                          <th className="text-left">POSITION</th>
                          <th
                            className="text-center is-sortable-th"
                            onClick={() => setQualiSortAsc((v) => !v)}
                            title="Sort by Best Lap"
                          >
                            <span className="f1-lt-sort-hdr">
                              BEST LAP
                              <i
                                className={`fa-solid fa-chevron-${qualiSortAsc ? "down" : "up"}`}
                              />
                            </span>
                          </th>
                          <th className="text-center">GAP</th>
                          <th className="text-center">S1</th>
                          <th className="text-center">S2</th>
                          <th className="text-center">S3</th>
                          {showTyreCol && <th className="text-center">TYRE</th>}
                          {showLapsCol && <th className="text-center">LAPS</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {qualiTimingRows.map((drv, idx) => {
                          const tColor = drv.team_name
                            ? getTeamColor(drv.team_name)
                            : "#64748b";
                          const compoundMeta = drv.compound
                            ? getCompoundMeta(drv.compound)
                            : null;

                          return (
                            <tr key={drv.driver_code}>
                              <td className="text-left">
                                <div className="f1-lt-driver-cell">
                                  <span className="f1-lt-pos">{idx + 1}</span>
                                  <span
                                    className="f1-lt-team-bar"
                                    style={{ backgroundColor: tColor }}
                                  />
                                  <span
                                    className="f1-lt-surname"
                                    title={drv.driver_name}
                                  >
                                    {drv.lastName}
                                  </span>
                                </div>
                              </td>
                              <td className="text-center">
                                {drv.bestMs != null ? (
                                  <span
                                    className={`f1-lt-pill ${
                                      drv.isGlobalBest
                                        ? "is-purple"
                                        : "is-green"
                                    }`}
                                  >
                                    {drv.bestLapStr}
                                  </span>
                                ) : (
                                  <span className="f1-lt-empty">-</span>
                                )}
                              </td>
                              <td className="text-center">
                                <span className="f1-lt-gap">
                                  {drv.gapSec != null && drv.gapSec > 0.0005
                                    ? `+${drv.gapSec.toFixed(3)}`
                                    : ""}
                                </span>
                              </td>
                              {[drv.s1, drv.s2, drv.s3].map((secObj, sIdx) => (
                                <td
                                  key={`qsec-${drv.driver_code}-${sIdx}`}
                                  className="text-center"
                                  title={
                                    secObj ? `S${sIdx + 1}: ${secObj.str}` : ""
                                  }
                                >
                                  {secObj ? (
                                    <span
                                      className={`f1-lt-sector-bar ${secObj.status}`}
                                    />
                                  ) : null}
                                </td>
                              ))}
                              {showTyreCol && (
                                <td className="text-center">
                                  {compoundMeta ? (
                                    <div
                                      className="f1-lt-tyre-cell"
                                      title={`${compoundMeta.label}${drv.tyreAge != null ? ` (${drv.tyreAge} laps)` : ""}`}
                                    >
                                      {drv.tyreAge != null && (
                                        <span
                                          className={`f1-lt-tyre-age ${
                                            compoundMeta.short === "M"
                                              ? "is-medium"
                                              : ""
                                          }`}
                                        >
                                          {drv.tyreAge}
                                        </span>
                                      )}
                                      <span
                                        className="f1-lt-tyre-ring"
                                        style={{
                                          borderColor: compoundMeta.color,
                                          color: compoundMeta.color,
                                        }}
                                      >
                                        {compoundMeta.short}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="f1-lt-empty">-</span>
                                  )}
                                </td>
                              )}
                              {showLapsCol && (
                                <td className="text-center">
                                  <span className="f1-lt-laps">
                                    {drv.totalLaps > 0 ? drv.totalLaps : "-"}
                                  </span>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                );
              })()}
            </div>
          )}

          {/* TAB 2: TYRE STRATEGY (BROADCAST TIMELINE STYLE) */}
          {activeTab === "stints" && (hasRounds || loadingRounds) && (
            <div className="f1-minimal-panel f1-stint-board">
              <div className="panel-header-bar">
                <h3 className="panel-title">Tyre Strategy & Pit Stops</h3>
                {availableStintSessions.length > 0 && (
                  <div className="f1-stint-session-dropdown">
                    <F1Select
                      id="telemetry-stint-session-select"
                      value={stintSession}
                      onChange={setStintSession}
                      options={availableStintSessions}
                    />
                  </div>
                )}
              </div>

              {loadingStints ? (
                <TablePanelSkeleton rows={10} cols={3} />
              ) : stintsByDriver.list.length > 0 ? (
                <>
                  <div className="f1-stint-stage">
                    {/* Top Lap Scale Header (0, 10, 20, ...) */}
                    <div className="f1-stint-header-row">
                      <div className="f1-stint-driver-head-spacer" />
                      <div className="f1-stint-axis-track">
                        {(() => {
                          const maxL = Math.max(1, stintsByDriver.maxLap);
                          const ticks = [];
                          const step = maxL <= 25 ? 5 : 10;
                          for (let lap = 0; lap <= maxL; lap += step) {
                            ticks.push(lap);
                          }
                          if (ticks[ticks.length - 1] !== maxL && maxL - ticks[ticks.length - 1] >= 4) {
                            ticks.push(maxL);
                          }
                          return ticks.map((lapVal) => {
                            const leftPct = (lapVal / maxL) * 100;
                            return (
                              <span
                                key={`tick-${lapVal}`}
                                className="f1-stint-axis-lbl"
                                style={{ left: `${leftPct}%` }}
                              >
                                {lapVal}
                              </span>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* Driver Rows */}
                    <div className="f1-stint-rows" onMouseLeave={() => setHoveredStint(null)}>
                      {stintsByDriver.list.map((drv, rowIdx) => {
                        const finishPos = drv.position_order ?? rowIdx + 1;
                        const logoUrl = drv.team_name
                          ? getTeamLogo(drv.team_name, season)
                          : null;
                        const maxL = Math.max(1, stintsByDriver.maxLap);
                        const isRetiredEarly =
                          drv.max_lap > 0 && drv.max_lap < maxL - 2;

                        return (
                          <div key={drv.driver_code} className="f1-stint-row">
                            {/* Left Broadcast Driver Identity: Pos | Team Logo | 3-Letter Code */}
                            <div className="f1-stint-driver-cell">
                              <span className="f1-stint-pos-badge">
                                {finishPos}
                              </span>

                              <span className="f1-stint-team-logo-wrap">
                                {logoUrl && (
                                  <img
                                    src={logoUrl}
                                    alt={drv.team_name}
                                    className="f1-stint-team-logo"
                                  />
                                )}
                              </span>

                              <strong className="f1-stint-driver-code">
                                {drv.driver_code}
                              </strong>
                            </div>

                            {/* Right Stint Timeline Bar: Tyre PNG + Colored Bar */}
                            <div className="f1-stint-timeline-cell">
                              {/* Vertical Grid Lines aligned with 10-lap steps */}
                              {(() => {
                                const step = maxL <= 25 ? 5 : 10;
                                const lines = [];
                                for (let lap = 0; lap <= maxL; lap += step) {
                                  lines.push(lap);
                                }
                                return lines.map((lapVal) => (
                                  <span
                                    key={`grid-${lapVal}`}
                                    className="f1-stint-vgrid"
                                    style={{ left: `${(lapVal / maxL) * 100}%` }}
                                  />
                                ));
                              })()}

                              {drv.stints.map((st, sIdx) => {
                                const start = Math.max(1, st.lap_start ?? 1);
                                const end = Math.max(start, st.lap_end ?? start);
                                const laps = Math.max(1, end - start + 1);
                                const leftPct = ((start - 1) / maxL) * 100;
                                const widthPct = (laps / maxL) * 100;
                                const meta = getCompoundMeta(st.compound);
                                const isLastStint = sIdx === drv.stints.length - 1;

                                return (
                                  <div
                                    key={st.stint_number ?? sIdx}
                                    className="f1-stint-bar-group"
                                    style={{
                                      left: `${leftPct}%`,
                                      width: `${widthPct}%`,
                                    }}
                                    onMouseEnter={(e) =>
                                      setHoveredStint({
                                        x: e.clientX,
                                        y: e.clientY,
                                        driverCode: drv.driver_code,
                                        teamName: drv.team_name,
                                        logoUrl,
                                        stintNo: st.stint_number ?? sIdx + 1,
                                        compoundLabel: meta.label,
                                        compoundColor: meta.color,
                                        compoundIcon: meta.icon,
                                        start,
                                        end,
                                        laps,
                                      })
                                    }
                                    onMouseMove={(e) =>
                                      setHoveredStint((prev) =>
                                        prev
                                          ? { ...prev, x: e.clientX, y: e.clientY }
                                          : null
                                      )
                                    }
                                    onMouseLeave={() => setHoveredStint(null)}
                                  >
                                    {meta.icon ? (
                                      <img
                                        src={meta.icon}
                                        alt={meta.label}
                                        className="f1-stint-tyre-icon"
                                      />
                                    ) : (
                                      <span
                                        className="f1-stint-compound-letter"
                                        style={{ color: meta.color }}
                                      >
                                        {meta.short}
                                      </span>
                                    )}
                                    <span
                                      className={`f1-stint-bar-line ${
                                        st.fresh_tyre === false ? "is-used" : ""
                                      }`}
                                      style={{ backgroundColor: meta.color }}
                                    />
                                    {isLastStint && isRetiredEarly && (
                                      <span
                                        className="f1-stint-stop-badge"
                                        style={{
                                          borderColor: meta.color,
                                          backgroundColor: `${meta.color}26`,
                                          color: meta.color,
                                        }}
                                      >
                                        {end}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="telemetry-pirelli-legend">
                    <div className="telemetry-pirelli-compounds">
                      {Object.values(COMPOUND_META).map((c) => (
                        <span key={c.label} className="telemetry-pirelli-legend-item">
                          <img src={c.icon} alt={c.label} className="telemetry-tyre-svg-md" />
                          <span style={{ color: c.color }}>
                            {c.short} — {c.label}
                          </span>
                        </span>
                      ))}
                    </div>
                    <div className="telemetry-total-stops">
                      <strong>{stintsByDriver.totalPitStops}</strong>
                      <span>TOTAL PIT STOPS</span>
                    </div>
                  </div>

                  {hoveredStint && (
                    <div
                      className="f1-stint-tooltip"
                      style={getFloatingTooltipStyle(hoveredStint.x, hoveredStint.y)}
                    >
                      <div className="f1-stint-tooltip-head">
                        {hoveredStint.logoUrl && (
                          <img
                            src={hoveredStint.logoUrl}
                            alt={hoveredStint.teamName || hoveredStint.driverCode}
                            className="f1-stint-tooltip-team-logo"
                          />
                        )}
                        <strong className="f1-stint-tooltip-code">
                          {hoveredStint.driverCode}
                        </strong>
                        <span className="f1-stint-tooltip-stint">
                          STINT {hoveredStint.stintNo}
                        </span>
                      </div>
                      <div className="f1-stint-tooltip-body">
                        <div className="f1-stint-tooltip-compound">
                          {hoveredStint.compoundIcon && (
                            <img
                              src={hoveredStint.compoundIcon}
                              alt={hoveredStint.compoundLabel}
                              className="f1-stint-tooltip-tyre-icon"
                            />
                          )}
                          <span style={{ color: hoveredStint.compoundColor }}>
                            {hoveredStint.compoundLabel}
                          </span>
                        </div>
                        <div className="f1-stint-tooltip-laps">
                          Laps {hoveredStint.start} – {hoveredStint.end}{" "}
                          <span className="f1-stint-tooltip-count">
                            ({hoveredStint.laps} laps)
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="f1-empty-state">
                  No Race tyre strategy data available for this Grand Prix yet.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LAPTIME RECORDS (CHART ABOVE + LAP-BY-LAP MATRIX TABLE BELOW) */}
          {activeTab === "sectors" && (hasRounds || loadingRounds) && (
            <div className="telemetry-live-stack">
              <div className="f1-minimal-panel f1-live-timing-panel">
                <div className="panel-header-bar">
                  <h3 className="panel-title">Laptime Records</h3>
                  {availableSectorSessions.length > 0 && (
                    <div className="f1-stint-session-dropdown">
                      <F1Select
                        id="telemetry-sector-session-select"
                        value={sectorSession}
                        onChange={setSectorSession}
                        options={availableSectorSessions}
                      />
                    </div>
                  )}
                </div>
              </div>

              {loadingSectors ? (
                <ChartSkeleton />
              ) : raceLapMatrix.drivers.length > 0 ? (
                <>
                  {/* TOP: LAPTIME PROGRESSION CHART (Chart.js + Side Legend Rail + Driver Filter) */}
                  <LaptimeRecordsChart
                    drivers={raceLapMatrix.drivers}
                    maxLap={raceLapMatrix.maxLap}
                    season={season}
                    sessionLabel={
                      availableSectorSessions.find((o) => o.value === sectorSession)
                        ?.label || "Race"
                    }
                    selectedDrivers={lapChartFilter}
                    onChangeSelectedDrivers={setLapChartFilter}
                  />

                  {/* BOTTOM: LAP-BY-LAP MATRIX TABLE */}
                  <div className="f1-minimal-panel f1-live-timing-panel">
                    <div className="f1-live-timing-scroll">
                      <table className="f1-live-timing-table is-lap-matrix">
                        <thead>
                          <tr>
                            <th className="is-sticky-driver">POSITION</th>
                            {Array.from({ length: raceLapMatrix.maxLap }).map(
                              (_, i) => (
                                <th key={`lap-h-${i + 1}`} className="text-center">
                                  {i + 1}
                                </th>
                              )
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {raceLapMatrix.drivers.map((drv, idx) => {
                            const tColor = drv.team_name
                              ? getTeamColor(drv.team_name)
                              : "#64748b";
                            const logoUrl = drv.team_name
                              ? getTeamLogo(drv.team_name, season)
                              : null;
                            return (
                              <tr key={drv.driver_code}>
                                <td className="is-sticky-driver">
                                  <div className="f1-lt-driver-cell">
                                    <span className="f1-lt-pos">{idx + 1}</span>
                                    <span
                                      className="f1-lt-team-bar"
                                      style={{ backgroundColor: tColor }}
                                    />
                                    {logoUrl && (
                                      <img
                                        src={logoUrl}
                                        alt={drv.team_name}
                                        className="f1-lt-team-logo"
                                      />
                                    )}
                                    <strong className="f1-lt-code">
                                      {drv.driver_code}
                                    </strong>
                                  </div>
                                </td>
                                {Array.from({
                                  length: raceLapMatrix.maxLap,
                                }).map((_, i) => {
                                  const lapNo = i + 1;
                                  const cell = drv.laps[lapNo];
                                  const sec = cell?.sec;
                                  const isPo = Boolean(cell?.isPo);
                                  const isPurple =
                                    !isPo &&
                                    sec != null &&
                                    raceLapMatrix.globalBestSec != null &&
                                    Math.abs(sec - raceLapMatrix.globalBestSec) <
                                      0.0005;
                                  const isPersonalBest =
                                    !isPo &&
                                    !isPurple &&
                                    sec != null &&
                                    Number.isFinite(drv.bestSec) &&
                                    Math.abs(sec - drv.bestSec) < 0.0005;

                                  const textVal =
                                    cell?.str ||
                                    (sec == null
                                      ? "-"
                                      : formatMsToSector(sec * 1000));

                                  const pillClass = isPurple
                                    ? "is-purple"
                                    : isPersonalBest
                                      ? "is-green"
                                      : "is-yellow";

                                  return (
                                    <td
                                      key={`lap-c-${drv.driver_code}-${lapNo}`}
                                      className="text-center"
                                    >
                                      {sec == null ? (
                                        <span className="f1-lt-empty">-</span>
                                      ) : (
                                        <span className={`f1-lt-pill ${pillClass}`}>
                                          {textVal}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="f1-minimal-panel p-4">
                  <div className="f1-empty-state">
                    No laptime records available for this session yet.
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
