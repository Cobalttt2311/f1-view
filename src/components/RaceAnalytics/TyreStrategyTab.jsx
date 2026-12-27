import React, { useState, useEffect } from "react";
import F1Select from "../common/F1Select";
import EmptyState from "../common/EmptyState";
import { TablePanelSkeleton } from "../common/Skeleton";
import { getTeamLogo } from "../../utils/f1Assets";
import { getFloatingTooltipStyle } from "../../utils/raceAnalyticsHelpers";

export default function TyreStrategyTab({
  season,
  selectedRound,
  stintSession,
  onChangeStintSession,
  loadingStints,
  strategy,
}) {
  const [hoveredStint, setHoveredStint] = useState(null);
  const [cachedSessions, setCachedSessions] = useState([]);

  useEffect(() => {
    setCachedSessions([]);
  }, [season, selectedRound]);

  useEffect(() => {
    if (Array.isArray(strategy?.available_sessions) && strategy.available_sessions.length > 0) {
      setCachedSessions(strategy.available_sessions);
    }
  }, [strategy?.available_sessions]);

  const availableSessions =
    strategy?.available_sessions?.length > 0
      ? strategy.available_sessions
      : cachedSessions;
  const activeSelectValue = availableSessions.some(
    (s) => s.value === stintSession
  )
    ? stintSession
    : strategy?.active_session || stintSession;
  const drivers = strategy?.drivers || [];
  const axisTicks = strategy?.axis_ticks || [];
  const gridLines = strategy?.grid_lines || [];
  const compoundsLegend = strategy?.compounds_legend || [];

  return (
    <div className="f1-minimal-panel f1-stint-board">
      <div className="panel-header-bar">
        <h3 className="panel-title">Tyre Strategy & Pit Stops</h3>
        {availableSessions.length > 0 && (
          <div className="f1-stint-session-dropdown">
            <F1Select
              id="telemetry-stint-session-select"
              value={activeSelectValue}
              onChange={onChangeStintSession}
              options={availableSessions}
            />
          </div>
        )}
      </div>

      {loadingStints ? (
        <TablePanelSkeleton rows={10} cols={3} />
      ) : drivers.length > 0 ? (
        <>
          <div className="f1-stint-stage">
            <div className="f1-stint-header-row">
              <div className="f1-stint-driver-head-spacer" />
              <div className="f1-stint-axis-track">
                {axisTicks.map((t) => (
                  <span
                    key={`tick-${t.lap}`}
                    className="f1-stint-axis-lbl"
                    style={{ left: `${t.left_pct}%` }}
                  >
                    {t.lap}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="f1-stint-rows"
              onMouseLeave={() => setHoveredStint(null)}
            >
              {drivers.map((drv) => {
                const logoUrl = drv.team_name
                  ? getTeamLogo(drv.team_name, season)
                  : null;
                return (
                  <div key={drv.driver_code} className="f1-stint-row">
                    <div className="f1-stint-driver-cell">
                      <span className="f1-stint-pos-badge">
                        {drv.finish_pos}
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

                    <div className="f1-stint-timeline-cell">
                      {gridLines.map((gl) => (
                        <span
                          key={`grid-${gl.lap}`}
                          className="f1-stint-vgrid"
                          style={{ left: `${gl.left_pct}%` }}
                        />
                      ))}

                      {(drv.stints || []).map((st, sIdx) => (
                        <div
                          key={st.stint_number ?? sIdx}
                          className="f1-stint-bar-group"
                          style={{
                            left: `${st.left_pct}%`,
                            width: `${st.width_pct}%`,
                          }}
                          onMouseEnter={(e) =>
                            setHoveredStint({
                              x: e.clientX,
                              y: e.clientY,
                              driverCode: drv.driver_code,
                              teamName: drv.team_name,
                              logoUrl,
                              stintNo: st.stint_number,
                              compoundLabel: st.compound_label,
                              compoundColor: st.compound_color,
                              compoundIcon: st.compound_icon,
                              start: st.lap_start,
                              end: st.lap_end,
                              laps: st.laps,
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
                          {st.compound_icon ? (
                            <img
                              src={st.compound_icon}
                              alt={st.compound_label}
                              className="f1-stint-tyre-icon"
                            />
                          ) : (
                            <span
                              className="f1-stint-compound-letter"
                              style={{ color: st.compound_color }}
                            >
                              {st.compound_short}
                            </span>
                          )}
                          <span
                            className={`f1-stint-bar-line ${
                              st.fresh_tyre === false ? "is-used" : ""
                            }`}
                            style={{ backgroundColor: st.compound_color }}
                          />
                          {st.show_stop_badge && (
                            <span
                              className="f1-stint-stop-badge"
                              style={{
                                borderColor: st.compound_color,
                                backgroundColor: `${st.compound_color}26`,
                                color: st.compound_color,
                              }}
                            >
                              {st.lap_end}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="telemetry-pirelli-legend">
            <div className="telemetry-pirelli-compounds">
              {compoundsLegend.map((c) => (
                <span key={c.label} className="telemetry-pirelli-legend-item">
                  <img
                    src={c.icon}
                    alt={c.label}
                    className="telemetry-tyre-svg-md"
                  />
                  <span style={{ color: c.color }}>
                    {c.short} — {c.label}
                  </span>
                </span>
              ))}
            </div>
            <div className="telemetry-total-stops">
              <strong>{strategy?.total_pit_stops ?? 0}</strong>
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
        <EmptyState>
          No Race tyre strategy data available for this Grand Prix yet.
        </EmptyState>
      )}
    </div>
  );
}
