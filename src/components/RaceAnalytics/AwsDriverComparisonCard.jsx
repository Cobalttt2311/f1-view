import React from "react";
import { getTeamLogo } from "../../utils/f1Assets";

function AwsSectorStrip({ sectors, hasRunStarted, currentTimeMs }) {
  if (!Array.isArray(sectors) || sectors.length === 0) return null;

  return (
    <div className="aws-sector-strip">
      {sectors.map((sec) => {
        const span = Math.max(1, (sec.end_ms ?? 0) - (sec.start_ms ?? 0));
        const progress = hasRunStarted
          ? Math.min(1, Math.max(0, (currentTimeMs - (sec.start_ms ?? 0)) / span))
          : 0;
        const isCompleted = hasRunStarted && progress >= 0.999;
        const isActive = hasRunStarted && progress > 0 && !isCompleted;

        const toneClass = isCompleted
          ? sec.tone || "is-yellow"
          : isActive
            ? "is-active"
            : "is-pending";

        return (
          <div key={sec.label} className={`aws-sector-cell ${toneClass}`}>
            <span className="aws-sector-lbl">{sec.label}</span>
            <div className="aws-sector-bar">
              <div
                className="aws-sector-bar-fill"
                style={{ width: `${(progress * 100).toFixed(2)}%` }}
              />
            </div>
            <span className="aws-sector-time">
              {isCompleted && sec.ms > 0 ? sec.formatted : "--.---"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function AwsDriverComparisonCard({
  driver,
  season,
  isRight = false,
  hasRunStarted,
  currentTimeMs,
}) {
  const color = driver.color || "#e10600";
  const breakdown = driver.breakdown || {
    full_throttle: 0,
    heavy_braking: 0,
    cornering: 0,
  };
  const logoUrl = driver.team_name ? getTeamLogo(driver.team_name, season) : null;

  return (
    <div className={`aws-driver-col ${isRight ? "is-right" : ""}`}>
      <div className={`aws-col-overlines ${isRight ? "is-right" : ""}`}>
        <span>{isRight ? "DRIVER" : "POSITION"}</span>
        <span>{isRight ? "POSITION" : "DRIVER"}</span>
      </div>

      <div
        className={`aws-driver-banner ${isRight ? "is-right" : ""}`}
        style={{
          borderLeft: isRight ? "none" : `3px solid ${color}`,
          borderRight: isRight ? `3px solid ${color}` : "none",
        }}
      >
        {!isRight && <div className="aws-pos-box">{driver.pos_idx}</div>}
        {isRight && (
          <div className="aws-logo-box">
            {logoUrl && (
              <img
                src={logoUrl}
                alt={driver.team_name}
                className="aws-team-logo-img"
              />
            )}
          </div>
        )}

        <div className={`aws-name-stack ${isRight ? "is-right" : ""}`}>
          {driver.first_name && (
            <span className="aws-first-name">
              {driver.first_name.toUpperCase()}
            </span>
          )}
          <strong className="aws-last-name" style={{ color }}>
            {(driver.last_name || driver.driver_code).toUpperCase()}
          </strong>
          <span className="aws-team-name">
            {(driver.team_name || "FORMULA 1").toUpperCase()}
          </span>
        </div>

        {!isRight && (
          <div className="aws-logo-box">
            {logoUrl && (
              <img
                src={logoUrl}
                alt={driver.team_name}
                className="aws-team-logo-img"
              />
            )}
          </div>
        )}
        {isRight && <div className="aws-pos-box">{driver.pos_idx}</div>}
      </div>

      <div className={`aws-lap-gap-row ${isRight ? "is-right" : ""}`}>
        <div className="aws-lap-gap-cell">
          <span className="aws-meta-lbl">{isRight ? "GAP" : "LAP TIME"}</span>
          <strong className="aws-meta-val">
            {isRight ? driver.gap_str : driver.lap_time_str || "-"}
          </strong>
        </div>
        <div className="aws-lap-gap-divider" />
        <div className="aws-lap-gap-cell">
          <span className="aws-meta-lbl">{isRight ? "LAP TIME" : "GAP"}</span>
          <strong className="aws-meta-val">
            {isRight ? driver.lap_time_str || "-" : driver.gap_str}
          </strong>
        </div>
      </div>

      {/* Server-computed % LAP TIME breakdown */}
      <div className={`aws-lap-pct-wrap ${isRight ? "is-right" : ""}`}>
        {!isRight && <span className="aws-vertical-pct-lbl">% LAP TIME</span>}

        <div className="aws-bars-stack">
          {[
            { label: "FULL THROTTLE", val: breakdown.full_throttle },
            { label: "HEAVY BRAKING", val: breakdown.heavy_braking },
            { label: "CORNERING", val: breakdown.cornering },
          ].map((m) => (
            <div
              key={m.label}
              className={`aws-bar-item ${isRight ? "is-right" : ""}`}
            >
              <span className="aws-bar-item-lbl">{m.label}</span>
              <div className={`aws-bar-line ${isRight ? "is-right" : ""}`}>
                {isRight && (
                  <strong className="aws-bar-pct-val">{m.val}%</strong>
                )}
                <div className={`aws-bar-rail ${isRight ? "is-right" : ""}`}>
                  <div
                    className="aws-bar-fill"
                    style={{
                      width: `${m.val}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
                {!isRight && (
                  <strong className="aws-bar-pct-val">{m.val}%</strong>
                )}
              </div>
            </div>
          ))}
        </div>

        {isRight && <span className="aws-vertical-pct-lbl">% LAP TIME</span>}
      </div>

      <AwsSectorStrip
        sectors={driver.sectors}
        hasRunStarted={hasRunStarted}
        currentTimeMs={currentTimeMs}
      />
    </div>
  );
}
