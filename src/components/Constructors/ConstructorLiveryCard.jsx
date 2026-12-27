import React, { useState } from "react";
import WikiLink from "../common/WikiLink";
import DriverBadge from "../common/DriverBadge";
import {
  DEFAULT_CAR_SILHOUETTE,
  getTeamLogo,
  getCarLivery,
  getTeamCardGradient,
} from "../../utils/f1Assets";

export default function ConstructorLiveryCard({
  teamItem,
  teamDrivers = [],
  season,
}) {
  const [carFailed, setCarFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  if (!teamItem) return null;

  const teamName = teamItem.constructor_name || "";
  const theme = getTeamCardGradient(teamName);
  const logoUrl = getTeamLogo(teamName, season);
  const carUrl = getCarLivery(season, teamName);
  const resolvedCarUrl = carFailed ? DEFAULT_CAR_SILHOUETTE : carUrl;
  const safeTeamDrivers = Array.isArray(teamDrivers) ? teamDrivers : [];

  return (
    <div
      className="f1-constructor-livery-card f1-halftone-card"
      style={{
        background: theme.gradient,
        borderColor: `${theme.baseColor}55`,
      }}
    >
      <div className="constructor-card-header">
        <div className="constructor-card-title-col">
          <h3 className="constructor-card-name">
            <WikiLink text={teamName} url={teamItem.constructor_wiki_url} />
          </h3>

          {safeTeamDrivers.length > 0 && (
            <div className="constructor-drivers-inline">
              {safeTeamDrivers.map((d, idx) => (
                <DriverBadge
                  key={d.driver_code || d.driver_name || idx}
                  name={d.driver_name}
                  code={d.driver_code}
                  team={teamName}
                  season={season}
                  wikiUrl={d.driver_wiki_url}
                  size={22}
                />
              ))}
            </div>
          )}
        </div>

        <div className="constructor-card-badge-col">
          {logoUrl && !logoFailed ? (
            <span className="constructor-logo-disc-lg">
              <img
                src={logoUrl}
                alt={teamName}
                loading="lazy"
                onError={() => setLogoFailed(true)}
              />
            </span>
          ) : (
            <span className="f1-minimal-pill">
              {teamItem.total_points ?? 0} PTS
            </span>
          )}
        </div>
      </div>

      <div className="constructor-car-stage">
        <img
          src={resolvedCarUrl}
          alt={`${season} ${teamName} Car`}
          className="constructor-livery-img"
          loading="lazy"
          onError={() => {
            if (!carFailed) setCarFailed(true);
          }}
        />
      </div>
    </div>
  );
}
