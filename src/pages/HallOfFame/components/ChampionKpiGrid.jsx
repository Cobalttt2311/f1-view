import React from "react";
import AnimatedNumber from "../../../components/common/AnimatedNumber";

export default function ChampionKpiGrid({ champion, profile }) {
  const titles = Math.max(
    Number(profile?.world_championships) || 0,
    Number(champion.titles_count) || 0,
  );
  const items = [
    { label: "Titles", value: titles, gold: true },
    { label: "Race Wins", value: profile?.total_career_wins ?? champion.total_wins },
    { label: "Podiums", value: profile?.total_career_podiums ?? champion.total_podiums },
    { label: "Pole Positions", value: profile?.total_career_poles },
    { label: "Fastest Laps", value: profile?.total_fastest_laps },
    { label: "Races Entered", value: profile?.total_races_entered },
    { label: "Career Points", value: profile?.total_career_points },
    { label: "DNFs", value: profile?.total_dnfs },
  ];

  return (
    <div className="hof-kpi-grid">
      {items.map((it) => (
        <div key={it.label} className={`hof-kpi-card ${it.gold ? "is-gold" : ""}`}>
          <span className="hof-kpi-value">
            {it.value === null || it.value === undefined ? (
              "-"
            ) : (
              <AnimatedNumber value={it.value} />
            )}
          </span>
          <span className="hof-kpi-label">{it.label}</span>
        </div>
      ))}
    </div>
  );
}
