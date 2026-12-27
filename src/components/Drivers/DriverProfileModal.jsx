import React from "react";
import Modal from "../common/Modal";
import WikiLink from "../common/WikiLink";
import AnimatedNumber from "../common/AnimatedNumber";
import EmptyState from "../common/EmptyState";
import { ProfileModalSkeleton } from "../common/Skeleton";
import { CountryFlag } from "../../utils/flags";
import { getTeamColor } from "../../utils/teamColors";
import {
  DEFAULT_DRIVER_SILHOUETTE,
  getDriverHeadshot,
  getTeamLogo,
  getVerifiedDriverNumber,
} from "../../utils/f1Assets";

export default function DriverProfileModal({
  isOpen,
  onClose,
  loadingProfile,
  activeProfile,
  isSeasonContext,
  season,
}) {
  const profileHeadshot = activeProfile
    ? getDriverHeadshot(
        activeProfile.full_name,
        activeProfile.driver_code,
        isSeasonContext ? season : null
      )
    : null;
  const profileNumber =
    activeProfile?.permanent_number ||
    getVerifiedDriverNumber(activeProfile?.full_name);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      hideHeader
      containerClassName="modal-sheet-driver"
    >
      {loadingProfile ? (
        <ProfileModalSkeleton />
      ) : activeProfile ? (
        (() => {
          const teamChips = activeProfile.teams_list || [];
          const modalTeamName =
            activeProfile.season_team || teamChips[0] || "";
          const modalTeamColor = modalTeamName
            ? getTeamColor(modalTeamName)
            : "#e10600";
          const modalTeamLogo = modalTeamName
            ? getTeamLogo(modalTeamName, activeProfile.season_year)
            : null;

          return (
            <div
              className="paddock-driver-sheet"
              style={{ "--sheet-accent": modalTeamColor }}
            >
              <aside
                className="paddock-driver-stage"
                style={{
                  background: `linear-gradient(165deg, ${modalTeamColor}38 0%, #151821 58%, #101218 100%)`,
                }}
              >
                <div className="paddock-stage-top">
                  {modalTeamLogo ? (
                    <img
                      src={modalTeamLogo}
                      alt={modalTeamName}
                      className="paddock-stage-logo"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span />
                  )}
                  <CountryFlag name={activeProfile.nationality} size={22} />
                </div>

                {profileNumber && (
                  <span className="paddock-stage-ghost-num" aria-hidden="true">
                    {profileNumber}
                  </span>
                )}

                {profileHeadshot && (
                  <img
                    src={profileHeadshot}
                    alt={activeProfile.full_name}
                    className="paddock-stage-portrait"
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_DRIVER_SILHOUETTE;
                    }}
                  />
                )}
              </aside>

              <div className="paddock-driver-body">
                <header className="paddock-driver-header">
                  <div className="paddock-driver-eyebrow">
                    {modalTeamLogo && (
                      <img
                        src={modalTeamLogo}
                        alt={modalTeamName}
                        className="paddock-eyebrow-logo"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                    <span>{modalTeamName || "Formula 1 Driver"}</span>
                    {profileNumber && (
                      <>
                        <span className="paddock-eyebrow-sep">·</span>
                        <span className="paddock-eyebrow-num">
                          {profileNumber}
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="paddock-driver-name">
                    <WikiLink
                      text={activeProfile.full_name}
                      url={activeProfile.driver_wiki_url}
                    />
                  </h2>

                  <dl className="paddock-meta-strip">
                    <div className="paddock-meta-pair">
                      <dt>Nationality</dt>
                      <dd>{activeProfile.nationality || "—"}</dd>
                    </div>
                    <div className="paddock-meta-pair">
                      <dt>Born</dt>
                      <dd>{activeProfile.birth_date_formatted || "—"}</dd>
                    </div>
                    <div className="paddock-meta-pair">
                      <dt>Highest Grid</dt>
                      <dd>
                        {activeProfile.highest_grid
                          ? `P${activeProfile.highest_grid}`
                          : "—"}
                      </dd>
                    </div>
                    <div className="paddock-meta-pair">
                      <dt>Seasons</dt>
                      <dd>{activeProfile.seasons_active || "—"}</dd>
                    </div>
                  </dl>
                </header>

                {isSeasonContext && activeProfile.season_year && (
                  <div className="paddock-season-strip">
                    <div className="paddock-season-cell">
                      <span className="paddock-season-kicker">
                        {activeProfile.season_year} Championship
                      </span>
                      <strong className="paddock-season-big">
                        {activeProfile.season_position_badge}
                        <small>
                          {activeProfile.season_position_ordinal} overall
                        </small>
                      </strong>
                    </div>
                    <div className="paddock-season-cell is-right">
                      <span className="paddock-season-kicker">
                        Season Points
                      </span>
                      <strong
                        className="paddock-season-big"
                        style={{ color: modalTeamColor }}
                      >
                        <AnimatedNumber
                          value={activeProfile.season_points ?? 0}
                        />
                        <small>pts</small>
                      </strong>
                    </div>
                  </div>
                )}

                <div className="paddock-career-block">
                  <span className="paddock-section-kicker">Career Record</span>
                  <div className="paddock-career-grid">
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Grands Prix</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.total_races_entered ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Career Points</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.total_career_points ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Race Wins</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.total_career_wins ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Podiums</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.total_career_podiums ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Pole Positions</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.total_career_poles ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Fastest Laps</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.total_fastest_laps ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">World Titles</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber
                          value={activeProfile.world_championships ?? 0}
                        />
                      </strong>
                    </div>
                    <div className="paddock-stat-item">
                      <span className="paddock-stat-lbl">Retirements</span>
                      <strong className="paddock-stat-num">
                        <AnimatedNumber value={activeProfile.total_dnfs ?? 0} />
                      </strong>
                    </div>
                  </div>
                </div>

                {teamChips.length > 0 && (
                  <div className="paddock-teams-block">
                    <span className="paddock-section-kicker">
                      Teams Driven For
                    </span>
                    <div className="paddock-teams-list">
                      {teamChips.map((tm) => {
                        const tmLogo = getTeamLogo(tm);
                        const tmColor = getTeamColor(tm);
                        return (
                          <span key={tm} className="paddock-team-entry">
                            <span
                              className="paddock-team-entry-bar"
                              style={{ backgroundColor: tmColor }}
                            />
                            {tmLogo && (
                              <img
                                src={tmLogo}
                                alt=""
                                className="paddock-team-entry-logo"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                            <span>{tm}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()
      ) : (
        <EmptyState>No career profile found for this driver.</EmptyState>
      )}
    </Modal>
  );
}
