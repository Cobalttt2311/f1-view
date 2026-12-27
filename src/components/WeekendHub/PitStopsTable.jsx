import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function PitStopsTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="pit-stops-table">
      <thead>
        <tr>
          <SortableTh label="STOP" columnKey="stop_number" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="DRIVER" columnKey="driver_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="TEAM" columnKey="team_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="LAP" columnKey="lap" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <th>TIME OF DAY</th>
          <SortableTh label="DURATION" columnKey="stop_duration_seconds" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((p, i) => (
            <tr key={i}>
              <td className="cell-pos">{p.stop_number}</td>
              <td>
                <DriverBadge
                  name={p.driver_name}
                  code={p.driver_code}
                  team={p.team_name}
                  season={season}
                  wikiUrl={p.driver_wiki_url}
                />
              </td>
              <td>
                <TeamBadge name={p.team_name} wikiUrl={p.constructor_wiki_url} />
              </td>
              <td className="cell-tabular">Lap {p.lap}</td>
              <td className="cell-muted cell-tabular">{p.time_of_day_utc}</td>
              <td className="cell-points text-right">{p.duration_display}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6" className="table-state-cell">
              No pit stop telemetry recorded for this round.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
