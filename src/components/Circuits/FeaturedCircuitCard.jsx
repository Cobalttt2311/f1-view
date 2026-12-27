import React, { useState } from "react";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

export default function FeaturedCircuitCard({ circuit, onSelect }) {
  const [svgFailed, setSvgFailed] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  const cid = circuit.circuit_id ?? circuit.circuitId;
  const svgUrl = getCircuitTrackMap(
    circuit.circuit_name,
    circuit.location,
    circuit.country,
    cid
  );
  const heroUrl = getHeroImage(
    circuit.circuit_name,
    circuit.location,
    circuit.country,
    cid
  );

  return (
    <div
      className="f1-circuit-visual-card"
      onClick={onSelect}
      style={{
        backgroundImage:
          heroUrl && !heroFailed
            ? `linear-gradient(180deg, rgba(10,11,16,0.72) 0%, rgba(10,11,16,0.94) 100%), url("${heroUrl}")`
            : "linear-gradient(135deg, #13151f 0%, #0b0c12 100%)",
      }}
    >
      {heroUrl && (
        <img
          src={heroUrl}
          alt=""
          style={{ display: "none" }}
          onError={() => setHeroFailed(true)}
        />
      )}

      <div className="circuit-card-top">
        <div className="circuit-country-tag">
          <CountryFlag name={circuit.country} size={18} />
          <span>{circuit.country || "-"}</span>
        </div>
        {circuit.altitude_meters !== undefined &&
          circuit.altitude_meters !== null && (
            <span className="f1-minimal-pill">
              ALT {circuit.altitude_meters}M
            </span>
          )}
      </div>

      <div className="circuit-card-svg-stage">
        {svgUrl && !svgFailed ? (
          <img
            src={svgUrl}
            alt={circuit.circuit_name}
            className="circuit-card-svg"
            loading="lazy"
            decoding="async"
            onError={() => setSvgFailed(true)}
          />
        ) : (
          <div className="circuit-card-svg-fallback">
            <span>{circuit.location || circuit.country || "CIRCUIT"}</span>
          </div>
        )}
      </div>

      <div className="circuit-card-bottom">
        <div>
          <h4 className="circuit-card-title">{circuit.circuit_name}</h4>
          <span className="circuit-card-loc">
            {[circuit.location, circuit.country].filter(Boolean).join(", ")}
          </span>
        </div>
        <span className="circuit-card-cta">
          Past Winners <i className="fa-solid fa-arrow-right"></i>
        </span>
      </div>
    </div>
  );
}
