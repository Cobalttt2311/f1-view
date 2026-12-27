import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function PracticeResultsTable({
  rows,
  season,
  activeFpSession,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="weekend-practice-table">
      <thead>
        <tr>
          <SortableTh label="POS." columnKey="position" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="NO." columnKey="car_number" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="DRIVER" columnKey="driver_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="TEAM" columnKey="team_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="BEST LAP / GAP" columnKey="best_lap_ms" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="LAPS" columnKey="laps_completed" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((r, i) => (
            <tr
              key={r.driver_code || r.driver_name || i}
              className={r.is_leader ? "row-fastest-lap" : ""}
            >
              <td className="cell-pos">{r.position}</td>
              <td className="cell-muted cell-tabular">{r.car_number ?? "-"}</td>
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
              <td className="cell-tabular cell-strong">{r.time_or_gap}</td>
              <td className="cell-tabular text-right">{r.laps_completed ?? "-"}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6" className="table-state-cell">
              No {activeFpSession} results recorded for this round.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
