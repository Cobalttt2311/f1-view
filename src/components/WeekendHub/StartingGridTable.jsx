import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function StartingGridTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="official-grid-table">
      <thead>
        <tr>
          <SortableTh label="POS." columnKey="starting_grid_position" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="NO." columnKey="car_number" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="DRIVER" columnKey="driver_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="TEAM" columnKey="team_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="QUALI POS." columnKey="qualifying_position" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <th>BEST QUALI LAP</th>
          <SortableTh label="GRID NOTE" columnKey="grid_status" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((g, i) => (
            <tr key={g.driver_name || i}>
              <td className="cell-pos">{g.starting_grid_position}</td>
              <td className="cell-muted cell-tabular">{g.car_number || "-"}</td>
              <td>
                <DriverBadge
                  name={g.driver_name}
                  code={g.driver_code}
                  team={g.team_name}
                  season={season}
                  wikiUrl={g.driver_wiki_url}
                />
              </td>
              <td>
                <TeamBadge name={g.team_name} wikiUrl={g.constructor_wiki_url} />
              </td>
              <td className="cell-tabular">{g.qualifying_position || "-"}</td>
              <td className="cell-tabular cell-strong">{g.qualifying_best_lap}</td>
              <td className="text-right">
                <span className={`f1-minimal-pill ${g.is_penalty ? "pill-accent" : ""}`}>
                  {g.grid_status}
                </span>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="7" className="table-state-cell">
              Official starting grid not yet published for this event.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
