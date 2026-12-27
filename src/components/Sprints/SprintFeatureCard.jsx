import React from "react";
import WikiLink from "../common/WikiLink";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap } from "../../utils/f1Assets";

export default function SprintFeatureCard({ sprint, onSelectSprint }) {
  const svgUrl = getCircuitTrackMap(
    sprint.circuit_name,
    sprint.grand_prix_name,
    sprint.country
  );

  return (
    <div
      className="f1-sprint-feature-card"
      onClick={() => onSelectSprint(sprint.round)}
    >
      <div className="sprint-card-top">
        <div className="hero-meta-tags">
          <span className="f1-minimal-pill pill-accent">
            ROUND {String(sprint.round).padStart(2, "0")}
          </span>
          <span className="f1-minimal-pill">SPRINT</span>
        </div>
        {svgUrl && (
          <img
            src={svgUrl}
            alt=""
            className="sprint-card-mini-svg"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
      </div>

      <div className="sprint-card-title-block">
        <h4>
          <WikiLink text={sprint.grand_prix_name} url={sprint.race_wiki_url} />
        </h4>
        <p className="sprint-card-circuit">
          <CountryFlag name={sprint.country} size={16} />
          <span>
            {sprint.circuit_name} ({sprint.country})
          </span>
        </p>
      </div>

      <div className="sprint-card-timings">
        <div className="sprint-timing-row">
          <span className="timing-lbl">Sprint Race</span>
          <span className="timing-val">
            {sprint.sprint_date || "-"} • {sprint.sprint_time_display || "-"}
          </span>
        </div>
        <div className="sprint-timing-row">
          <span className="timing-lbl">Main Grand Prix</span>
          <span className="timing-val">
            {sprint.main_race_date || "-"} •{" "}
            {sprint.main_race_time_display || "-"}
          </span>
        </div>
      </div>
    </div>
  );
}
