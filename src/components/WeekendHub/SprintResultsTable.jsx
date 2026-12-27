import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function SprintResultsTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="sprint-results-table">
      <thead>
        <tr>
          <SortableTh label="POS." columnKey="finish_position" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="NO." columnKey="car_number" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="GRID" columnKey="starting_grid" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="DRIVER" columnKey="driver_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="TEAM" columnKey="team_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="LAPS" columnKey="laps_completed" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <th>TIME / RETIRED</th>
          <SortableTh label="PTS." columnKey="points_awarded" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((s, i) => (
            <tr key={s.driver_name || i}>
              <td className="cell-pos">{s.finish_position}</td>
              <td className="cell-muted cell-tabular">{s.car_number || "-"}</td>
              <td className="cell-muted cell-tabular">{s.starting_grid || "-"}</td>
              <td>
                <DriverBadge
                  name={s.driver_name}
                  code={s.driver_code}
                  team={s.team_name}
                  season={season}
                  wikiUrl={s.driver_wiki_url}
                />
              </td>
              <td>
                <TeamBadge name={s.team_name} wikiUrl={s.constructor_wiki_url} />
              </td>
              <td className="cell-tabular">{s.laps_completed || "-"}</td>
              <td className="cell-tabular cell-strong">{s.time_or_retired}</td>
              <td className="cell-points text-right">{s.points_awarded}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="8" className="table-state-cell">
              No sprint results recorded for this round (Standard format weekend).
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
