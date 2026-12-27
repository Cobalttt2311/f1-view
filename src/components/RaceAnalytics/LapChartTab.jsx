import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import {
  useLapChart,
  useRaceAnalyticsRounds,
} from "../../hooks/useRaceAnalytics";
import PageHeader from "../common/PageHeader";
import F1Select from "../common/F1Select";
import EmptyState from "../common/EmptyState";
import { ChartSkeleton } from "../common/Skeleton";
import LapChartControls from "./LapChartControls";
import LapChartBroadcastSvg from "./LapChartBroadcastSvg";

export default function LapChartTab({
  embedded = false,
  roundOverride = null,
} = {}) {
  const season = useAppStore((s) => s.season);
  const [searchParams] = useSearchParams();
  const roundParam = Number(searchParams.get("round"));
  const [selectedRound, setSelectedRound] = useState(
    roundParam > 0 ? roundParam : 1
  );

  useEffect(() => {
    if (roundParam > 0) setSelectedRound(roundParam);
  }, [roundParam]);

  const activeRound =
    embedded && roundOverride ? Number(roundOverride) : selectedRound;

  const [selectedDrivers, setSelectedDrivers] = useState({});
  const [hoveredDriver, setHoveredDriver] = useState(null);

  const { data: roundsResp } = useRaceAnalyticsRounds(season);
  const races = roundsResp?.rounds || [];

  const { data: board, isLoading } = useLapChart(season, activeRound, true);
  const drivers = board?.drivers || [];

  const toggleDriver = (name) => {
    setSelectedDrivers((prev) => ({
      ...prev,
      [name]: prev[name] === false ? true : false,
    }));
  };

  const setAllDrivers = (status) => {
    const next = {};
    drivers.forEach((d) => {
      next[d.name] = status;
    });
    setSelectedDrivers(next);
  };

  const applyTopPreset = (count) => {
    const ordered = board?.right_order || drivers.map((d) => d.name);
    const next = {};
    ordered.forEach((name, idx) => {
      next[name] = idx < count;
    });
    setSelectedDrivers(next);
  };

  const selectedCount = drivers.filter(
    (d) => selectedDrivers[d.name] !== false
  ).length;
  const totalDrivers = drivers.length;
  const filterLabel =
    totalDrivers > 0 && selectedCount === totalDrivers
      ? "All"
      : `${selectedCount}/${totalDrivers}`;

  const panelContent = (
    <div className="f1-minimal-panel">
      <div className="panel-header-bar">
        <div>
          <h3 className="panel-title" id="lapchart-title">
            {board?.grand_prix_name || `Round ${activeRound}`} — Position Trace
          </h3>
          <p className="panel-subtitle">
            {board && board.driver_count > 0
              ? `${season} Round ${activeRound} • ${board.max_lap} Laps • ${board.driver_count} Classified Drivers`
              : "P1 to P20 Track Position History"}
          </p>
        </div>
      </div>

      <div className="p-3">
        {isLoading ? (
          <ChartSkeleton />
        ) : board && board.driver_count > 0 ? (
          <div className="f1-telemetry-chart-block">
            <LapChartControls
              drivers={drivers}
              selectedDrivers={selectedDrivers}
              filterLabel={filterLabel}
              season={season}
              onToggleDriver={toggleDriver}
              onSetAllDrivers={setAllDrivers}
              onApplyTopPreset={applyTopPreset}
            />

            <LapChartBroadcastSvg
              board={board}
              selectedDrivers={selectedDrivers}
              hoveredDriver={hoveredDriver}
              onHoverDriver={setHoveredDriver}
              onToggleDriver={toggleDriver}
            />
          </div>
        ) : (
          <EmptyState>
            No lap progression data available for this round.
          </EmptyState>
        )}
      </div>
    </div>
  );

  if (embedded) return panelContent;

  return (
    <section id="view-lap-chart-view" className="content-view active">
      <PageHeader
        overline={`${season} RACE POSITION ANALYTICS`}
        title="Lap-by-Lap Race Progression Chart"
        actions={
          <F1Select
            id="lapchart-race-select"
            value={selectedRound}
            onChange={(val) => setSelectedRound(Number(val))}
            options={races.map((r) => ({
              value: r.round,
              label: r.grand_prix_name,
            }))}
          />
        }
      />

      {panelContent}
    </section>
  );
}
