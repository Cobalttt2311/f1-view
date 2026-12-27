import React from "react";
import DriverBadge from "../common/DriverBadge";
import EmptyState from "../common/EmptyState";
import { ChartSkeleton } from "../common/Skeleton";
import AwsDriverComparisonCard from "./AwsDriverComparisonCard";
import AwsTelemetryChart from "./AwsTelemetryChart";
import QualifyingTimingTower from "./QualifyingTimingTower";

const StaticTrackMapSvg = React.memo(function StaticTrackMapSvg({ trackMap }) {
  if (!trackMap) return null;
  return (
    <svg
      viewBox={`0 0 ${trackMap.w} ${trackMap.h}`}
      className="aws-track-map-svg"
    >
      <path
        d={trackMap.full_path_d}
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={trackMap.full_path_d}
        fill="none"
        stroke="#0d0c13"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {(trackMap.segments || []).map((seg, i) => (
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
      {(trackMap.turn_labels || []).map((tl) => {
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
  );
});

export default function QualifyingAnalysisTab({
  season,
  selectedRound,
  activeRoundObj,
  driverOptions,
  selectedDrivers,
  isPickerOpen,
  setIsPickerOpen,
  pickerRef,
  applyDriverPreset,
  toggleDriverCode,
  isPlaying,
  setIsPlaying,
  hasRunStarted,
  setHasRunStarted,
  currentTimeMs,
  setCurrentTimeMs,
  playbackSpeed,
  setPlaybackSpeed,
  currentDist,
  isLoadingBoard,
  comparison,
  timingTowerRows,
  showTyreCol,
  showLapsCol,
  qualiSortDir,
  onToggleQualiSort,
}) {
  const compDrivers = comparison?.drivers || [];
  const maxTimeMs = comparison?.max_time_ms || 0;
  const maxDist = comparison?.max_dist || 0;
  const minSpeed = comparison?.min_speed ?? 50;
  const maxSpeed = comparison?.max_speed ?? 340;
  const minDelta = comparison?.min_delta ?? -0.1;
  const maxDelta = comparison?.max_delta ?? 0.2;
  const corners = comparison?.corners || [];
  const cornerZones = comparison?.corner_zones || [];
  const trackMap = comparison?.track_map || null;

  const boardHeading = (() => {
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
  })();

  return (
    <div className="telemetry-live-stack">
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
                    <span>Select Drivers ({selectedDrivers.length})</span>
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
                                onChange={() => toggleDriverCode(d.driver_code)}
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

          <div className="aws-console-right">
            <div className="aws-playback-bar">
              <button
                type="button"
                className={`aws-play-btn ${isPlaying ? "is-playing" : ""}`}
                onClick={() => {
                  if (
                    !hasRunStarted ||
                    (currentTimeMs >= maxTimeMs && maxTimeMs > 0)
                  ) {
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

      {isLoadingBoard ? (
        <ChartSkeleton />
      ) : compDrivers.length === 0 ? (
        <div className="f1-minimal-panel p-4">
          <EmptyState>
            No Qualifying car telemetry available for this round.
          </EmptyState>
        </div>
      ) : (
        <div className="aws-quali-board">
          <div className="aws-board-top-bar">
            <h3 className="aws-board-heading">{boardHeading}</h3>
          </div>

          <div className="aws-board-comparison-grid">
            {[0, 1].map((slotIdx) => {
              const drv = compDrivers[slotIdx];
              if (!drv) return <div key={`empty-${slotIdx}`} />;
              const driverPanel = (
                <AwsDriverComparisonCard
                  key={drv.driver_code}
                  driver={drv}
                  season={season}
                  isRight={slotIdx === 1}
                  hasRunStarted={hasRunStarted}
                  currentTimeMs={currentTimeMs}
                />
              );

              if (slotIdx === 0) {
                return (
                  <React.Fragment key="left-and-map">
                    {driverPanel}
                    <div className="aws-center-map-col">
                      <StaticTrackMapSvg trackMap={trackMap} />
                    </div>
                  </React.Fragment>
                );
              }
              return driverPanel;
            })}
          </div>

          {compDrivers.length > 2 && (
            <div className="aws-extra-drivers-section">
              <div className="aws-extra-drivers-wrap">
                {compDrivers.slice(2).map((drv) => (
                  <div key={drv.driver_code} className="aws-extra-card-sized">
                    <AwsDriverComparisonCard
                      driver={drv}
                      season={season}
                      isRight={false}
                      hasRunStarted={hasRunStarted}
                      currentTimeMs={currentTimeMs}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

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

      <QualifyingTimingTower
        rows={timingTowerRows}
        showTyreCol={showTyreCol}
        showLapsCol={showLapsCol}
        qualiSortDir={qualiSortDir}
        onToggleSort={onToggleQualiSort}
      />
    </div>
  );
}
