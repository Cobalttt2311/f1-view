import React, { useState, useEffect } from "react";
import WikiLink from "../common/WikiLink";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

export default function PracticeVenueCard({
  practiceData,
  selectedRound,
  season,
  onInspectWeekendHub,
}) {
  const [svgFailed, setSvgFailed] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  useEffect(() => {
    setSvgFailed(false);
    setHeroFailed(false);
  }, [selectedRound, season]);

  const trackSvgUrl = practiceData
    ? getCircuitTrackMap(
        practiceData.circuit_name,
        practiceData.grand_prix_name,
        practiceData.country
      )
    : null;

  const heroBgUrl = practiceData
    ? getHeroImage(
        practiceData.circuit_name,
        practiceData.grand_prix_name,
        practiceData.country
      )
    : null;

  return (
    <div
      className="practice-venue-card"
      style={{
        backgroundImage:
          heroBgUrl && !heroFailed
            ? `linear-gradient(180deg, rgba(10,11,16,0.78) 0%, rgba(10,11,16,0.96) 100%), url("${heroBgUrl}")`
            : "linear-gradient(135deg, #13151f 0%, #090a0f 100%)",
      }}
    >
      {heroBgUrl && (
        <img
          src={heroBgUrl}
          alt=""
          style={{ display: "none" }}
          onError={() => setHeroFailed(true)}
        />
      )}

      <div className="practice-venue-top">
        <span className="f1-minimal-pill pill-accent">
          ROUND {String(practiceData.round || selectedRound).padStart(2, "0")}
        </span>
        <span className="f1-minimal-pill">SEASON {season}</span>
      </div>

      <div className="practice-venue-title-block">
        <h3>
          <WikiLink
            text={practiceData.grand_prix_name}
            url={practiceData.race_wiki_url}
          />
        </h3>
        <p className="practice-venue-sub">
          <CountryFlag name={practiceData.country} size={18} />
          <span>
            {practiceData.circuit_name} ({practiceData.country})
          </span>
        </p>
      </div>

      {trackSvgUrl && !svgFailed ? (
        <div className="practice-svg-stage">
          <img
            src={trackSvgUrl}
            alt={practiceData.circuit_name}
            className="practice-track-svg"
            onError={() => setSvgFailed(true)}
          />
        </div>
      ) : (
        <div className="practice-svg-fallback">
          <span>{practiceData.circuit_name}</span>
        </div>
      )}

      <button
        type="button"
        className="f1-btn-ghost w-100 mt-3"
        onClick={() => onInspectWeekendHub(practiceData.round || selectedRound)}
      >
        <span>Inspect Full Weekend Telemetry</span>
        <i className="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  );
}
