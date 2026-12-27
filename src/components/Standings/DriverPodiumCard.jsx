import React, { useState } from "react";
import WikiLink from "../common/WikiLink";
import { CountryFlag } from "../../utils/flags";
import {
  DEFAULT_DRIVER_SILHOUETTE,
  getDriverHeadshot,
  getTeamCardGradient,
} from "../../utils/f1Assets";
import { splitDriverName } from "../../utils/formatters";

export default function DriverPodiumCard({ driver, rank, season }) {
  const [imgFailed, setImgFailed] = useState(false);
  if (!driver) return null;

  const headshot = getDriverHeadshot(
    driver.driver_name,
    driver.driver_code,
    season
  );
  const resolvedHeadshot = imgFailed ? DEFAULT_DRIVER_SILHOUETTE : headshot;
  const theme = getTeamCardGradient(driver.team_name);
  const { firstName, lastName } = splitDriverName(driver.driver_name);

  return (
    <div
      className="podium-feature-card f1-halftone-card"
      style={{
        background: theme.gradient,
        borderColor: `${theme.baseColor}55`,
      }}
    >
      <div className="podium-card-left">
        <div className="podium-top-meta">
          <span className="podium-pos-label">P{rank}</span>
          <span className="podium-pts-pill">
            {driver.total_points ?? 0} <small>PTS</small>
          </span>
        </div>

        <div className="podium-driver-names">
          {firstName && <span className="podium-first-name">{firstName}</span>}
          <h3 className="podium-last-name">
            <WikiLink text={lastName} url={driver.driver_wiki_url} />
          </h3>
        </div>

        <span className="podium-team-name">{driver.team_name || "-"}</span>

        <div className="podium-bottom-meta">
          <CountryFlag name={driver.nationality} size={22} />
          <span className="podium-wins-tag">{driver.total_wins ?? 0} Wins</span>
        </div>
      </div>

      <div className="podium-card-right">
        <img
          src={resolvedHeadshot}
          alt={driver.driver_name}
          className="podium-driver-cutout"
          onError={() => {
            if (!imgFailed) setImgFailed(true);
          }}
        />
      </div>
    </div>
  );
}
