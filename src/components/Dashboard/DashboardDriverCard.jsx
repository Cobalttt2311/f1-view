import React, { useState, useEffect } from "react";
import WikiLink from "../common/WikiLink";
import AnimatedNumber from "../common/AnimatedNumber";
import {
  DEFAULT_DRIVER_SILHOUETTE,
  getDriverHeadshot,
  getTeamCardGradient,
} from "../../utils/f1Assets";
import { splitDriverName } from "../../utils/formatters";

export default function DashboardDriverCard({ driver, rank, season, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [season, driver?.driver_name]);

  const theme = getTeamCardGradient(driver?.team_name);
  const headshot = driver
    ? getDriverHeadshot(driver.driver_name, driver.driver_code, season)
    : null;
  const { firstName, lastName } = driver
    ? splitDriverName(driver.driver_name, "-")
    : { firstName: "", lastName: "-" };

  return (
    <div
      className="leader-spotlight-card f1-halftone-card"
      style={{
        background: theme.gradient,
        borderColor: `${theme.baseColor}55`,
      }}
      onClick={onClick}
    >
      <div className="leader-card-content">
        <div className="leader-card-top">
          <span className="leader-overline">Drivers Standings</span>
          <span className="leader-pos-tag">P{rank}</span>
        </div>

        <div
          className="leader-name-block"
          id={rank === 1 ? "dash-driver-leader" : undefined}
        >
          {driver ? (
            <>
              <span className="leader-first-name">{firstName}</span>
              <span className="leader-last-name">
                <WikiLink text={lastName} url={driver.driver_wiki_url} />
              </span>
            </>
          ) : (
            <span className="leader-last-name">-</span>
          )}
        </div>

        <p className="leader-team-sub">{driver?.team_name || "-"}</p>

        <div
          className="leader-metrics-row"
          id={rank === 1 ? "dash-driver-leader-pts" : undefined}
        >
          <div className="leader-metric">
            <span className="metric-val">
              <AnimatedNumber value={driver?.total_points ?? 0} />
            </span>
            <span className="metric-unit">PTS</span>
          </div>
          <div className="leader-metric-divider" />
          <div className="leader-metric">
            <span className="metric-val">
              <AnimatedNumber value={driver?.total_wins ?? 0} />
            </span>
            <span className="metric-unit">WINS</span>
          </div>
        </div>
      </div>

      {driver && (
        <div className="leader-card-visual">
          <img
            src={imgFailed ? DEFAULT_DRIVER_SILHOUETTE : headshot}
            alt={driver.driver_name}
            className="leader-cutout-img"
            onError={() => {
              if (!imgFailed) setImgFailed(true);
            }}
          />
        </div>
      )}
    </div>
  );
}
