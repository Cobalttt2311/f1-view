import React, { useState, useEffect } from "react";
import WikiLink from "../common/WikiLink";
import F1Select from "../common/F1Select";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

export default function WeekendHeroBanner({
  season,
  currentRound,
  selectedRace,
  races,
  onSelectRound,
}) {
  const [svgFailed, setSvgFailed] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  useEffect(() => {
    setSvgFailed(false);
    setHeroFailed(false);
  }, [currentRound, season]);

  const trackSvgUrl = getCircuitTrackMap(
    selectedRace.circuit_name,
    selectedRace.grand_prix_name,
    selectedRace.location,
    selectedRace.country
  );
  const heroBgUrl = getHeroImage(
    selectedRace.circuit_name,
    selectedRace.grand_prix_name,
    selectedRace.location,
    selectedRace.country
  );

  return (
    <div
      className="f1-weekend-hero-banner"
      style={{
        backgroundImage:
          heroBgUrl && !heroFailed
            ? `linear-gradient(90deg, rgba(7,7,10,0.96) 0%, rgba(7,7,10,0.82) 55%, rgba(7,7,10,0.92) 100%), url("${heroBgUrl}")`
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

      <div className="weekend-banner-left">
        <div className="hero-meta-editorial">
          <span className="hero-meta-round">
            ROUND {String(currentRound).padStart(2, "0")}
          </span>
        </div>

        <h2 className="weekend-banner-title" id="weekend-round-title">
          <WikiLink
            text={selectedRace.grand_prix_name || `Round ${currentRound}`}
            url={selectedRace.race_wiki_url}
          />
        </h2>

        {selectedRace.weekend_range && (
          <div className="hero-meta-date-row">{selectedRace.weekend_range}</div>
        )}

        <div className="hero-circuit-meta">
          <span className="hero-meta-pair">
            <CountryFlag
              name={selectedRace.country || selectedRace.location}
              size={18}
            />
            <span className="hero-circuit-name">
              <WikiLink
                text={selectedRace.circuit_name}
                url={selectedRace.circuit_wiki_url}
              />
            </span>
          </span>
          {selectedRace.location && (
            <span className="hero-meta-pair">
              <span className="hero-meta-sep hero-location-icon">
                <i className="fa-solid fa-location-dot"></i>
              </span>
              <span className="hero-location-text">
                {[selectedRace.location, selectedRace.country]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="weekend-banner-right">
        {trackSvgUrl && !svgFailed && (
          <img
            src={trackSvgUrl}
            alt={selectedRace.circuit_name}
            className="weekend-banner-track-svg"
            onError={() => setSvgFailed(true)}
          />
        )}

        <div className="weekend-round-picker">
          <span className="picker-overline">SELECT GRAND PRIX</span>
          <F1Select
            id="weekend-race-select"
            value={currentRound}
            onChange={(val) => onSelectRound(Number(val))}
            options={races.map((r) => ({
              value: r.round,
              label: r.grand_prix_name,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
