import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function DriverStandingsTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="standings-main-table">
      <thead>
        <tr>
          <SortableTh label="POS." columnKey="championship_rank" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="DRIVER" columnKey="driver_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="NATIONALITY" columnKey="nationality" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="TEAM" columnKey="team_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="WINS" columnKey="total_wins" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="PTS." columnKey="total_points" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((d, i) => (
            <tr key={d.driver_code || d.driver_name || i}>
              <td className="cell-pos">{d.championship_rank}</td>
              <td>
                <DriverBadge
                  name={d.driver_name}
                  code={d.driver_code}
                  team={d.team_name}
                  season={season}
                  wikiUrl={d.driver_wiki_url}
                />
              </td>
              <td className="cell-nation">
                <span className="nation-code-text" title={d.nationality}>
                  {d.nationality_code}
                </span>
              </td>
              <td>
                <TeamBadge
                  name={d.team_name}
                  season={season}
                  wikiUrl={d.constructor_wiki_url}
                />
              </td>
              <td className="cell-tabular">{d.total_wins ?? 0}</td>
              <td className="cell-points text-right">{d.total_points ?? 0}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6" className="table-state-cell">
              No driver standings recorded for season {season}.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
