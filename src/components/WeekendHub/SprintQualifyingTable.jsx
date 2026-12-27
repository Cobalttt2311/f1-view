import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";

export default function SprintQualifyingTable({
  rows,
  season,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <table className="f1-minimal-table" id="sprint-qualifying-table">
      <thead>
        <tr>
          <SortableTh
            label="POS."
            columnKey="position"
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
          <SortableTh
            label="NO."
            columnKey="car_number"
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
          <th>SQ1</th>
          <th>SQ2</th>
          <th className="text-right">SQ3</th>
        </tr>
      </thead>
      <tbody>
        {rows.length > 0 ? (
          rows.map((r, i) => (
            <tr key={r.driver_code || r.driver_name || i}>
              <td className="cell-pos">{r.position ?? i + 1}</td>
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
                <TeamBadge
                  name={r.team_name}
                  wikiUrl={r.constructor_wiki_url}
                />
              </td>
              <td className="cell-tabular">{r.sq1_str || "-"}</td>
              <td className="cell-tabular">{r.sq2_str || "-"}</td>
              <td className="cell-tabular cell-strong text-right">
                {r.sq3_str || "-"}
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="7" className="table-state-cell">
              No Sprint Qualifying results recorded for this round.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
