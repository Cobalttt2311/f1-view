import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import { getTeamColor } from "../../../utils/teamColors";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Legend,
);

export default function CareerTrajectoryChart({ rows, titleYears }) {
  const { data, options } = useMemo(() => {
    const titleSet = new Set(titleYears);
    const maxPos = Math.max(5, ...rows.map((r) => r.position || 0));
    const tick = "#94a3b8";

    return {
      data: {
        labels: rows.map((r) => String(r.year)),
        datasets: [
          {
            type: "line",
            label: "Championship Position",
            data: rows.map((r) => r.position),
            yAxisID: "y1",
            borderColor: "#ffffff",
            backgroundColor: "#ffffff",
            borderWidth: 2,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            tension: 0.25,
            spanGaps: true,
            clip: false,
            order: 1,
          },
          {
            type: "bar",
            label: "Points",
            data: rows.map((r) => r.points),
            yAxisID: "y",
            backgroundColor: rows.map((r) =>
              titleSet.has(r.year) ? "#ffb800" : `${getTeamColor(r.team)}b3`,
            ),
            borderRadius: 4,
            order: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { labels: { color: tick, boxWidth: 12 } },
          tooltip: {
            callbacks: {
              title: (items) => {
                const r = rows[items[0].dataIndex];
                return `${r.year}${titleSet.has(r.year) ? " 🏆 Champion" : ""}`;
              },
              afterBody: (items) => {
                const r = rows[items[0].dataIndex];
                return r.team ? `Team: ${r.team}` : "";
              },
            },
          },
        },
        scales: {
          x: { ticks: { color: tick, maxRotation: 60, autoSkip: true }, grid: { display: false } },
          y: {
            beginAtZero: true,
            ticks: { color: tick },
            grid: { color: "rgba(255,255,255,0.06)" },
            title: { display: true, text: "Points", color: tick },
          },
          y1: {
            position: "right",
            reverse: true,
            min: 0,
            max: maxPos + 1,
            ticks: {
              color: tick,
              stepSize: 1,
              callback: (v) => (v >= 1 && Number.isInteger(v) ? `P${v}` : ""),
            },
            grid: { drawOnChartArea: false },
          },
        },
      },
    };
  }, [rows, titleYears]);

  return (
    <div className="hof-chart-wrap">
      <Chart type="bar" data={data} options={options} />
    </div>
  );
}
