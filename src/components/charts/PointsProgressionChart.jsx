import React, { useState, useMemo, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { useSeason } from "../../context/SeasonContext";
import { F1Api, toArray } from "../../api/client";
import { getTeamLogo } from "../../utils/f1Assets";
import {
  getDriverCode,
  getDriverColor,
  getTeamShortCode,
} from "../../utils/teamColors";
import DriverBadge from "../common/DriverBadge";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function formatPointsValue(val) {
  if (val === null || val === undefined || Number.isNaN(val)) return "-";
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export default function PointsProgressionChart({ rawData }) {
  const { season } = useSeason();
  const [matrixMode, setMatrixMode] = useState("round"); // "round" | "cumulative"
  const [selectedDrivers, setSelectedDrivers] = useState(null); // null = top 8 in chart, all in matrix
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Reset driver selection when season changes
  useEffect(() => {
    setSelectedDrivers(null);
  }, [season]);

  // Fetch season driver standings to guarantee exact team_name & driver_code for every driver
  const { data: standingsData = [] } = useQuery({
    queryKey: ["driverStandings", season],
    queryFn: async () => {
      const res = await F1Api.getDriverStandingsByYear(season);
      return toArray(res);
    },
  });

  const chartData = useMemo(() => {
    if (!rawData || !Array.isArray(rawData) || rawData.length === 0)
      return null;

    // Build team & code lookup from season standings
    const standingsLookup = Object.create(null);
    (Array.isArray(standingsData) ? standingsData : []).forEach((s) => {
      if (!s) return;
      const dName = String(s.driver_name || "").toLowerCase().trim();
      if (dName) {
        standingsLookup[dName] = {
          team: s.team_name || "",
          code: s.driver_code || "",
        };
      }
    });

    // 1. Extract sorted unique rounds
    const roundMap = {};
    rawData.forEach((r) => {
      if (!roundMap[r.round]) {
        const shortGp = (r.grand_prix || "")
          .replace(/ Grand Prix$/, "")
          .replace(/ GP$/, "")
          .trim();
        roundMap[r.round] = `R${r.round} ${shortGp}`.trim();
      }
    });

    const sortedRounds = Object.keys(roundMap)
      .map(Number)
      .sort((a, b) => a - b);
    const roundLabels = sortedRounds.map((rnd) => roundMap[rnd]);

    // 2. Group cumulative & per-round points by driver
    const driversMap = {};
    rawData.forEach((row) => {
      const dName = row.driver_name || row.driver;
      if (!dName) return;
      if (!driversMap[dName]) {
        const st = standingsLookup[String(dName).toLowerCase().trim()] || {};
        const team = row.team_name || row.constructor_name || st.team || "";
        const code = getDriverCode(dName, row.driver_code || st.code);
        const color = getDriverColor(code, team, season);
        const teamShort = getTeamShortCode(team, code);
        const parts = String(dName).trim().split(/\s+/);
        const lastName = parts[parts.length - 1] || dName;

        driversMap[dName] = {
          fullName: dName,
          lastName,
          code,
          team,
          teamShort,
          color,
          pointsPerRound: {},
          racePointsPerRound: {},
          maxPoints: 0,
        };
      }
      const rawCum = row.cumulative_season_points ?? row.cumulative_points;
      const cumVal =
        rawCum !== null && rawCum !== undefined ? Number(rawCum) : null;
      const rawRace = row.race_points ?? row.points;
      const raceVal =
        rawRace !== null && rawRace !== undefined ? Number(rawRace) : null;

      driversMap[dName].pointsPerRound[row.round] = cumVal;
      driversMap[dName].racePointsPerRound[row.round] = raceVal;
      if (cumVal !== null && cumVal > driversMap[dName].maxPoints) {
        driversMap[dName].maxPoints = cumVal;
      }
    });

    const driverNames = Object.keys(driversMap).sort(
      (a, b) => driversMap[b].maxPoints - driversMap[a].maxPoints
    );
    const maxSeasonPoints = driverNames.reduce(
      (max, name) => Math.max(max, driversMap[name].maxPoints || 0),
      0
    );

    const isDriverActive = (name, idx) => {
      if (selectedDrivers === null) return idx < 8;
      return Boolean(selectedDrivers[name]);
    };

    const isMatrixDriverActive = (name) => {
      if (selectedDrivers === null) return true;
      return Boolean(selectedDrivers[name]);
    };

    const datasets = driverNames.map((name, idx) => {
      const d = driversMap[name];
      const active = isDriverActive(name, idx);
      return {
        label: d.team ? `${d.fullName} (${d.team})` : d.fullName,
        driverName: name,
        data: sortedRounds.map((rnd) => d.pointsPerRound[rnd] ?? null),
        borderColor: d.color,
        backgroundColor: d.color,
        tension: 0.2,
        borderWidth: 2.3,
        pointRadius: 2.5,
        pointHoverRadius: 5,
        spanGaps: true,
        hidden: !active,
      };
    });

    return {
      sortedRounds,
      labels: sortedRounds.map((rnd) => String(rnd)),
      roundTitles: roundLabels,
      datasets,
      driverNames,
      driversMap,
      maxSeasonPoints,
      isDriverActive,
      isMatrixDriverActive,
    };
  }, [rawData, standingsData, selectedDrivers, season]);

  if (!chartData) {
    return (
      <div className="f1-empty-state">
        No cumulative points progression available.
      </div>
    );
  }

  const toggleDriver = (name) => {
    setSelectedDrivers((prev) => {
      const base = {};
      chartData.driverNames.forEach((d, i) => {
        base[d] = prev === null ? i < 8 : Boolean(prev[d]);
      });
      base[name] = !base[name];
      return base;
    });
  };

  const applyPreset = (mode) => {
    const next = {};
    chartData.driverNames.forEach((d, idx) => {
      if (mode === "all") next[d] = true;
      else if (mode === "none") next[d] = false;
      else if (mode === "top5") next[d] = idx < 5;
      else if (mode === "top10") next[d] = idx < 10;
    });
    setSelectedDrivers(next);
  };

  const activeCount = chartData.driverNames.filter((d, i) =>
    chartData.isDriverActive(d, i)
  ).length;
  const totalDrivers = chartData.driverNames.length;
  const filterLabel =
    activeCount === totalDrivers ? "All" : `${activeCount}/${totalDrivers}`;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    scales: {
      x: {
        grid: { color: "rgba(255, 255, 255, 0.04)" },
        title: {
          display: true,
          text: "ROUND",
          align: "center",
          padding: { top: 8 },
          color: "#b8bfd1",
          font: {
            family: "'Formula1', 'Titillium Web', sans-serif",
            size: 10,
            weight: "700",
          },
        },
        ticks: {
          color: "#b8bfd1",
          font: {
            family: "'Formula1', 'Titillium Web', sans-serif",
            size: 10.5,
            weight: "400",
          },
        },
      },
      y: {
        grid: { color: "rgba(255, 255, 255, 0.04)" },
        title: {
          display: true,
          text: "POINTS",
          color: "#b8bfd1",
          padding: { bottom: 6 },
          font: {
            family: "'Formula1', 'Titillium Web', sans-serif",
            size: 10,
            weight: "700",
          },
        },
        ticks: {
          color: "#b8bfd1",
          font: {
            family: "'Formula1', 'Titillium Web', sans-serif",
            size: 10.5,
            weight: "400",
          },
          callback: (v) => `${v} pts`,
        },
      },
    },
    plugins: {
      legend: {
        display: false, // Using aligned custom HTML telemetry legend grid
      },
      tooltip: {
        backgroundColor: "rgba(12, 13, 18, 0.96)",
        borderColor: "rgba(255, 255, 255, 0.16)",
        borderWidth: 1,
        cornerRadius: 8,
        caretSize: 0,
        padding: 12,
        titleMarginBottom: 8,
        bodySpacing: 5,
        usePointStyle: true,
        boxWidth: 8,
        boxHeight: 8,
        boxPadding: 6,
        itemSort: (a, b) => (b.parsed.y ?? 0) - (a.parsed.y ?? 0),
        titleColor: "#ffffff",
        bodyColor: "#e2e6f0",
        titleFont: {
          family: "'Formula1', 'Titillium Web', sans-serif",
          size: 11.5,
          weight: "700",
        },
        bodyFont: {
          family: "'Formula1', 'Titillium Web', sans-serif",
          size: 10.5,
          weight: "400",
        },
        callbacks: {
          title: (items) => `Round ${items?.[0]?.label ?? ""}`,
          label: (ctx) => {
            const dName = ctx.dataset.driverName || ctx.dataset.label;
            const info = chartData.driversMap?.[dName];
            const shortName = info?.lastName
              ? info.lastName.toUpperCase()
              : dName;
            return ` ${shortName}: ${ctx.parsed.y} pts`;
          },
        },
      },
    },
  };

  const visibleMatrixDrivers = chartData.driverNames.filter((name) =>
    chartData.isMatrixDriverActive(name)
  );

  return (
    <div className="f1-telemetry-chart-block">
      {/* 1. FILTER & PRESET CONTROL BAR */}
      <div className="f1-chart-controls-bar">
        <div className="f1-chart-controls-left">
          <div
            ref={filterRef}
            className={`driver-filter-dropdown-container ${isFilterOpen ? "active" : ""}`}
          >
            <button
              type="button"
              className="f1-select driver-filter-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsFilterOpen((prev) => !prev);
              }}
            >
              <span className="driver-filter-btn-left">
                <span>Drivers ({filterLabel})</span>
              </span>
              <i
                className="fa-solid fa-chevron-down"
                style={{ fontSize: "10px", marginLeft: "6px" }}
              ></i>
            </button>

            <div
              className={`driver-filter-menu ${isFilterOpen ? "active" : ""}`}
              style={{ display: isFilterOpen ? "block" : "none" }}
            >
              <div className="filter-menu-header">
                <span>FILTER DRIVERS</span>
                <div className="filter-actions">
                  <button
                    type="button"
                    className="btn-text-action"
                    onClick={() => applyPreset("all")}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className="btn-text-action"
                    onClick={() => applyPreset("none")}
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="filter-checkbox-list">
                {chartData.driverNames.map((name, idx) => {
                  const info = chartData.driversMap[name];
                  return (
                    <label key={name} className="filter-checkbox-item">
                      <input
                        type="checkbox"
                        checked={chartData.isDriverActive(name, idx)}
                        onChange={() => toggleDriver(name)}
                      />
                      <DriverBadge
                        name={name}
                        label={(info?.lastName || name).toUpperCase()}
                        code={info?.code}
                        team={info?.team}
                        season={season}
                        size={22}
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="f1-chart-quick-presets">
            <button
              type="button"
              className="f1-row-action-btn"
              onClick={() => applyPreset("top5")}
            >
              Top 5
            </button>
            <button
              type="button"
              className="f1-row-action-btn"
              onClick={() => applyPreset("top10")}
            >
              Top 10
            </button>
            <button
              type="button"
              className="f1-row-action-btn"
              onClick={() => applyPreset("all")}
            >
              Show All
            </button>
            <button
              type="button"
              className="f1-row-action-btn"
              onClick={() => applyPreset("none")}
            >
              Hide All
            </button>
          </div>
        </div>
      </div>

      {/* 2. TOP: LINE CHART + RIGHT-SIDE DRIVER LEGEND RAIL */}
      <div className="chart-with-side-legend">
        <div className="chart-canvas-flex">
          <div className="chart-canvas-inner">
            <Line data={chartData} options={options} />
          </div>
        </div>

        <div className="chart-side-legend-rail">
          {chartData.driverNames.map((name, idx) => {
            const d = chartData.driversMap[name];
            const active = chartData.isDriverActive(name, idx);
            const logoUrl = d.team ? getTeamLogo(d.team) : null;
            return (
              <button
                key={name}
                type="button"
                className={`chart-side-legend-row ${active ? "active" : "muted"}`}
                onClick={() => toggleDriver(name)}
                title={`${d.fullName}${d.team ? ` — ${d.team}` : ""} (${d.maxPoints} pts)`}
              >
                <span
                  className="legend-chip-color-bar"
                  style={{ backgroundColor: d.color }}
                />
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt={d.team}
                    className="chart-side-logo"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
                <span className="chart-side-name">
                  {d.lastName.toUpperCase()}
                </span>
                <span className="chart-side-val">
                  {d.maxPoints !== undefined ? d.maxPoints : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. BOTTOM: ROUND-BY-ROUND POINTS MATRIX */}
      <div className="f1-pm-section">
        <div className="f1-chart-controls-bar f1-pm-toolbar">
          <div className="f1-chart-controls-left">
            <span className="f1-pm-section-title">
              ROUND-BY-ROUND POINTS MATRIX
            </span>
            <div
              className="f1-segmented-toggle"
              role="tablist"
              aria-label="Points Mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={matrixMode === "round"}
                className={`f1-segmented-btn ${matrixMode === "round" ? "active" : ""}`}
                onClick={() => setMatrixMode("round")}
              >
                Per Round
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={matrixMode === "cumulative"}
                className={`f1-segmented-btn ${matrixMode === "cumulative" ? "active" : ""}`}
                onClick={() => setMatrixMode("cumulative")}
              >
                Cumulative
              </button>
            </div>
          </div>
        </div>

        {visibleMatrixDrivers.length === 0 ? (
          <div className="f1-empty-state">
            No drivers selected. Use the driver filter above to display rows.
          </div>
        ) : (
          <div className="f1-points-matrix-wrap">
            <div className="f1-points-matrix-scroll">
              <table className="f1-points-matrix-table">
                <thead>
                  <tr>
                    <th className="is-sticky-driver">DRIVER</th>
                    {chartData.sortedRounds.map((rnd, idx) => (
                      <th
                        key={rnd}
                        className="f1-pm-round-th"
                        title={chartData.roundTitles[idx]}
                      >
                        <span className="f1-pm-round-num">R{rnd}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleMatrixDrivers.map((name) => {
                    const d = chartData.driversMap[name];
                    const rank = chartData.driverNames.indexOf(name) + 1;
                    const logoUrl = d.team ? getTeamLogo(d.team) : null;

                    return (
                      <tr key={name}>
                        <td className="is-sticky-driver">
                          <div className="f1-pm-driver-cell">
                            <span className="f1-lt-pos">{rank}</span>
                            {logoUrl && (
                              <img
                                src={logoUrl}
                                alt={d.team}
                                className="f1-lt-team-logo"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                            <span className="f1-lt-code" title={d.fullName}>
                              {d.code}
                            </span>
                            <span className="f1-pm-total-pts">
                              {formatPointsValue(d.maxPoints)} pt
                            </span>
                          </div>
                        </td>

                        {chartData.sortedRounds.map((rnd, idx) => {
                          const racePts = d.racePointsPerRound[rnd];
                          const cumPts = d.pointsPerRound[rnd];
                          const hasEntry =
                            racePts !== null && racePts !== undefined;
                          const rawDisplay =
                            matrixMode === "round" ? racePts : cumPts;
                          const displayVal = formatPointsValue(rawDisplay);
                          const stateClass =
                            rawDisplay === null || rawDisplay === undefined
                              ? "is-empty"
                              : rawDisplay <= 0
                                ? "is-zero"
                                : "";
                          const tooltipText = hasEntry
                            ? `${chartData.roundTitles[idx]} — ${d.fullName}: +${formatPointsValue(racePts)} pts (Total: ${formatPointsValue(cumPts)} pts)`
                            : `${chartData.roundTitles[idx]} — ${d.fullName}: No race entry`;

                          return (
                            <td
                              key={rnd}
                              className="f1-pm-cell-td"
                              title={tooltipText}
                            >
                              <div className={`f1-pm-cell ${stateClass}`}>
                                {displayVal}
                              </div>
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
        )}
      </div>
    </div>
  );
}
