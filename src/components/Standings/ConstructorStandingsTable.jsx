import React from "react";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function ConstructorStandingsTable({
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
          <SortableTh label="TEAM" columnKey="constructor_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="NATIONALITY" columnKey="nationality" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="WINS" columnKey="total_wins" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          <SortableTh label="PTS." columnKey="total_points" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="text-right" />
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((c, i) => (
            <tr key={c.constructor_name || i}>
              <td className="cell-pos">{c.championship_rank}</td>
              <td>
                <TeamBadge
                  name={c.constructor_name}
                  season={season}
                  wikiUrl={c.constructor_wiki_url}
                />
              </td>
              <td className="cell-nation">
                <span className="nation-code-text" title={c.nationality}>
                  {c.nationality_code}
                </span>
              </td>
              <td className="cell-tabular">{c.total_wins ?? 0}</td>
              <td className="cell-points text-right">{c.total_points ?? 0}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="5" className="table-state-cell">
              No constructor standings recorded for season {season}.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
