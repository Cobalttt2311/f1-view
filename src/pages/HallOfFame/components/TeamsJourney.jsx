import React, { useState } from "react";
import { getTeamColor } from "../../../utils/teamColors";
import { getTeamLogo } from "../../../utils/f1Assets";
import { normalizeName } from "../../../utils/championHelpers";
import { SkeletonBox } from "../../../components/common/Skeleton";

function TeamChip({ stint }) {
  const [imgFailed, setImgFailed] = useState(false);
  const color = getTeamColor(stint.team);
  const logoUrl = getTeamLogo(stint.team);
  const showLogo = Boolean(logoUrl) && !imgFailed;
  const initials = String(stint.team || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="hof-team-chip" style={{ borderLeftColor: color }}>
      <div
        className="hof-team-logo-wrap"
        style={!showLogo ? { backgroundColor: `${color}26`, borderColor: `${color}66` } : undefined}
      >
        {showLogo ? (
          <img
            src={logoUrl}
            alt={stint.team}
            className="hof-team-logo"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="hof-team-monogram" style={{ color }}>
            {initials || "F1"}
          </span>
        )}
      </div>

      <div className="hof-team-meta">
        <strong>{stint.team}</strong>
        {stint.from ? (
          <span>{stint.from === stint.to ? stint.from : `${stint.from} – ${stint.to}`}</span>
        ) : (
          <span>Mid-season / Guest</span>
        )}
      </div>
    </div>
  );
}

export default function TeamsJourney({ stints = [], fallbackTeams = "", isLoading = false }) {
  if (isLoading) {
    return (
      <div className="hof-team-journey">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonBox key={i} width={160} height={52} style={{ borderRadius: "8px" }} />
        ))}
      </div>
    );
  }

  const extraTeams = String(fallbackTeams || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const seen = new Set(stints.map((s) => normalizeName(s.team)));
  const missing = extraTeams
    .filter((team) => !seen.has(normalizeName(team)))
    .map((team) => ({ team, from: null, to: null }));

  const items = [...stints, ...missing];

  if (!items.length) {
    return <div className="f1-empty-state">No team history available.</div>;
  }

  return (
    <div className="hof-team-journey">
      {items.map((s, i) => (
        <TeamChip key={`${s.team}-${s.from ?? "extra"}-${i}`} stint={s} />
      ))}
    </div>
  );
}
