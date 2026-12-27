import React from "react";
import { getTeamLogo } from "../../utils/f1Assets";

function LapChartBroadcastSvg({
  board,
  selectedDrivers,
  hoveredDriver,
  onHoverDriver,
  onToggleDriver,
}) {
  const byName = {};
  (board.drivers || []).forEach((d) => {
    byName[d.name] = d;
  });
  const leftOrdered = (board.left_order || [])
    .map((n) => byName[n])
    .filter(Boolean);
  const rightOrdered = (board.right_order || [])
    .map((n) => byName[n])
    .filter(Boolean);

  const rowH = 24;
  const topPad = 36;
  const bottomPad = 18;
  const svgH = topPad + board.row_count * rowH + bottomPad;
  const svgW = 1140;
  const plotLeft = 86;
  const plotRight = 936;
  const plotW = plotRight - plotLeft;
  const maxLap = Math.max(1, board.max_lap);

  const xForLap = (lap) =>
    maxLap === 1 ? plotLeft : plotLeft + ((lap - 1) / (maxLap - 1)) * plotW;
  const yForPos = (pos) => topPad + (pos - 0.5) * rowH;

  const lapTicks = [1];
  for (let l = 5; l < maxLap; l += 5) lapTicks.push(l);
  if (maxLap > 1 && lapTicks[lapTicks.length - 1] !== maxLap) {
    lapTicks.push(maxLap);
  }

  return (
    <div className="lap-broadcast-card">
      <div className="lap-broadcast-scroll">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="lap-broadcast-svg"
          role="img"
          aria-label="Formula 1 Race Classification Lap Chart"
        >
          <text x={8} y={20} className="lap-svg-axis-hdr" textAnchor="start">
            LAP
          </text>
          {lapTicks.map((l) => (
            <text
              key={l}
              x={xForLap(l)}
              y={20}
              className="lap-svg-axis-hdr"
              textAnchor="middle"
            >
              {l}
            </text>
          ))}
          <text x={960} y={20} className="lap-svg-axis-hdr" textAnchor="start">
            FINISH
          </text>

          {Array.from({ length: board.row_count }).map((_, idx) => {
            const y = yForPos(idx + 1);
            return (
              <line
                key={idx}
                x1={plotLeft}
                y1={y}
                x2={plotRight}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            );
          })}

          {leftOrdered.map((d, idx) => {
            const visible = selectedDrivers[d.name] !== false;
            const isDimmed =
              !visible || (hoveredDriver && hoveredDriver !== d.name);
            const y = yForPos(
              d.start_pos <= board.row_count ? d.start_pos : idx + 1
            );
            const logoUrl = d.team ? getTeamLogo(d.team) : null;
            return (
              <g
                key={`left-${d.name}`}
                style={{ cursor: "pointer" }}
                opacity={isDimmed ? 0.25 : 1}
                onMouseEnter={() => onHoverDriver(d.name)}
                onMouseLeave={() => onHoverDriver(null)}
                onClick={() => onToggleDriver(d.name)}
              >
                <rect
                  x={8}
                  y={y - 7}
                  width={3.5}
                  height={14}
                  rx={1.5}
                  fill={d.color}
                />
                {logoUrl && (
                  <image
                    href={logoUrl}
                    x={16}
                    y={y - 7}
                    width={14}
                    height={14}
                    preserveAspectRatio="xMidYMid meet"
                  />
                )}
                <text
                  x={logoUrl ? 35 : 17}
                  y={y + 4}
                  className="lap-svg-left-code"
                >
                  {d.code}
                </text>
              </g>
            );
          })}

          {(board.drivers || []).map((d) => {
            if (selectedDrivers[d.name] === false) return null;
            if (!d.lap_nums || d.lap_nums.length === 0) return null;

            const isHighlighted = hoveredDriver === d.name;
            const isDimmed = hoveredDriver && hoveredDriver !== d.name;
            const points = d.lap_nums
              .map((l) => `${xForLap(l)},${yForPos(d.positions[String(l)])}`)
              .join(" ");
            const lastX = xForLap(d.last_lap);
            const lastY = yForPos(d.end_pos);

            return (
              <g
                key={`line-${d.name}`}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => onHoverDriver(d.name)}
                onMouseLeave={() => onHoverDriver(null)}
                onClick={() => onToggleDriver(d.name)}
              >
                <polyline
                  fill="none"
                  stroke={d.color}
                  strokeWidth={isHighlighted ? 3.8 : 2.3}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  opacity={isDimmed ? 0.14 : 0.95}
                  points={points}
                />
                <circle
                  cx={lastX}
                  cy={lastY}
                  r={isHighlighted ? 4.5 : 3.2}
                  fill={d.color}
                  opacity={isDimmed ? 0.2 : 1}
                />
              </g>
            );
          })}

          {rightOrdered.map((d, idx) => {
            const visible = selectedDrivers[d.name] !== false;
            const isDimmed =
              !visible || (hoveredDriver && hoveredDriver !== d.name);
            const y = yForPos(idx + 1);
            return (
              <g
                key={`right-${d.name}`}
                style={{ cursor: "pointer" }}
                opacity={isDimmed ? 0.25 : 1}
                onMouseEnter={() => onHoverDriver(d.name)}
                onMouseLeave={() => onHoverDriver(null)}
                onClick={() => onToggleDriver(d.name)}
              >
                {!d.is_dnf && d.finish_ordinal && (
                  <text
                    x={960}
                    y={y + 4}
                    className="lap-svg-rank"
                    textAnchor="start"
                  >
                    {d.finish_ordinal}
                  </text>
                )}
                <text
                  x={1004}
                  y={y + 4}
                  className="lap-svg-right-name"
                  textAnchor="start"
                >
                  {d.last_name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default React.memo(LapChartBroadcastSvg);
