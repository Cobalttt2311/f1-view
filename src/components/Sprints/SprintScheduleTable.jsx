import React from "react";
import WikiLink from "../common/WikiLink";
import { CountryFlag } from "../../utils/flags";

export default function SprintScheduleTable({
  sprints,
  timezone,
  onSelectSprint,
}) {
  return (
    <div className="f1-minimal-panel">
      <div className="panel-header-bar">
        <div>
          <h3 className="panel-title">Sprint Events Timetable</h3>
          <p className="panel-subtitle">Session start times in {timezone}</p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="f1-minimal-table" id="sprint-schedule-table">
          <thead>
            <tr>
              <th>RND</th>
              <th>GRAND PRIX</th>
              <th>CIRCUIT</th>
              <th>SPRINT DATE</th>
              <th>SPRINT TIME</th>
              <th>RACE DATE</th>
              <th>RACE TIME</th>
              <th className="text-right">TELEMETRY</th>
            </tr>
          </thead>
          <tbody>
            {sprints.map((s) => (
              <tr
                key={s.round}
                className="clickable-row"
                onClick={() => onSelectSprint(s.round)}
              >
                <td className="cell-round">
                  {String(s.round).padStart(2, "0")}
                </td>
                <td className="cell-strong">
                  <CountryFlag
                    name={s.country || s.grand_prix_name}
                    size={18}
                  />
                  <WikiLink text={s.grand_prix_name} url={s.race_wiki_url} />
                </td>
                <td className="cell-muted">{s.circuit_name}</td>
                <td className="cell-tabular">{s.sprint_date || "-"}</td>
                <td className="cell-tabular cell-strong">
                  {s.sprint_time_display || "-"}
                </td>
                <td className="cell-tabular">{s.main_race_date || "-"}</td>
                <td className="cell-tabular">
                  {s.main_race_time_display || "-"}
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    className="f1-row-action-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSprint(s.round);
                    }}
                  >
                    <span>Weekend Hub</span>
                    <i className="fa-solid fa-arrow-right"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
