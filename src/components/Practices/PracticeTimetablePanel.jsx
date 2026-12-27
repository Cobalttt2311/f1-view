import React from "react";

export default function PracticeTimetablePanel({ practiceData, timezone }) {
  const sessions = practiceData?.sessions || [];

  return (
    <div className="f1-minimal-panel">
      <div className="panel-header-bar">
        <div>
          <h3 className="panel-title">Practice Sessions Timetable</h3>
          <p className="panel-subtitle">Displayed in {timezone} timezone</p>
        </div>
      </div>

      <div className="cal-sessions-table p-3">
        {sessions.map((s) => (
          <div key={s.code} className="cal-session-line">
            <div className="cal-session-left">
              <span className="cal-session-badge">{s.code}</span>
              <div className="mt-1">
                <strong className="cell-strong">{s.title}</strong>
                <div className="cal-session-meta">{s.desc}</div>
              </div>
            </div>
            <div className="cal-session-right">
              <div className="cal-session-datetime">
                {s.date} • <strong>{s.time_display}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
