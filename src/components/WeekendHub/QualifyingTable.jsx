import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function QualifyingTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="qualifying-table">
      <thead>
        <tr>
          <SortableTh
            label="POS."
            columnKey="quali_rank"
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
          <SortableTh
            label="DRIVER"
            columnKey="driver_name"
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
          <SortableTh
            label="TEAM"
            columnKey="team_name"
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
          <th>Q1</th>
          <th>Q2</th>
          <th className="text-right">Q3</th>
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((q, i) => {
            const pos =
              q.quali_rank ?? q.qualifying_position ?? q.position ?? i + 1;
            return (
              <tr key={q.driver_name || i}>
                <td className="cell-pos">{pos}</td>
                <td>
                  <DriverBadge
                    name={q.driver_name}
                    code={q.driver_code}
                    team={q.team_name}
                    season={season}
                    wikiUrl={q.driver_wiki_url}
                  />
                </td>
                <td>
                  <TeamBadge
                    name={q.team_name}
                    wikiUrl={q.constructor_wiki_url}
                  />
                </td>
                <td className="cell-tabular">{q.q1_time || q.q1 || "-"}</td>
                <td className="cell-tabular">{q.q2_time || q.q2 || "-"}</td>
                <td className="cell-tabular cell-points text-right">
                  {q.q3_time || q.q3 || "-"}
                </td>
              </tr>
            );
          })
        ) : (
          <tr>
            <td colSpan="6" className="table-state-cell">
              No qualifying results recorded for this round.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
