import React from "react";

function QualifyingTimingTower({
  rows,
  showTyreCol,
  showLapsCol,
  qualiSortDir,
  onToggleSort,
}) {
  if (!rows || rows.length === 0) return null;
  const isAsc = qualiSortDir !== "desc";

  return (
    <div className="f1-minimal-panel f1-live-timing-panel mt-3">
      <div className="f1-live-timing-scroll">
        <table className="f1-live-timing-table is-f1-timing-tower">
          <thead>
            <tr>
              <th className="text-left">POSITION</th>
              <th
                className="text-center is-sortable-th"
                onClick={onToggleSort}
                title="Sort by Best Lap"
              >
                <span className="f1-lt-sort-hdr">
                  BEST LAP
                  <i
                    className={`fa-solid fa-chevron-${isAsc ? "down" : "up"}`}
                  />
                </span>
              </th>
              <th className="text-center">GAP</th>
              <th className="text-center">S1</th>
              <th className="text-center">S2</th>
              <th className="text-center">S3</th>
              {showTyreCol && <th className="text-center">TYRE</th>}
              {showLapsCol && <th className="text-center">LAPS</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((drv, idx) => (
              <tr key={drv.driver_code}>
                <td className="text-left">
                  <div className="f1-lt-driver-cell">
                    <span className="f1-lt-pos">{idx + 1}</span>
                    <span
                      className="f1-lt-team-bar"
                      style={{ backgroundColor: drv.team_color || "#64748b" }}
                    />
                    <span className="f1-lt-surname" title={drv.driver_name}>
                      {drv.last_name}
                    </span>
                  </div>
                </td>
                <td className="text-center">
                  {drv.best_ms != null ? (
                    <span
                      className={`f1-lt-pill ${
                        drv.is_global_best ? "is-purple" : "is-green"
                      }`}
                    >
                      {drv.best_lap_str}
                    </span>
                  ) : (
                    <span className="f1-lt-empty">-</span>
                  )}
                </td>
                <td className="text-center">
                  <span className="f1-lt-gap">{drv.gap_str}</span>
                </td>
                {[drv.s1, drv.s2, drv.s3].map((secObj, sIdx) => (
                  <td
                    key={`qsec-${drv.driver_code}-${sIdx}`}
                    className="text-center"
                    title={secObj ? `S${sIdx + 1}: ${secObj.time_str}` : ""}
                  >
                    {secObj ? (
                      <span className={`f1-lt-sector-bar ${secObj.status}`} />
                    ) : null}
                  </td>
                ))}
                {showTyreCol && (
                  <td className="text-center">
                    {drv.compound_short ? (
                      <div
                        className="f1-lt-tyre-cell"
                        title={`${drv.compound_label}${
                          drv.tyre_age != null ? ` (${drv.tyre_age} laps)` : ""
                        }`}
                      >
                        {drv.tyre_age != null && (
                          <span
                            className={`f1-lt-tyre-age ${
                              drv.compound_short === "M" ? "is-medium" : ""
                            }`}
                          >
                            {drv.tyre_age}
                          </span>
                        )}
                        <span
                          className="f1-lt-tyre-ring"
                          style={{
                            borderColor: drv.compound_color,
                            color: drv.compound_color,
                          }}
                        >
                          {drv.compound_short}
                        </span>
                      </div>
                    ) : (
                      <span className="f1-lt-empty">-</span>
                    )}
                  </td>
                )}
                {showLapsCol && (
                  <td className="text-center">
                    <span className="f1-lt-laps">
                      {drv.total_laps > 0 ? drv.total_laps : "-"}
                    </span>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default React.memo(QualifyingTimingTower);
