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
          const isPodiumFinish = !isTitle && pos && pos <= 3;
          const isInactive = hasSeasonRows && !r;
          const accent = isTitle
            ? "#ffb800"
            : team
              ? getTeamColor(team)
              : "rgba(255,255,255,0.16)";

          return (
            <div
              key={y}
              className={`hof-tl-card ${isTitle ? "is-title" : ""} ${
                isPodiumFinish ? "is-podium" : ""
              } ${isInactive ? "is-inactive" : ""}`}
              style={{ borderTopColor: isInactive ? "rgba(255,255,255,0.08)" : accent }}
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
                {isTitle ? (
                  <>
                    <i className="fa-solid fa-crown"></i> P1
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
          <i className="hof-tl-dot is-gold"></i> World Champion
        </span>
        <span>
          <i className="hof-tl-dot is-podium"></i> Top-3 Championship Finish
        </span>
        <span>
          <i className="hof-tl-dot is-bar"></i> Top bar = Constructor color
        </span>
      </div>
    </div>
  );
}
