import React from "react";
import { yearRange } from "../../../utils/championHelpers";
import { getTeamColor } from "../../../utils/teamColors";

export default function TitleTimeline({ start, end, titleYears = [], rows = [] }) {
  const years = yearRange(start, end);
  if (!years.length) {
    return <div className="f1-empty-state">No career timeline available.</div>;
  }

  const titleSet = new Set(titleYears);
  const rowByYear = new Map(rows.map((r) => [r.year, r]));
  const hasSeasonRows = rows.length > 0;

  const top3Count = hasSeasonRows
    ? rows.filter((r) => r.position && r.position <= 3).length
    : null;

  const bestSeason = hasSeasonRows
    ? rows.reduce((best, r) => (!best || r.points > best.points ? r : best), null)
    : null;

  return (
    <div className="hof-timeline-wrap">
      <div className="hof-timeline-summary">
        <div className="hof-tl-stat">
          <strong>{start === end ? start : `${start} – ${end}`}</strong>
          <span>Career Span ({years.length} yrs)</span>
        </div>
        <div className="hof-tl-stat is-gold">
          <strong>{titleYears.length}×</strong>
          <span>World Titles</span>
        </div>
        <div className="hof-tl-stat">
          <strong>{top3Count !== null ? top3Count : "-"}</strong>
          <span>Top-3 Finishes</span>
        </div>
        <div className="hof-tl-stat">
          <strong>{bestSeason ? `${bestSeason.points} pts` : titleYears[0] || "-"}</strong>
          <span>{bestSeason ? `Peak Season (${bestSeason.year})` : "First Title"}</span>
        </div>
      </div>

      <div className="hof-timeline-grid">
        {years.map((y) => {
          const r = rowByYear.get(y);
          const pos = r?.position;
          const pts = r?.points;
          const team = r?.team;
          const isTitle = titleSet.has(y);
          const isInactive = hasSeasonRows && !r;

          const posClass =
            isTitle || pos === 1
              ? "is-p1"
              : pos === 2
                ? "is-p2"
                : pos === 3
                  ? "is-p3"
                  : "";

          const topBarColor = isInactive
            ? "rgba(255,255,255,0.08)"
            : team
              ? getTeamColor(team)
              : isTitle
                ? "#ffb800"
                : "rgba(255,255,255,0.16)";

          return (
            <div
              key={y}
              className={`hof-tl-card ${posClass} ${isInactive ? "is-inactive" : ""}`}
              style={{ borderTopColor: topBarColor }}
              title={
                [
                  y,
                  isTitle ? "World Champion" : pos ? `Finished P${pos}` : "Inactive",
                  team || null,
                  pts !== undefined ? `${pts} pts` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")
              }
            >
              <span className="hof-tl-year">{y}</span>
              <span className="hof-tl-pos">
                {isTitle || pos === 1 ? (
                  <>
                    <img
                      src="/assets/common/wdc-trophy.png"
                      alt="WDC"
                      className="hof-tl-trophy"
                    />
                    P1
                  </>
                ) : pos ? (
                  `P${pos}`
                ) : (
                  "—"
                )}
              </span>
              <span className="hof-tl-pts">
                {pts !== undefined ? `${pts} pts` : isTitle ? "Champion" : "—"}
              </span>
            </div>
          );
        })}
      </div>

      <div className="hof-timeline-legend">
        <span>
          <i className="hof-tl-dot is-gold"></i> P1 (Gold)
        </span>
        <span>
          <i className="hof-tl-dot is-silver"></i> P2 (Silver)
        </span>
        <span>
          <i className="hof-tl-dot is-bronze"></i> P3 (Bronze)
        </span>
        <span>
          <i className="hof-tl-dot is-bar"></i> Top bar = Constructor color
        </span>
      </div>
    </div>
  );
}
