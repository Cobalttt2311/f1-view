import React, { useState, useEffect } from "react";
import FlipCountdown from "../common/FlipCountdown";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

export default function DashboardHeroSpotlight({
  season,
  targetRace,
  isLiveNow,
  isPastSeason,
  countdown,
  onOpenWeekendHub,
  onOpenCalendar,
}) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [trackSvgFailed, setTrackSvgFailed] = useState(false);

  useEffect(() => {
    setHeroImgFailed(false);
    setTrackSvgFailed(false);
  }, [season, targetRace?.round]);

  if (!targetRace) return null;

  const heroBgUrl = getHeroImage(
    targetRace.circuit_name,
    targetRace.grand_prix_name,
    targetRace.location,
    targetRace.country
  );

  const trackSvgUrl = getCircuitTrackMap(
    targetRace.circuit_name,
    targetRace.grand_prix_name,
    targetRace.location,
    targetRace.country
  );

  return (
    <div
      className="f1-hero-spotlight"
      id="dash-next-race-card"
      style={{
        backgroundImage: !heroImgFailed
          ? `linear-gradient(90deg, rgba(7,7,10,0.95) 0%, rgba(7,7,10,0.78) 52%, rgba(7,7,10,0.88) 100%), url("${heroBgUrl}")`
          : "linear-gradient(135deg, #13151f 0%, #090a0f 100%)",
      }}
    >
      {/* Hidden preloader to detect hero image failure */}
      <img
        src={heroBgUrl}
        alt=""
        style={{ display: "none" }}
        onError={() => setHeroImgFailed(true)}
      />

      <div className="hero-spotlight-left">
        <div className="hero-meta-editorial">
          <span className="hero-meta-round" id="dash-next-live-badge">
            ROUND {targetRace.round}
          </span>
          <span className="hero-meta-slash" aria-hidden="true">
            /
          </span>
          <span className="hero-meta-format" id="dash-next-status-text">
            {isLiveNow
              ? "LIVE RACE WEEKEND"
              : isPastSeason
                ? "SEASON FINISHED"
                : "UPCOMING GRAND PRIX"}
          </span>
          {targetRace.has_sprint && (
            <>
              <span className="hero-meta-slash" aria-hidden="true">
                /
              </span>
              <span className="hero-meta-format is-sprint">SPRINT</span>
            </>
          )}
        </div>

        <h2 className="hero-gp-title" id="dash-next-gp-name">
          {targetRace.grand_prix_name}
        </h2>

        <div className="hero-circuit-meta">
          <span className="hero-meta-pair">
            <CountryFlag
              name={targetRace.country || targetRace.location}
              size={20}
            />
            <span id="dash-next-circuit" className="hero-circuit-name">
              {targetRace.circuit_name}
            </span>
          </span>
          <span className="hero-meta-pair">
            <span className="hero-meta-sep hero-location-icon">
              <i className="fa-solid fa-location-dot"></i>
            </span>
            <span id="dash-next-location" className="hero-location-text">
              {[targetRace.location, targetRace.country]
                .filter(Boolean)
                .join(", ")}
            </span>
          </span>
        </div>

        <div className="hero-actions-row">
          <button
            type="button"
            className="f1-btn-primary"
            onClick={() => onOpenWeekendHub(targetRace.round)}
          >
            <span>Open Race Weekend Hub</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
          <button
            type="button"
            className="f1-btn-ghost"
            onClick={onOpenCalendar}
          >
            <span>Full Season Calendar</span>
          </button>
        </div>
      </div>

      <div className="hero-spotlight-right">
        {!isLiveNow && !isPastSeason && (
          <div className="hero-countdown-box">
            <span className="countdown-overline">
              <span className="countdown-live-dot" />
              Next Session Countdown
            </span>
            <FlipCountdown
              days={countdown.days}
              hours={countdown.hours}
              mins={countdown.mins}
              secs={countdown.secs}
            />
          </div>
        )}

        {trackSvgUrl && !trackSvgFailed && (
          <div className="hero-track-vector-wrap">
            <img
              src={trackSvgUrl}
              alt={targetRace.circuit_name}
              className="hero-track-svg"
              onError={() => setTrackSvgFailed(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
