import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function RaceResultsTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="race-results-table">
      <thead>
        <tr>
          <SortableTh label="POS." columnKey="finish_position" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="NO." columnKey="car_number" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="GRID" columnKey="starting_grid" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="DRIVER" columnKey="driver_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="TEAM" columnKey="team_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="LAPS" columnKey="laps_completed" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <th>TIME / RETIRED</th>
          <th>FASTEST LAP</th>
          <SortableTh label="PTS." columnKey="points_awarded" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((r, i) => (
            <tr
              key={r.driver_code || r.driver_name || i}
              className={r.is_fastest_lap ? "row-fastest-lap" : ""}
            >
              <td className="cell-pos">{r.finish_position}</td>
              <td className="cell-muted cell-tabular">{r.car_number || "-"}</td>
              <td className="cell-muted cell-tabular">
                {r.starting_grid !== undefined && r.starting_grid !== null
                  ? r.starting_grid
                  : "-"}
              </td>
              <td>
                <DriverBadge
                  name={r.driver_name}
                  code={r.driver_code}
                  team={r.team_name}
                  season={season}
                  wikiUrl={r.driver_wiki_url}
                />
              </td>
              <td>
                <TeamBadge name={r.team_name} wikiUrl={r.constructor_wiki_url} />
              </td>
              <td className="cell-tabular">{r.laps_completed ?? "-"}</td>
              <td className="cell-tabular cell-strong">{r.time_or_retired}</td>
              <td className="cell-tabular">
                <span className={r.is_fastest_lap ? "fastest-lap-text" : "cell-muted"}>
                  {r.fastest_lap_time}
                </span>
              </td>
              <td className="cell-points text-right">{r.points_awarded}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="9" className="table-state-cell">
              No race results recorded for this event.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
