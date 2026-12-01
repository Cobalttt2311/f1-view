import React, { useState, useMemo, useRef, useEffect } from "react";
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
import { getTeamLogo } from "../../utils/f1Assets";
import { getDriverColor } from "../../utils/teamColors";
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

function formatSecToMinuteStr(sec) {
  if (sec === null || sec === undefined || Number.isNaN(Number(sec))) return "-";
  const roundedMs = Math.round(Number(sec) * 1000);
  const mins = Math.floor(roundedMs / 60000);
  const remMs = roundedMs % 60000;
  const secs = Math.floor(remMs / 1000);
  const millis = remMs % 1000;
  if (mins > 0) {
    return `${mins}:${String(secs).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
  }
  return `${secs}.${String(millis).padStart(3, "0")}`;
}

function formatAxisTick(sec) {
  if (sec === null || sec === undefined || Number.isNaN(Number(sec))) return "";
  const totalSec = Math.round(Number(sec));
  const mins = Math.floor(totalSec / 60);
  const remSec = totalSec % 60;
  if (mins > 0) {
    return `${mins}:${String(remSec).padStart(2, "0")}`;
  }
  return `${remSec}s`;
}

export default function LaptimeRecordsChart({
  drivers = [],
  maxLap = 0,
  season,
  sessionLabel = "Race",
  selectedDrivers,
  onChangeSelectedDrivers,
}) {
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

  const chartData = useMemo(() => {
    if (!Array.isArray(drivers) || drivers.length === 0 || maxLap <= 0) {
      return null;
    }

    const lapLabels = Array.from({ length: maxLap }, (_, i) => String(i + 1));
    const seenTeams = new Set();

    const isDriverActive = (code, idx) => {
      if (selectedDrivers === null || selectedDrivers === undefined) {
        return idx < 5; // Top 5 active by default
      }
      return Boolean(selectedDrivers[code]);
    };

    const enrichedDrivers = drivers.map((drv, idx) => {
      const color = getDriverColor(drv.driver_code, drv.team_name, season);
      const nameParts = String(drv.driver_name || drv.driver_code).trim().split(/\s+/);
      const lastName = (nameParts[nameParts.length - 1] || drv.driver_code).toUpperCase();
      const bestStr = Number.isFinite(drv.bestSec)
        ? formatSecToMinuteStr(drv.bestSec)
        : "-";

      return {
        ...drv,
        lastName,
        color,
        bestStr,
        active: isDriverActive(drv.driver_code, idx),
      };
    });

    const datasets = enrichedDrivers.map((d) => ({
      label: d.lastName,
      driverCode: d.driver_code,
      lastName: d.lastName,
      driverName: d.driver_name || d.driver_code,
      data: lapLabels.map((_, i) => {
        const cell = d.laps?.[i + 1];
        if (!cell || cell.sec == null || cell.sec <= 0) return null;
        return Number(cell.sec);
      }),
      borderColor: d.color,
      backgroundColor: d.color,
      tension: 0.25,
      borderWidth: 2,
      pointRadius: maxLap > 35 ? 2 : 3,
      pointHoverRadius: 5,
      spanGaps: true,
      hidden: !d.active,
    }));

    return {
      labels: lapLabels,
      datasets,
      enrichedDrivers,
    };
  }, [drivers, maxLap, season, selectedDrivers]);

  const toggleDriver = (code, idx) => {
    if (!chartData) return;
    const next = {};
    chartData.enrichedDrivers.forEach((d, i) => {
      next[d.driver_code] = d.active;
    });
    next[code] = !next[code];
    onChangeSelectedDrivers(next);
  };

  const applyPreset = (preset) => {
    if (!chartData) return;
    const next = {};
    chartData.enrichedDrivers.forEach((d, idx) => {
      if (preset === "all") next[d.driver_code] = true;
      else if (preset === "none") next[d.driver_code] = false;
      else if (preset === "top5") next[d.driver_code] = idx < 5;
      else if (preset === "top10") next[d.driver_code] = idx < 10;
    });
    onChangeSelectedDrivers(next);
  };

  if (!chartData) return null;

  const activeCount = chartData.enrichedDrivers.filter((d) => d.active).length;
  const filterLabel =
    activeCount === chartData.enrichedDrivers.length
      ? "All"
      : selectedDrivers === null
        ? "Top 5"
        : `${activeCount} Selected`;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        display: false,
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
        itemSort: (a, b) => (a.parsed.y ?? 9999) - (b.parsed.y ?? 9999),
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
          title: (items) => `Lap ${items?.[0]?.label ?? ""}`,
          label: (ctx) => {
            const val = ctx.parsed?.y;
            if (val === null || val === undefined) return null;
            const code = ctx.dataset?.driverCode || "";
            const shortName = ctx.dataset?.lastName || code;
            const fullStr =
              drivers.find((d) => d.driver_code === code)?.laps?.[
                Number(ctx.label)
              ]?.str || formatSecToMinuteStr(val);
            return ` ${shortName}: ${fullStr}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(255, 255, 255, 0.04)",
        },
        title: {
          display: true,
          text: "LAP",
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
          maxTicksLimit: 30,
        },
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.04)",
        },
        title: {
          display: true,
          text: "LAP TIME",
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
          callback: (val) => formatAxisTick(val),
        },
      },
    },
  };

  return (
    <div className="f1-minimal-panel p-3 mb-2">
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
                  {chartData.enrichedDrivers.map((d, idx) => (
                    <label key={d.driver_code} className="filter-checkbox-item">
                      <input
                        type="checkbox"
                        checked={d.active}
                        onChange={() => toggleDriver(d.driver_code, idx)}
                      />
                      <DriverBadge
                        name={d.driver_name || d.driver_code}
                        label={d.lastName}
                        code={d.driver_code}
                        team={d.team_name}
                        season={season}
                        size={22}
                      />
                    </label>
                  ))}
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

        {/* 2. CHART CANVAS + RIGHT-SIDE DRIVER LEGEND RAIL */}
        <div className="chart-with-side-legend">
          <div className="chart-canvas-flex">
            <div className="chart-canvas-inner">
              <Line data={chartData} options={options} />
            </div>
          </div>

          <div className="chart-side-legend-rail">
            {chartData.enrichedDrivers.map((d, idx) => {
              const logoUrl = d.team_name ? getTeamLogo(d.team_name, season) : null;
              return (
                <button
                  key={d.driver_code}
                  type="button"
                  className={`chart-side-legend-row ${d.active ? "active" : "muted"}`}
                  onClick={() => toggleDriver(d.driver_code, idx)}
                  title={`${d.driver_name || d.driver_code}${d.team_name ? ` — ${d.team_name}` : ""}`}
                >
                  <span
                    className="legend-chip-color-bar"
                    style={{ backgroundColor: d.color }}
                  />
                  {logoUrl && (
                    <img
                      src={logoUrl}
                      alt={d.team_name}
                      className="chart-side-logo"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <span className="chart-side-name">{d.driver_code}</span>
                  <span className="chart-side-val">{d.bestStr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
