import React from "react";
import F1Select from "../common/F1Select";

export default function RaceAnalyticsHeroBanner({
  heroBgUrl,
  hasAnyRounds,
  activeRoundObj,
  selectedRound,
  onSelectRound,
  roundOptions,
  weather,
}) {
  return (
    <div
      className="telemetry-hero-banner"
      style={{
        backgroundImage: `linear-gradient(95deg, rgba(10,11,16,0.94) 0%, rgba(10,11,16,0.78) 55%, rgba(10,11,16,0.92) 100%), url("${heroBgUrl}")`,
      }}
    >
      <div className="telemetry-hero-left">
        <h2 className="page-main-title">
          {hasAnyRounds
            ? activeRoundObj.grand_prix_name || `Round ${selectedRound}`
            : "Race Analytics"}
        </h2>
        {hasAnyRounds && activeRoundObj.circuit_name && (
          <p className="telemetry-hero-sub">
            {activeRoundObj.circuit_name}
            {activeRoundObj.location ? ` | ${activeRoundObj.location}` : ""}
          </p>
        )}
      </div>

      <div className="telemetry-hero-right">
        {hasAnyRounds && (
          <F1Select
            id="telemetry-round-select"
            value={selectedRound}
            onChange={(val) => onSelectRound(Number(val))}
            options={roundOptions.map((r) => ({
              value: r.round,
              label: r.grand_prix_name || `Round ${r.round}`,
            }))}
          />
        )}

        {weather && (
          <div className="telemetry-weather-strip">
            <span className="telemetry-weather-pill">
              <i className="fa-solid fa-temperature-half"></i> Air{" "}
              {weather.air_temp_avg ?? "-"}°C
            </span>
            <span className="telemetry-weather-pill">
              <i className="fa-solid fa-road"></i> Track{" "}
              {weather.track_temp_avg ?? "-"}°C
            </span>
            <span className="telemetry-weather-pill">
              <i className="fa-solid fa-droplet"></i>{" "}
              {weather.humidity_avg ?? "-"}%
            </span>
            <span className="telemetry-weather-pill">
              <i
                className={`fa-solid ${
                  weather.rainfall ? "fa-cloud-rain" : "fa-sun"
                }`}
              ></i>{" "}
              {weather.rainfall ? "Wet" : "Dry"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
