import React from "react";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import WikiLink from "../common/WikiLink";
import { TableRowsSkeleton } from "../common/Skeleton";
import { CountryFlag } from "../../utils/flags";

export default function DashboardTablesSection({
  season,
  races,
  drivers,
  loadingRaces,
  loadingDrivers,
  onSelectRound,
  onOpenCalendar,
  onOpenStandings,
}) {
  return (
    <div className="dash-tables-grid">
      {/* Left: Season Grand Prix Schedule (server-computed status & short_gp_name) */}
      <div className="f1-minimal-panel" id="dash-schedule-card">
        <div className="panel-header-bar">
          <h3 className="panel-title">Season Grand Prix Schedule</h3>
          <button
            type="button"
            className="f1-link-btn"
            onClick={onOpenCalendar}
          >
            <span>Full Calendar</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div className="table-responsive dash-table-scroll">
          <table className="f1-minimal-table" id="dash-races-table">
            <thead>
              <tr>
                <th>RND</th>
                <th>GRAND PRIX</th>
                <th>CIRCUIT</th>
                <th className="text-right">DATE</th>
              </tr>
            </thead>
            <tbody>
              {loadingRaces ? (
                <TableRowsSkeleton rows={7} cols={4} />
              ) : races.length > 0 ? (
                races.map((r) => {
                  const isLive = r.status === "live";
                  let rowClass = "clickable-row";
                  if (isLive) rowClass += " row-highlight-live";
                  else if (r.status === "next") rowClass += " row-highlight-next";
                  else if (r.status === "past") rowClass += " row-dimmed";

                  return (
                    <tr
                      key={r.round}
                      className={rowClass}
                      onClick={() => onSelectRound(r.round)}
                    >
                      <td className="cell-round">
                        {String(r.round).padStart(2, "0")}
                      </td>
                      <td className="cell-gp">
                        <div className="gp-cell-inner">
                          <CountryFlag
                            name={r.country || r.location || r.grand_prix_name}
                            size={18}
                          />
                          <WikiLink
                            text={r.short_gp_name || r.grand_prix_name}
                            url={r.race_wiki_url}
                          />
                          {isLive && (
                            <span
                              className="f1-live-flag-icon"
                              title="Race Week"
                              aria-label="Race Week"
                            >
                              <i className="fa-solid fa-flag-checkered"></i>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="cell-muted">
                        <WikiLink
                          text={r.circuit_name}
                          url={r.circuit_wiki_url}
                        />
                      </td>
                      <td className="cell-tabular text-right">
                        {r.race_date || "-"}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="table-state-cell">
                    No races found for season {season}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: Top 5 Driver Championship */}
      <div className="f1-minimal-panel">
        <div className="panel-header-bar">
          <h3 className="panel-title">Top 5 Driver Standings</h3>
          <button
            type="button"
            className="f1-link-btn"
            onClick={onOpenStandings}
          >
            <span>Full Standings</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div className="table-responsive">
          <table className="f1-minimal-table" id="dash-standings-table">
            <thead>
              <tr>
                <th>POS.</th>
                <th>DRIVER</th>
                <th>TEAM</th>
                <th>WINS</th>
                <th className="text-right">PTS.</th>
              </tr>
            </thead>
            <tbody>
              {loadingDrivers ? (
                <TableRowsSkeleton rows={5} cols={5} />
              ) : drivers.length > 0 ? (
                drivers.map((d, i) => {
                  const rank = d.championship_rank || i + 1;
                  return (
                    <tr key={d.driver_code || d.driver_name || i}>
                      <td className="cell-pos">{rank}</td>
                      <td>
                        <DriverBadge
                          name={d.driver_name}
                          code={d.driver_code}
                          team={d.team_name}
                          season={season}
                          wikiUrl={d.driver_wiki_url}
                        />
                      </td>
                      <td>
                        <TeamBadge
                          name={d.team_name}
                          season={season}
                          wikiUrl={d.constructor_wiki_url}
                        />
                      </td>
                      <td className="cell-tabular">{d.total_wins ?? 0}</td>
                      <td className="cell-points text-right">
                        {d.total_points ?? 0}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="table-state-cell">
                    No standings available for {season}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
