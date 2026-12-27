import React, { useState, useEffect } from "react";
import WikiLink from "../common/WikiLink";
import AnimatedNumber from "../common/AnimatedNumber";
import {
  DEFAULT_CAR_SILHOUETTE,
  getCarLivery,
  getTeamCardGradient,
  getTeamLogo,
} from "../../utils/f1Assets";

export default function DashboardConstructorCard({
  constructorLeader,
  season,
  onClick,
}) {
  const [carImgFailed, setCarImgFailed] = useState(false);
  const [teamLogoFailed, setTeamLogoFailed] = useState(false);

  useEffect(() => {
    setCarImgFailed(false);
    setTeamLogoFailed(false);
  }, [season, constructorLeader?.constructor_name]);

  const cLeaderCar = constructorLeader
    ? getCarLivery(season, constructorLeader.constructor_name)
    : null;
  const cLeaderLogo = constructorLeader
    ? getTeamLogo(constructorLeader.constructor_name, season)
    : null;
  const cLeaderTheme = getTeamCardGradient(constructorLeader?.constructor_name);

  return (
    <div
      className="leader-spotlight-card constructor-leader-card f1-halftone-card"
      style={{
        background: cLeaderTheme.gradient,
        borderColor: `${cLeaderTheme.baseColor}55`,
      }}
      onClick={onClick}
    >
      <div className="leader-card-content w-100">
        <div className="leader-card-top flex-between">
          <div>
            <span className="leader-overline">Constructors Standings</span>
            <div className="leader-name-block" id="dash-team-leader">
              <span className="leader-last-name">
                {constructorLeader ? (
                  <WikiLink
                    text={constructorLeader.constructor_name}
                    url={constructorLeader.constructor_wiki_url}
                  />
                ) : (
                  "-"
                )}
              </span>
            </div>
          </div>

          <div className="constructor-top-right">
            <span className="leader-pos-tag">P1</span>
            {cLeaderLogo && !teamLogoFailed && (
              <span className="constructor-logo-disc">
                <img
                  src={cLeaderLogo}
                  alt={constructorLeader?.constructor_name}
                  onError={() => setTeamLogoFailed(true)}
                />
              </span>
            )}
          </div>
        </div>

        <div className="leader-metrics-row" id="dash-team-leader-pts">
          <div className="leader-metric">
            <span className="metric-val">
              <AnimatedNumber value={constructorLeader?.total_points ?? 0} />
            </span>
            <span className="metric-unit">PTS</span>
          </div>
          <div className="leader-metric-divider" />
          <div className="leader-metric">
            <span className="metric-val">
              <AnimatedNumber value={constructorLeader?.total_wins ?? 0} />
            </span>
            <span className="metric-unit">WINS</span>
          </div>
        </div>

        {constructorLeader && (
          <div className="constructor-car-showcase">
            <img
              src={carImgFailed ? DEFAULT_CAR_SILHOUETTE : cLeaderCar}
              alt={constructorLeader?.constructor_name}
              className="constructor-car-img"
              onError={() => {
                if (!carImgFailed) setCarImgFailed(true);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
