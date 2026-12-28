/**
 * Shared Chart.js external HTML tooltip renderer.
 * Prevents canvas-height clipping on mobile & desktop when 20+ drivers are active,
 * clamps to viewport bounds, and supports vertical scrolling for dense lists.
 */

const TOOLTIP_ID = "f1-chartjs-ext-tooltip";
let listenersBound = false;

function hideTooltipEl(el) {
  if (!el) return;
  el.style.opacity = "0";
  el.style.pointerEvents = "none";
  el.style.visibility = "hidden";
}

function getOrCreateTooltipEl() {
  let el = document.getElementById(TOOLTIP_ID);
  if (!el) {
    el = document.createElement("div");
    el.id = TOOLTIP_ID;
    el.className = "f1-chartjs-ext-tooltip";
    document.body.appendChild(el);
  }
  if (!listenersBound) {
    listenersBound = true;
    document.addEventListener(
      "pointerdown",
      (e) => {
        const tip = document.getElementById(TOOLTIP_ID);
        if (!tip) return;
        if (!tip.contains(e.target) && e.target.tagName !== "CANVAS") {
          hideTooltipEl(tip);
        }
      },
      { passive: true }
    );
    window.addEventListener(
      "scroll",
      (e) => {
        const tip = document.getElementById(TOOLTIP_ID);
        if (!tip) return;
        if (!tip.contains(e.target)) {
          hideTooltipEl(tip);
        }
      },
      { passive: true }
    );
  }
  return el;
}

export function externalChartTooltip(context) {
  const { chart, tooltip } = context;
  const el = getOrCreateTooltipEl();

  if (!tooltip || tooltip.opacity === 0 || !tooltip.body?.length) {
    hideTooltipEl(el);
    return;
  }

  const titleLines = tooltip.title || [];
  const bodyLines = tooltip.body.map((b) => b.lines).flat().filter(Boolean);
  const colors = tooltip.labelColors || [];

  el.innerHTML = "";

  if (titleLines.length > 0) {
    const titleEl = document.createElement("div");
    titleEl.className = "f1-chartjs-ext-title";
    titleEl.textContent = titleLines[0];
    el.appendChild(titleEl);
  }

  const listEl = document.createElement("div");
  listEl.className = "f1-chartjs-ext-list";

  bodyLines.forEach((line, idx) => {
    const row = document.createElement("div");
    row.className = "f1-chartjs-ext-row";

    const dot = document.createElement("span");
    dot.className = "f1-chartjs-ext-dot";
    const c = colors[idx];
    dot.style.backgroundColor = c?.backgroundColor || c?.borderColor || "#ffffff";

    const text = document.createElement("span");
    text.className = "f1-chartjs-ext-text";
    text.textContent = line.trim();

    row.appendChild(dot);
    row.appendChild(text);
    listEl.appendChild(row);
  });

  el.appendChild(listEl);

  el.style.visibility = "visible";
  el.style.opacity = "1";
  el.style.pointerEvents = "auto";

  const canvasRect = chart.canvas.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const tipW = el.offsetWidth || 200;
  const tipH = el.offsetHeight || 180;
  const margin = 10;

  let left = canvasRect.left + tooltip.caretX + 12;
  if (left + tipW + margin > vw) {
    left = canvasRect.left + tooltip.caretX - tipW - 12;
  }
  left = Math.max(margin, Math.min(left, vw - tipW - margin));

  let top = canvasRect.top + tooltip.caretY - tipH / 2;
  if (top + tipH + margin > vh) {
    top = vh - tipH - margin;
  }
  top = Math.max(margin, top);

  el.style.left = `${Math.round(left)}px`;
  el.style.top = `${Math.round(top)}px`;
}
