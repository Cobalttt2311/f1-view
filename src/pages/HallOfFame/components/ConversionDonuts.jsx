import React from "react";
import { Chart as ChartJS, ArcElement, DoughnutController, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { toPercent } from "../../../utils/championHelpers";

ChartJS.register(ArcElement, DoughnutController, Tooltip);

function Donut({ label, part, total, color }) {
  const pct = toPercent(part, total);
  const safePart = Math.max(Number(part) || 0, 0);
  const safeTotal = Math.max(Number(total) || 0, 0);
  const data = {
    labels: [label, "Other"],
    datasets: [
      {
        data: [safePart, Math.max(safeTotal - safePart, 0)],
        backgroundColor: [color, "rgba(255,255,255,0.07)"],
        borderWidth: 0,
      },
    ],
  };
  const options = {
    cutout: "74%",
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  };
  return (
    <div className="hof-donut">
      <div className="hof-donut-canvas">
        <Doughnut data={data} options={options} />
        <div className="hof-donut-center">
          <strong>{pct}%</strong>
        </div>
      </div>
      <span className="hof-donut-label">{label}</span>
      <span className="hof-donut-sub">
        {safePart} / {safeTotal}
      </span>
    </div>
  );
}

export default function ConversionDonuts({ profile }) {
  const races = Number(profile?.total_races_entered) || 0;
  const dnfs = Number(profile?.total_dnfs) || 0;
  const finishes = Math.max(races - dnfs, 0);
  const points = Number(profile?.total_career_points) || 0;
  const fastestLaps = Number(profile?.total_fastest_laps) || 0;

  const ptsPerRace = races > 0 ? (points / races).toFixed(2) : "-";
  const flRate = toPercent(fastestLaps, races);
  const dnfRate = toPercent(dnfs, races);

  return (
    <div className="hof-conversion-wrap">
      <div className="hof-donuts">
        <Donut label="Win Rate" part={profile?.total_career_wins} total={races} color="#ffb800" />
        <Donut label="Podium Rate" part={profile?.total_career_podiums} total={races} color="#00d2be" />
        <Donut label="Pole Rate" part={profile?.total_career_poles} total={races} color="#e10600" />
        <Donut label="Finish Rate" part={finishes} total={races} color="#00d66c" />
      </div>

      <div className="hof-conversion-metrics">
        <div className="hof-conv-stat">
          <strong>{ptsPerRace}</strong>
          <span>Pts / Race</span>
        </div>
        <div className="hof-conv-stat">
          <strong>{flRate}%</strong>
          <span>Fastest Lap</span>
        </div>
        <div className="hof-conv-stat">
          <strong>{dnfRate}%</strong>
          <span>DNF Rate</span>
        </div>
      </div>
    </div>
  );
}
