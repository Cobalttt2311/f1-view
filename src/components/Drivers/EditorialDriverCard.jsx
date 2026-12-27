import React, { useState } from "react";
import { CountryFlag } from "../../utils/flags";
import {
  DEFAULT_DRIVER_SILHOUETTE,
  getDriverHeadshot,
  getTeamCardGradient,
  getVerifiedDriverNumber,
  resolveDriverCode,
} from "../../utils/f1Assets";

export default function EditorialDriverCard({ driver, season, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false);
  if (!driver) return null;

  const fullName = driver.driver_name || "";
  const code = resolveDriverCode(fullName, driver.driver_code);
  const headshot = getDriverHeadshot(fullName, code, season);
  const resolvedHeadshot = imgFailed ? DEFAULT_DRIVER_SILHOUETTE : headshot;
  const team = driver.team_name || "";
  const theme = getTeamCardGradient(team);
  const racingNumber =
    driver.permanent_number || getVerifiedDriverNumber(fullName) || "";

  return (
    <div
      className="f1-driver-editorial-card f1-halftone-card"
      style={{
        background: theme.gradient,
        borderColor: `${theme.baseColor}55`,
      }}
      onClick={onSelect}
    >
      <div className="driver-card-info">
        <div className="driver-card-name-group">
          {driver.first_name && (
            <span className="driver-card-first-name">{driver.first_name}</span>
          )}
          <h3 className="driver-card-last-name">{driver.last_name || fullName}</h3>
          <span className="driver-card-team">{team || "Formula 1"}</span>
        </div>

        {racingNumber && (
          <div className="driver-card-number-outlined">{racingNumber}</div>
        )}

        <div className="driver-card-footer">
          <CountryFlag name={driver.nationality} size={24} />
          {driver.total_points !== undefined && (
            <span className="driver-card-pts-tag">
              {driver.total_points} PTS
            </span>
          )}
        </div>
      </div>

      <div className="driver-card-portrait">
        <img
          src={resolvedHeadshot}
          alt={fullName}
          className="driver-card-cutout-img"
          loading="lazy"
          decoding="async"
          onError={() => {
            if (!imgFailed) setImgFailed(true);
          }}
        />
      </div>
    </div>
  );
}
