import React, { useState, useEffect } from "react";
import WikiLink from "../common/WikiLink";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

export default function CalendarRoundDetail({
  season,
  activeRace,
  onOpenWeekendHub,
  onOpenRaceAnalytics,
}) {
  const [visualMode, setVisualMode] = useState("circuit");
  const [svgFailed, setSvgFailed] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  useEffect(() => {
    setSvgFailed(false);
    setHeroFailed(false);
  }, [activeRace?.round, season]);

  if (!activeRace) return null;

  const activeSvgUrl = getCircuitTrackMap(
    activeRace.circuit_name,
    activeRace.grand_prix_name,
    activeRace.location,
    activeRace.country
  );

  const activeHeroUrl = getHeroImage(
    activeRace.circuit_name,
    activeRace.grand_prix_name,
    activeRace.location,
    activeRace.country
  );

  return (
    <div className="cal-split-right">
      <div className="cal-detail-header">
        <div className="cal-detail-title-row">
          <h2 className="cal-detail-title">
            FORMULA 1 {activeRace.grand_prix_name?.toUpperCase()} {season}
          </h2>
        </div>
        <div className="cal-detail-sub-row">
          <span className="cal-detail-dates">{activeRace.weekend_range}</span>
          <span className="cal-detail-breadcrumb">
            {[activeRace.country, activeRace.location, activeRace.circuit_name]
              .filter(Boolean)
              .join(" / ")}
          </span>
        </div>
      </div>

      <div className="cal-detail-section">
        <h3 className="cal-section-heading">Session Schedules</h3>
        <div className="cal-sessions-table">
          {(activeRace.sessions || []).map((s) => (
            <div
              key={s.key}
              className={`cal-session-line ${s.is_main ? "is-main" : ""} ${
                s.is_sprint ? "is-sprint" : ""
              }`}
            >
              <div className="cal-session-left-group">
                <div className="cal-session-date-col">
                  <span className="cal-session-day">{s.day}</span>
                  <span className="cal-session-month">{s.month}</span>
                </div>

                <div className="cal-session-divider" />

                <span className="cal-session-name">
                  {s.label.toUpperCase()}
                </span>
              </div>

              <div className="cal-session-time-col">{s.time_display}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="cal-detail-section">
        <h3 className="cal-section-heading">Track Information</h3>

        <div className="cal-track-info-grid">
          <div className="cal-track-metrics-col">
            <div className="cal-metric-cell">
              <span className="cal-metric-label">Grand Prix Round</span>
              <strong className="cal-metric-value">
                Round {String(activeRace.round).padStart(2, "0")} /{" "}
                {activeRace.total_rounds}
              </strong>
            </div>

            <div className="cal-metric-cell">
              <span className="cal-metric-label">Venue Circuit</span>
              <strong className="cal-metric-value cal-metric-value-sm">
                <WikiLink
                  text={activeRace.circuit_name}
                  url={activeRace.circuit_wiki_url}
                />
              </strong>
            </div>

            <div className="cal-metric-cell">
              <span className="cal-metric-label">Host Location</span>
              <strong className="cal-metric-value cal-metric-value-sm">
                <CountryFlag
                  name={activeRace.country || activeRace.location}
                  size={18}
                />
                {[activeRace.location, activeRace.country]
                  .filter(Boolean)
                  .join(", ")}
              </strong>
            </div>

            <div className="cal-metric-cell">
              <span className="cal-metric-label">Weekend Format</span>
              <strong className="cal-metric-value cal-metric-value-sm">
                {activeRace.has_sprint
                  ? "Sprint Format"
                  : "Standard Grand Prix"}
              </strong>
            </div>

            <div className="cal-quick-links">
              <button
                type="button"
                className="f1-btn-primary w-100"
                onClick={() => onOpenWeekendHub(activeRace.round)}
              >
                <span>Open Weekend Hub</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
              <button
                type="button"
                className="f1-btn-ghost w-100"
                onClick={() => onOpenRaceAnalytics(activeRace.round)}
              >
                <span>Race Analytics</span>
              </button>
            </div>
          </div>

          <div className="cal-track-visual-col">
            <div className="cal-visual-tabs">
              <button
                type="button"
                className={`cal-vis-tab ${
                  visualMode === "circuit" ? "active" : ""
                }`}
                onClick={() => setVisualMode("circuit")}
              >
                Circuit Layout
              </button>
              <button
                type="button"
                className={`cal-vis-tab ${
                  visualMode === "photo" ? "active" : ""
                }`}
                onClick={() => setVisualMode("photo")}
              >
                Venue Backdrop
              </button>
            </div>

            <div className="cal-visual-canvas">
              {visualMode === "circuit" ? (
                activeSvgUrl && !svgFailed ? (
                  <div className="cal-svg-display">
                    <img
                      src={activeSvgUrl}
                      alt={activeRace.circuit_name}
                      className="cal-circuit-svg-large"
                      onError={() => setSvgFailed(true)}
                    />
                    <div className="cal-svg-caption">
                      <span>{activeRace.circuit_name}</span>
                      <span>Official Track Layout</span>
                    </div>
                  </div>
                ) : (
                  <div className="cal-svg-fallback">
                    <div className="fallback-telemetry-grid">
                      <span className="f1-minimal-pill">
                        TRACK TELEMETRY ARCHIVE
                      </span>
                      <h4>{activeRace.circuit_name}</h4>
                      <p>
                        {[activeRace.location, activeRace.country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {activeRace.circuit_wiki_url && (
                        <WikiLink
                          text="View Circuit Specifications on Wikipedia"
                          url={activeRace.circuit_wiki_url}
                        />
                      )}
                    </div>
                  </div>
                )
              ) : activeHeroUrl && !heroFailed ? (
                <div className="cal-photo-display">
                  <img
                    src={activeHeroUrl}
                    alt={activeRace.grand_prix_name}
                    className="cal-circuit-photo-large"
                    onError={() => setHeroFailed(true)}
                  />
                  <div className="cal-photo-overlay">
                    <h4>{activeRace.grand_prix_name}</h4>
                    <span>{activeRace.circuit_name}</span>
                  </div>
                </div>
              ) : (
                <div className="cal-svg-fallback">
                  <h4>{activeRace.grand_prix_name}</h4>
                  <p>{activeRace.circuit_name}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
