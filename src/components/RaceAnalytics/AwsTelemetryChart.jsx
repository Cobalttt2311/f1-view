import React, { useState } from "react";
import { getFloatingTooltipStyle } from "../../utils/raceAnalyticsHelpers";

function AwsTelemetryChart({
  axisTitle,
  minLabel,
  maxLabel,
  yMin,
  yMax,
  maxDist,
  currentDist,
  drivers,
  corners,
  cornerZones,
  valueAccessor,
  formatTooltipValue,
  showTurnHeader = false,
  zeroReferenceLine = false,
}) {
  const [hoverInfo, setHoverInfo] = useState(null);
  const svgW = 1040;
  const topHeaderH = showTurnHeader ? 34 : 10;
  const plotH = 165;
  const botPad = 14;
  const svgH = topHeaderH + plotH + botPad;
  const padL = 44;
  const padR = 14;
  const plotW = svgW - padL - padR;
  const safeMaxDist = Math.max(1, maxDist || 1);

  const xForDist = (d) =>
    padL + (Math.min(Math.max(0, d), safeMaxDist) / safeMaxDist) * plotW;
  const yForVal = (v) => {
    const clamped = Math.min(yMax, Math.max(yMin, v ?? yMin));
    return (
      topHeaderH +
      plotH -
      ((clamped - yMin) / Math.max(0.001, yMax - yMin)) * (plotH - 12) -
      6
    );
  };

  const handleSvgMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * svgW;
    if (svgX < padL || svgX > svgW - padR) {
      setHoverInfo(null);
      return;
    }
    const rawDist = ((svgX - padL) / plotW) * safeMaxDist;
    const targetDist = Math.min(rawDist, currentDist);

    const rows = [];
    drivers.forEach((drv) => {
      const pts = (drv.points || []).filter(
        (p) => (p.d ?? 0) <= currentDist + 1
      );
      if (pts.length === 0) return;
      let lo = 0;
      let hi = pts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((pts[mid].d ?? 0) < targetDist) lo = mid + 1;
        else hi = mid;
      }
      let bestPt = pts[lo];
      if (lo > 0) {
        const prevPt = pts[lo - 1];
        if (
          Math.abs((prevPt.d ?? 0) - targetDist) <
          Math.abs((bestPt.d ?? 0) - targetDist)
        ) {
          bestPt = prevPt;
        }
      }
      const val = valueAccessor(bestPt);
      rows.push({
        driver_code: drv.driver_code,
        color: drv.color || "#e10600",
        val,
        x: xForDist(bestPt.d ?? 0),
        y: yForVal(val),
      });
    });

    if (rows.length === 0) {
      setHoverInfo(null);
      return;
    }
    setHoverInfo({
      clientX: e.clientX,
      clientY: e.clientY,
      dist: targetDist,
      x: xForDist(targetDist),
      rows,
    });
  };

  const cursorX = xForDist(currentDist);
  const gridCols = 44;
  const gridRows = 6;
  const accentStroke = drivers[1]?.color || "#fde047";

  return (
    <div className="aws-chart-panel">
      <div className="aws-chart-scroll">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="aws-chart-svg"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setHoverInfo(null)}
        >
          {cornerZones.map((z, idx) => {
            const x1 = xForDist(z.d_start);
            const x2 = xForDist(z.d_end);
            const w = Math.max(16, x2 - x1);
            const cx = (x1 + x2) / 2;
            return (
              <g key={`zone-${idx}`}>
                <rect
                  x={x1}
                  y={topHeaderH}
                  width={w}
                  height={plotH}
                  fill="rgba(255, 255, 255, 0.045)"
                />
                {showTurnHeader && (
                  <>
                    <text
                      x={cx}
                      y={11}
                      textAnchor="middle"
                      className="aws-zone-speed-lbl"
                    >
                      {z.speed_class}
                    </text>
                    <path
                      d={`M ${x1 + 2} 19 L ${x1 + 2} 14 L ${x2 - 2} 14 L ${x2 - 2} 19`}
                      fill="none"
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="1"
                    />
                  </>
                )}
              </g>
            );
          })}

          {Array.from({ length: gridCols + 1 }).map((_, idx) => {
            const gx = padL + (idx / gridCols) * plotW;
            return (
              <line
                key={`gx-${idx}`}
                x1={gx}
                y1={topHeaderH}
                x2={gx}
                y2={topHeaderH + plotH}
                stroke="rgba(255,255,255,0.035)"
                strokeWidth="1"
              />
            );
          })}

          {zeroReferenceLine && yMin < 0 && yMax > 0 && (
            <line
              x1={padL}
              y1={yForVal(0)}
              x2={svgW - padR}
              y2={yForVal(0)}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}

          {Array.from({ length: gridRows + 1 }).map((_, idx) => {
            const gy = topHeaderH + (idx / gridRows) * plotH;
            return (
              <line
                key={`gy-${idx}`}
                x1={padL}
                y1={gy}
                x2={svgW - padR}
                y2={gy}
                stroke="rgba(255,255,255,0.045)"
                strokeWidth="1"
              />
            );
          })}

          {showTurnHeader &&
            (() => {
              const items = [];
              let lastRightEdge = padL;
              corners.forEach((c, idx) => {
                if (c.distance === null || c.distance === undefined) return;
                const rawCx = xForDist(c.distance);
                const isFirst = items.length === 0;
                const label = isFirst
                  ? `TURN ${c.number}${c.letter || ""}`
                  : `${c.number}${c.letter || ""}`;
                const halfWidth = isFirst ? 28 : 9;
                const minGap = 6;
                let cx = rawCx;
                if (cx - halfWidth < lastRightEdge + minGap) {
                  cx = lastRightEdge + minGap + halfWidth;
                }
                lastRightEdge = cx + halfWidth;
                items.push({ key: `turn-lbl-${idx}`, cx, label });
              });
              return items.map((it) => (
                <text
                  key={it.key}
                  x={it.cx}
                  y={topHeaderH + 17}
                  textAnchor="middle"
                  className="aws-turn-num-lbl"
                >
                  {it.label}
                </text>
              ));
            })()}

          <line
            x1={padL}
            y1={topHeaderH}
            x2={padL}
            y2={topHeaderH + plotH}
            stroke={accentStroke}
            strokeWidth="1.6"
          />
          <text
            x={16}
            y={topHeaderH + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90, 16, ${topHeaderH + plotH / 2})`}
            className="aws-yaxis-title"
          >
            {axisTitle}
          </text>
          <text
            x={33}
            y={topHeaderH + 22}
            textAnchor="middle"
            transform={`rotate(-90, 33, ${topHeaderH + 22})`}
            className="aws-yaxis-bound"
          >
            {maxLabel}
          </text>
          <text
            x={33}
            y={topHeaderH + plotH - 22}
            textAnchor="middle"
            transform={`rotate(-90, 33, ${topHeaderH + plotH - 22})`}
            className="aws-yaxis-bound"
          >
            {minLabel}
          </text>

          {drivers.map((drv) => {
            const color = drv.color || "#e10600";
            const pts = (drv.points || []).filter(
              (p) => (p.d ?? 0) <= currentDist + 1
            );
            if (pts.length === 0) return null;

            const pathD = pts
              .map((p, idx) => {
                const x = xForDist(p.d ?? 0).toFixed(1);
                const y = yForVal(valueAccessor(p)).toFixed(1);
                return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
              })
              .join(" ");

            const lastPt = pts[pts.length - 1];
            const lx = xForDist(lastPt.d ?? 0);
            const ly = yForVal(valueAccessor(lastPt));

            return (
              <g key={drv.driver_code}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={lx} cy={ly} r="3.2" fill={color} />
              </g>
            );
          })}

          <line
            x1={cursorX}
            y1={topHeaderH}
            x2={cursorX}
            y2={topHeaderH + plotH}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {hoverInfo && (
            <g pointerEvents="none">
              <line
                x1={hoverInfo.x}
                y1={topHeaderH}
                x2={hoverInfo.x}
                y2={topHeaderH + plotH}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1"
              />
              {hoverInfo.rows.map((r) => (
                <circle
                  key={`hover-${r.driver_code}`}
                  cx={r.x}
                  cy={r.y}
                  r="4.2"
                  fill={r.color}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
              ))}
            </g>
          )}
        </svg>
      </div>

      {hoverInfo && (
        <div
          className="f1-stint-tooltip aws-telemetry-tooltip"
          style={getFloatingTooltipStyle(hoverInfo.clientX, hoverInfo.clientY)}
        >
          <div className="f1-stint-tooltip-head">
            <strong className="f1-stint-tooltip-code">
              {(hoverInfo.dist / 1000).toFixed(3)} km
            </strong>
          </div>
          <div className="f1-stint-tooltip-body">
            {hoverInfo.rows.map((r) => (
              <div key={r.driver_code} className="aws-telemetry-tooltip-row">
                <span
                  className="aws-telemetry-tooltip-line"
                  style={{ backgroundColor: r.color }}
                />
                <span className="aws-telemetry-tooltip-code">
                  {r.driver_code}
                </span>
                <strong className="aws-telemetry-tooltip-val">
                  {formatTooltipValue
                    ? formatTooltipValue(r.val)
                    : Math.round(r.val)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default React.memo(AwsTelemetryChart);
