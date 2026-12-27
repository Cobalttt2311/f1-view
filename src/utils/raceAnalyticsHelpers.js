/**
 * Minimal client-side UI helpers for Race Analytics playback scrubbing and
 * viewport-aware floating tooltips. All heavy computations (breakdown %,
 * delta interpolation, corner zones, track SVG geometry, timing tower, stints,
 * and laptime matrix) are computed on the backend (`/api/v2/race-analytics/*`).
 */

export function getPointAtTime(points, targetTimeMs) {
  if (!Array.isArray(points) || points.length === 0) return null;
  if (targetTimeMs <= (points[0].t ?? 0)) return points[0];
  const last = points[points.length - 1];
  if (targetTimeMs >= (last.t ?? 0)) return last;
  for (let i = 1; i < points.length; i++) {
    if ((points[i].t ?? 0) >= targetTimeMs) return points[i];
  }
  return last;
}

export function getFloatingTooltipStyle(x, y) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const flipLeft = x > vw - 220;
  const flipDown = y < 150;
  return {
    left: `${flipLeft ? x - 14 : x + 14}px`,
    top: `${flipDown ? y + 16 : y - 12}px`,
    transform: `translate(${flipLeft ? "-100%" : "0"}, ${flipDown ? "0" : "-100%"})`,
  };
}
