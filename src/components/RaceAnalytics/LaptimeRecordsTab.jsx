import React, { useState, useEffect } from "react";
import F1Select from "../common/F1Select";
import EmptyState from "../common/EmptyState";
import { ChartSkeleton } from "../common/Skeleton";
import LaptimeRecordsChart from "../charts/LaptimeRecordsChart";
import { getTeamLogo } from "../../utils/f1Assets";

export default function LaptimeRecordsTab({
  season,
  selectedRound,
  sectorSession,
  onChangeSectorSession,
  loadingSectors,
  lapData,
  lapChartFilter,
  onChangeLapChartFilter,
}) {
  const [cachedSessions, setCachedSessions] = useState([]);

  useEffect(() => {
    setCachedSessions([]);
  }, [season, selectedRound]);

  useEffect(() => {
    if (Array.isArray(lapData?.available_sessions) && lapData.available_sessions.length > 0) {
      setCachedSessions(lapData.available_sessions);
    }
  }, [lapData?.available_sessions]);

  const availableSessions =
    lapData?.available_sessions?.length > 0
      ? lapData.available_sessions
      : cachedSessions;
  const activeSelectValue = availableSessions.some(
    (s) => s.value === sectorSession
  )
    ? sectorSession
    : lapData?.active_session || sectorSession;
  const drivers = lapData?.drivers || [];
  const maxLap = lapData?.max_lap || 0;

  return (
    <div className="telemetry-live-stack">
      <div className="f1-minimal-panel f1-live-timing-panel">
        <div className="panel-header-bar">
          <h3 className="panel-title">Laptime Records</h3>
          {availableSessions.length > 0 && (
            <div className="f1-stint-session-dropdown">
              <F1Select
                id="telemetry-sector-session-select"
                value={activeSelectValue}
                onChange={onChangeSectorSession}
                options={availableSessions}
              />
            </div>
          )}
        </div>
      </div>

      {loadingSectors ? (
        <ChartSkeleton />
      ) : drivers.length > 0 ? (
        <>
          <LaptimeRecordsChart
            drivers={drivers}
            maxLap={maxLap}
            season={season}
            sessionLabel={lapData?.session_label || "Race"}
            selectedDrivers={lapChartFilter}
            onChangeSelectedDrivers={onChangeLapChartFilter}
          />

          <div className="f1-minimal-panel f1-live-timing-panel">
            <div className="f1-live-timing-scroll">
              <table className="f1-live-timing-table is-lap-matrix">
                <thead>
                  <tr>
                    <th className="is-sticky-driver">POSITION</th>
                    {Array.from({ length: maxLap }).map((_, i) => (
                      <th key={`lap-h-${i + 1}`} className="text-center">
                        {i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((drv, idx) => {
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
                              style={{
                                backgroundColor: drv.team_color || "#64748b",
                              }}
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
                        {Array.from({ length: maxLap }).map((_, i) => {
                          const lapKey = String(i + 1);
                          const cell = drv.laps?.[lapKey];
                          return (
                            <td
                              key={`lap-c-${drv.driver_code}-${lapKey}`}
                              className="text-center"
                            >
                              {!cell || cell.sec == null ? (
                                <span className="f1-lt-empty">-</span>
                              ) : (
                                <span className={`f1-lt-pill ${cell.status}`}>
                                  {cell.time_str}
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
          <EmptyState>
            No laptime records available for this session yet.
          </EmptyState>
        </div>
      )}
    </div>
  );
}
