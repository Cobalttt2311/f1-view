import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import WikiLink from "../common/WikiLink";
import SortableTh from "../common/SortableTh";
import EmptyState from "../common/EmptyState";
import { CountryFlag } from "../../utils/flags";
import { formatInsightColumn } from "../../utils/seasonInsightsMetrics";

export default function SeasonInsightsDataTable({
  rows,
  visibleColumns,
  season,
  category,
  sortKey,
  sortDir,
  onSort,
}) {
  if (!Array.isArray(rows) || rows.length === 0 || visibleColumns.length === 0) {
    return (
      <EmptyState>No insight records found for this metric.</EmptyState>
    );
  }

  return (
    <div className="table-responsive">
      <table className="f1-minimal-table">
        <thead>
          <tr>
            {visibleColumns.map((key) => (
              <SortableTh
                key={key}
                label={formatInsightColumn(key)}
                columnKey={key}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={onSort}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 50).map((row, idx) => (
            <tr key={idx}>
              {visibleColumns.map((k, colIdx) => {
                const val = row[k];
                const keyLower = k.toLowerCase();
                const isYearOrSeason =
                  keyLower.includes("year") ||
                  keyLower.includes("season") ||
                  (typeof val === "number" &&
                    Number.isInteger(val) &&
                    val >= 1900 &&
                    val <= 2100);

                const isDriverCol =
                  (keyLower === "driver" ||
                    keyLower === "driver_name" ||
                    keyLower === "winner" ||
                    keyLower === "winner_name") &&
                  typeof val === "string";

                const isTeamCol =
                  (keyLower === "team" ||
                    keyLower === "team_name" ||
                    keyLower === "constructor" ||
                    keyLower === "constructor_name") &&
                  typeof val === "string";

                const isRaceCol =
                  (keyLower === "grand_prix" ||
                    keyLower === "grand_prix_name" ||
                    keyLower === "race_name") &&
                  typeof val === "string";

                const isCircuitCol =
                  (keyLower === "circuit" || keyLower === "circuit_name") &&
                  typeof val === "string";

                return (
                  <td
                    key={colIdx}
                    className={typeof val === "number" ? "cell-tabular" : ""}
                  >
                    {isDriverCol ? (
                      <DriverBadge
                        name={val}
                        team={
                          row.team_name ||
                          row.constructor_name ||
                          row.team ||
                          ""
                        }
                        season={row.year || row.season || season}
                        wikiUrl={row.driver_wiki_url}
                      />
                    ) : isTeamCol ? (
                      <TeamBadge
                        name={val}
                        season={
                          row.year ||
                          row.season ||
                          (category === "seasonal" ? season : null)
                        }
                        wikiUrl={row.constructor_wiki_url}
                      />
                    ) : isRaceCol ? (
                      <WikiLink text={val} url={row.race_wiki_url} />
                    ) : isCircuitCol ? (
                      <WikiLink text={val} url={row.circuit_wiki_url} />
                    ) : keyLower.includes("nationality") ||
                      keyLower.includes("country") ? (
                      <span>
                        <CountryFlag name={val} size={18} />
                        {String(val ?? "-")}
                      </span>
                    ) : typeof val === "number" ? (
                      isYearOrSeason ? (
                        <strong>{val}</strong>
                      ) : Number.isInteger(val) ? (
                        val.toLocaleString()
                      ) : (
                        val.toFixed(2)
                      )
                    ) : (
                      String(val ?? "-")
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
