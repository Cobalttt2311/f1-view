import React from "react";
import { CountryFlag } from "../../utils/flags";

export default function CalendarRoundList({
  season,
  races,
  selectedRound,
  nextSession,
  countdownParts,
  nextRaceSvgUrl,
  onSelectRound,
}) {
  return (
    <div className="cal-split-left">
      <div className="cal-left-top-bar">
        <div className="cal-top-title-group">
          <h2 className="cal-panel-heading">GP Calendar</h2>
          <span className="cal-season-sub">{season} Season</span>
        </div>

        {nextSession && countdownParts ? (
          <div className="cal-next-countdown-mini">
            <div className="cal-next-meta">
              <span className="cal-next-lbl">
                Next Session | {nextSession.label}
              </span>
              <div className="cal-next-timer-grid">
                <div className="cal-next-timer-cell">
                  <strong className="cal-next-timer-num">
                    {String(countdownParts.days).padStart(2, "0")}
                  </strong>
                  <span className="cal-next-timer-unit">DAYS</span>
                </div>
                <span className="cal-next-timer-sep">:</span>
                <div className="cal-next-timer-cell">
                  <strong className="cal-next-timer-num">
                    {String(countdownParts.hours).padStart(2, "0")}
                  </strong>
                  <span className="cal-next-timer-unit">HRS</span>
                </div>
                <span className="cal-next-timer-sep">:</span>
                <div className="cal-next-timer-cell">
                  <strong className="cal-next-timer-num">
                    {String(countdownParts.mins).padStart(2, "0")}
                  </strong>
                  <span className="cal-next-timer-unit">MIN</span>
                </div>
                <span className="cal-next-timer-sep">:</span>
                <div className="cal-next-timer-cell">
                  <strong className="cal-next-timer-num">
                    {String(countdownParts.secs).padStart(2, "0")}
                  </strong>
                  <span className="cal-next-timer-unit">SEC</span>
                </div>
              </div>
              <span className="cal-next-gp-sub">
                {nextSession.grand_prix_name}
              </span>
            </div>
            {nextRaceSvgUrl && (
              <img
                src={nextRaceSvgUrl}
                alt=""
                className="cal-mini-track-svg"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
          </div>
        ) : (
          <div className="cal-next-countdown-mini">
            <div className="cal-next-meta">
              <strong className="cal-next-timer is-completed">COMPLETED</strong>
            </div>
          </div>
        )}
      </div>

      <div className="cal-rounds-list">
        {races.map((r) => {
          const isSelected = Number(r.round) === Number(selectedRound);
          const isLive = r.status === "live";
          const isCompleted = r.status === "completed";
          const isNext = r.status === "next";

          return (
            <div
              key={r.round}
              className={`cal-round-item ${isSelected ? "selected" : ""} ${
                isCompleted ? "completed" : ""
              }`}
              onClick={() => onSelectRound(r.round)}
            >
              <div className="cal-round-num-col">
                <span className="cal-round-number">{r.round}</span>
                <span className="cal-round-word">Round</span>
              </div>

              <div className="cal-round-info-col">
                <div className="cal-round-country-row">
                  <CountryFlag
                    name={r.country || r.location || r.grand_prix_name}
                    size={15}
                  />
                  <span>
                    {[r.country, r.location].filter(Boolean).join(" / ")}
                  </span>
                </div>

                <h4 className="cal-round-gp-title">
                  {season} {r.grand_prix_name}
                </h4>

                <span className="cal-round-circuit-sub">{r.circuit_name}</span>
              </div>

              <div className="cal-round-status-col">
                <span
                  className={`cal-round-status-text ${
                    isLive
                      ? "is-live"
                      : isNext
                        ? "is-next"
                        : isCompleted
                          ? "is-completed"
                          : "is-upcoming"
                  }`}
                >
                  {isLive ? (
                    <>
                      <i
                        className="fa-solid fa-flag-checkered"
                        aria-hidden="true"
                      ></i>
                      <span>RACE WEEK</span>
                    </>
                  ) : isNext ? (
                    "Next"
                  ) : isCompleted ? (
                    "Completed"
                  ) : (
                    "Scheduled"
                  )}
                </span>
                <span className="cal-round-date-str">{r.weekend_range}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
