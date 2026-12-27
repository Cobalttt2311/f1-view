import React from "react";
import EmptyState from "../common/EmptyState";
import {
  DEFAULT_DRIVER_SILHOUETTE,
  getDriverHeadshot,
  getTeamLogo,
} from "../../utils/f1Assets";

export default function TeammateBattlesGrid({ teammatePairs, season }) {
  if (teammatePairs.length === 0) {
    return (
      <EmptyState>No teammate qualifying battle data for {season}.</EmptyState>
    );
  }

  return (
    <div className="p-3">
      <div className="h2h-battles-grid">
        {teammatePairs.map((t, idx) => {
          const teamColor = t.team_color || "#e10600";
          const logoUrl = getTeamLogo(t.team_name, season);
          const d1Photo = getDriverHeadshot(t.driver_1, null, season);
          const d2Photo = getDriverHeadshot(t.driver_2, null, season);

          return (
            <div
              key={t.team_name || idx}
              className="h2h-faceoff-card"
              style={{
                borderColor: `${teamColor}44`,
                background: `radial-gradient(circle at 18% 55%, ${teamColor}22 0%, transparent 45%), radial-gradient(circle at 82% 55%, ${teamColor}22 0%, transparent 45%), #0c0d12`,
              }}
            >
              <div className="h2h-fo-top">
                <span className="h2h-fo-team">
                  {logoUrl && (
                    <img
                      src={logoUrl}
                      alt={t.team_name}
                      className="h2h-fo-team-logo"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <span>{t.team_name}</span>
                </span>
                <span className="h2h-fo-sessions">{t.meta}</span>
              </div>

              <div className="h2h-fo-stage">
                <div className="h2h-fo-side h2h-fo-left">
                  <div className="h2h-fo-portrait">
                    <img
                      src={d1Photo || DEFAULT_DRIVER_SILHOUETTE}
                      alt={t.driver_1}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_DRIVER_SILHOUETTE;
                      }}
                    />
                    <div className="h2h-fo-name-overlay">
                      {t.d1_first && (
                        <span className="h2h-fo-first">{t.d1_first}</span>
                      )}
                      <span
                        className="h2h-fo-last"
                        style={{ color: teamColor }}
                      >
                        {t.d1_last}
                      </span>
                    </div>
                  </div>
                  <div className="h2h-fo-score-box">
                    <span
                      className={`h2h-fo-score ${
                        t.d1_wins >= t.d2_wins ? "is-lead" : ""
                      }`}
                    >
                      {t.d1_wins}
                    </span>
                    <span className="h2h-fo-wins-lbl">WINS</span>
                  </div>
                </div>

                <div className="h2h-fo-center-divider">
                  <span className="h2h-fo-red-bar" />
                  <span className="h2h-fo-vs-tag">H2H</span>
                  <span className="h2h-fo-red-bar" />
                </div>

                <div className="h2h-fo-side h2h-fo-right">
                  <div className="h2h-fo-score-box">
                    <span
                      className={`h2h-fo-score ${
                        t.d2_wins >= t.d1_wins ? "is-lead" : ""
                      }`}
                    >
                      {t.d2_wins}
                    </span>
                    <span className="h2h-fo-wins-lbl">WINS</span>
                  </div>
                  <div className="h2h-fo-portrait">
                    <img
                      src={d2Photo || DEFAULT_DRIVER_SILHOUETTE}
                      alt={t.driver_2}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_DRIVER_SILHOUETTE;
                      }}
                    />
                    <div className="h2h-fo-name-overlay">
                      {t.d2_first && (
                        <span className="h2h-fo-first">{t.d2_first}</span>
                      )}
                      <span
                        className="h2h-fo-last"
                        style={{ color: teamColor }}
                      >
                        {t.d2_last}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h2h-fo-bottom-track">
                <div
                  className="h2h-fo-bottom-fill"
                  style={{
                    width: `${t.d1_pct}%`,
                    backgroundColor: teamColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
