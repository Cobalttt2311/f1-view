import React, { useMemo } from "react";
import DriverFilterDropdown from "../common/DriverFilterDropdown";

export default function LapChartControls({
  drivers,
  selectedDrivers,
  filterLabel,
  season,
  onToggleDriver,
  onSetAllDrivers,
  onApplyTopPreset,
}) {
  const dropdownItems = useMemo(
    () =>
      (drivers || []).map((d) => ({
        key: d.name,
        name: d.name,
        label: d.last_name,
        code: d.code,
        team: d.team,
        checked: selectedDrivers[d.name] !== false,
      })),
    [drivers, selectedDrivers]
  );

  return (
    <div className="f1-chart-controls-bar">
      <div className="f1-chart-controls-left">
        <DriverFilterDropdown
          items={dropdownItems}
          filterLabel={filterLabel}
          season={season}
          onToggle={(item) => onToggleDriver(item.key)}
          onSelectAll={() => onSetAllDrivers(true)}
          onClearAll={() => onSetAllDrivers(false)}
        />
      </div>

      <div className="filter-actions">
        <button
          type="button"
          className="f1-row-action-btn"
          onClick={() => onApplyTopPreset(5)}
        >
          Top 5
        </button>
        <button
          type="button"
          className="f1-row-action-btn"
          onClick={() => onApplyTopPreset(10)}
        >
          Top 10
        </button>
        <button
          type="button"
          className="f1-row-action-btn"
          onClick={() => onSetAllDrivers(true)}
        >
          Show All
        </button>
        <button
          type="button"
          className="f1-row-action-btn"
          onClick={() => onSetAllDrivers(false)}
        >
          Hide All
        </button>
      </div>
    </div>
  );
}
