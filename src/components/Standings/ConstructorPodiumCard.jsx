import React, { useState } from "react";
import WikiLink from "../common/WikiLink";
import {
  DEFAULT_CAR_SILHOUETTE,
  getCarLivery,
  getTeamCardGradient,
  getTeamLogo,
} from "../../utils/f1Assets";

export default function ConstructorPodiumCard({
  constructorItem,
  rank,
  season,
}) {
  const [carFailed, setCarFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  if (!constructorItem) return null;

  const carUrl = getCarLivery(season, constructorItem.constructor_name);
  const resolvedCarUrl = carFailed ? DEFAULT_CAR_SILHOUETTE : carUrl;
  const logoUrl = getTeamLogo(constructorItem.constructor_name, season);
  const theme = getTeamCardGradient(constructorItem.constructor_name);

  return (
    <div
      className="podium-feature-card constructor-podium-card f1-halftone-card"
      style={{
        background: theme.gradient,
        borderColor: `${theme.baseColor}55`,
      }}
    >
      <div className="podium-constructor-header">
        <div>
          <div className="podium-top-meta">
            <span className="podium-pos-label">P{rank}</span>
            <span className="podium-pts-pill">
              {constructorItem.total_points ?? 0} <small>PTS</small>
            </span>
            <span className="podium-wins-tag">
              {constructorItem.total_wins ?? 0} Wins
            </span>
          </div>
          <h3 className="podium-last-name mt-1">
            <WikiLink
              text={constructorItem.constructor_name}
              url={constructorItem.constructor_wiki_url}
            />
          </h3>
        </div>

        {logoUrl && !logoFailed && (
          <span className="constructor-logo-disc">
            <img
              src={logoUrl}
              alt={constructorItem.constructor_name}
              onError={() => setLogoFailed(true)}
            />
          </span>
        )}
      </div>

      <div className="podium-car-wrap">
        <img
          src={resolvedCarUrl}
          alt={constructorItem.constructor_name}
          className="podium-car-img"
          onError={() => {
            if (!carFailed) setCarFailed(true);
          }}
        />
      </div>
    </div>
  );
}
