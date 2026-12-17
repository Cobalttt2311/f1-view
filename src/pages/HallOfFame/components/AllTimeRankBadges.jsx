import React from "react";

export default function AllTimeRankBadges({ badges }) {
  if (!badges.length) {
    return <div className="f1-empty-state">No all-time ranking data available.</div>;
  }
  return (
    <div className="hof-rank-list">
      {badges.map((b) => (
        <div key={b.label} className={`hof-rank-item ${b.rank <= 3 ? "is-top" : ""}`}>
          <span className="hof-rank-pos">#{b.rank}</span>
          <div className="hof-rank-text">
            <strong>{b.label}</strong>
            <span>{b.detail}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
