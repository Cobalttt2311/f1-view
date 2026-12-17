import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { F1Api, toArray } from "../../api/client";
import F1Select from "../../components/common/F1Select";
import { CountryFlag } from "../../utils/flags";
import { CardGridSkeleton } from "../../components/common/Skeleton";
import {
  CHAMPION_SORT_OPTIONS,
  ERA_OPTIONS,
  enrichChampion,
  normalizeName,
  sortChampions,
} from "../../utils/championHelpers";

export function useHallOfFame() {
  return useQuery({
    queryKey: ["hallOfFame"],
    queryFn: async () => toArray(await F1Api.getHallOfFame()).map(enrichChampion),
    staleTime: Infinity,
  });
}

export default function HallOfFamePage() {
  const { data: champions = [], isLoading } = useHallOfFame();
  const [sortKey, setSortKey] = useState("titles");
  const [era, setEra] = useState("all");
  const [search, setSearch] = useState("");

  const summary = useMemo(() => {
    const titles = champions.reduce((s, c) => s + (Number(c.titles_count) || 0), 0);
    const wins = champions.reduce((s, c) => s + (Number(c.total_wins) || 0), 0);
    const nations = new Set(champions.map((c) => c.nationality).filter(Boolean));
    const firstYear = Math.min(...champions.map((c) => c.firstTitle || 9999));
    return { titles, wins, nations: nations.size, firstYear };
  }, [champions]);

  const visible = useMemo(() => {
    const q = normalizeName(search);
    const filtered = champions.filter(
      (c) =>
        (era === "all" || c.era === era) &&
        (!q ||
          normalizeName(c.driver_name).includes(q) ||
          normalizeName(c.nationality).includes(q)),
    );
    return sortChampions(filtered, sortKey);
  }, [champions, sortKey, era, search]);

  return (
    <section id="view-hall-of-fame" className="content-view active">
      <div className="f1-page-header">
        <div>
          <span className="page-overline">LEGENDARY WORLD CHAMPIONS</span>
          <h2 className="page-main-title">Hall of Fame</h2>
        </div>
      </div>

      {champions.length > 0 && (
        <div className="hof-summary-strip">
          <div className="hof-summary-item">
            <strong>{champions.length}</strong>
            <span>Champions</span>
          </div>
          <div className="hof-summary-item">
            <strong>{summary.titles}</strong>
            <span>Titles</span>
          </div>
          <div className="hof-summary-item">
            <strong>{summary.wins.toLocaleString("en-US")}</strong>
            <span>Combined Wins</span>
          </div>
          <div className="hof-summary-item">
            <strong>{summary.nations}</strong>
            <span>Nations</span>
          </div>
          <div className="hof-summary-item">
            <strong>{summary.firstYear}</strong>
            <span>First Title</span>
          </div>
        </div>
      )}

      <div className="hof-toolbar">
        <input
          type="search"
          className="f1-minimal-search hof-search"
          placeholder="Search champion or nationality..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <F1Select
          id="hof-era-select"
          value={era}
          onChange={setEra}
          options={ERA_OPTIONS}
        />
        <F1Select
          id="hof-sort-select"
          value={sortKey}
          onChange={setSortKey}
          options={CHAMPION_SORT_OPTIONS}
        />
      </div>

      {isLoading ? (
        <CardGridSkeleton count={8} cardHeight={260} />
      ) : visible.length === 0 ? (
        <div className="f1-empty-state">No champions match your filters.</div>
      ) : (
        <div className="hof-champions-grid">
          {visible.map((ch) => (
            <Link
              key={ch.slug}
              to={`/hall-of-fame/${ch.slug}`}
              className="hof-champion-card"
            >
              <div className="hof-card-img-wrap">
                {ch.image_path ? (
                  <img
                    src={ch.image_path}
                    alt={ch.driver_name}
                    className="hof-card-img"
                    loading="lazy"
                  />
                ) : (
                  <div className="hof-card-img-fallback">
                    <i className="fa-solid fa-trophy"></i>
                  </div>
                )}
                <span className="hof-titles-badge">
                  <i className="fa-solid fa-star"></i> {ch.titles_count}×
                </span>
              </div>
              <div className="hof-card-body">
                <h4 className="hof-card-name">
                  {ch.nationality && <CountryFlag name={ch.nationality} size={16} />}
                  <span>{ch.driver_name}</span>
                </h4>
                <div className="hof-card-stats">
                  <span>
                    <b>{ch.total_wins ?? "-"}</b> Wins
                  </span>
                  <span>
                    <b>{ch.total_podiums ?? "-"}</b> Podiums
                  </span>
                </div>
                <span className="hof-years-pill">
                  {ch.years.length > 0
                    ? ch.years.length > 3
                      ? `${ch.firstTitle} – ${ch.lastTitle}`
                      : ch.years.join(" · ")
                    : "-"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
