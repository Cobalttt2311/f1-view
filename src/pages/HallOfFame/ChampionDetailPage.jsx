import React, { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { F1Api, toArray, toObject } from "../../api/client";
import { useHallOfFame } from "./HallOfFamePage";
import ChampionHero from "./components/ChampionHero";
import ChampionKpiGrid from "./components/ChampionKpiGrid";
import CareerTrajectoryChart from "./components/CareerTrajectoryChart";
import ConversionDonuts from "./components/ConversionDonuts";
import TitleTimeline from "./components/TitleTimeline";
import TeamsJourney from "./components/TeamsJourney";
import AllTimeRankBadges from "./components/AllTimeRankBadges";
import ChampionBio from "./components/ChampionBio";
import { ChartSkeleton, CardGridSkeleton } from "../../components/common/Skeleton";
import {
  buildTeamStints,
  findRank,
  normalizeName,
  parseSeasonsActive,
  sortChampions,
  yearRange,
} from "../../utils/championHelpers";

const STALE = Infinity;

function Panel({ title, icon, children, className = "" }) {
  return (
    <div className={`f1-minimal-panel hof-panel ${className}`}>
      <div className="panel-header-bar">
        <h3 className="panel-title">
          <i className={`fa-solid ${icon}`}></i> {title}
        </h3>
      </div>
      <div className="hof-panel-body">{children}</div>
    </div>
  );
}

export default function ChampionDetailPage() {
  const { slug } = useParams();
  const { data: champions = [], isLoading: loadingList } = useHallOfFame();

  const ordered = useMemo(() => sortChampions(champions, "titles"), [champions]);
  const index = ordered.findIndex((c) => c.slug === slug);
  const champion = index >= 0 ? ordered[index] : null;
  const prev = index > 0 ? ordered[index - 1] : null;
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;
  const driverId = champion?.driver_id ?? null;

  useEffect(() => {
    window.scrollTo?.(0, 0);
    document.querySelector(".f1-main-content")?.scrollTo?.(0, 0);
  }, [slug]);

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ["driverProfile", driverId],
    queryFn: async () => toObject(await F1Api.getDriverProfile(driverId)),
    enabled: !!driverId,
    staleTime: STALE,
  });

  const span = champion
    ? parseSeasonsActive(profile?.seasons_active, champion.years)
    : null;
  const activeYears = useMemo(
    () => (span ? yearRange(span.start, span.end) : []),
    [span?.start, span?.end],
  );

  // Fetch season-by-season stats in small throttled batches (3 at a time)
  // to avoid overwhelming the Vercel/Neon serverless pool with 20+ concurrent requests.
  const { data: rows = [], isLoading: seasonsLoading } = useQuery({
    queryKey: ["driverCareerSeasons", driverId, span?.start, span?.end],
    enabled: !!driverId && !!profile && activeYears.length > 0,
    staleTime: STALE,
    queryFn: async ({ signal }) => {
      const BATCH_SIZE = 3;
      const collected = [];

      const fetchYear = async (year) => {
        let data = toObject(await F1Api.getDriverProfile(driverId, year));
        if (!data && !signal?.aborted) {
          await new Promise((r) => setTimeout(r, 250));
          data = toObject(await F1Api.getDriverProfile(driverId, year));
        }
        return { year, data };
      };

      for (let i = 0; i < activeYears.length; i += BATCH_SIZE) {
        if (signal?.aborted) break;
        const batch = activeYears.slice(i, i + BATCH_SIZE);
        const results = await Promise.all(batch.map(fetchYear));
        for (const { year, data } of results) {
          if (data && data.season_year) {
            collected.push({
              year,
              position: Number(data.season_position) || null,
              points: Number(data.season_points) || 0,
              team: data.season_team || "",
            });
          }
        }
      }
      return collected;
    },
  });

  const stints = useMemo(() => buildTeamStints(rows), [rows]);

  const { data: ranks } = useQuery({
    queryKey: ["hofRanks"],
    queryFn: async () => {
      const [w, l, c] = await Promise.all([
        F1Api.getAllTimeWinners(),
        F1Api.getMostLapsLed(),
        F1Api.getCircuitMasters(),
      ]);
      return { winners: toArray(w), laps: toArray(l), circuits: toArray(c) };
    },
    staleTime: STALE,
  });

  const badges = useMemo(() => {
    if (!champion || !ranks) return [];
    const out = [];
    const w = findRank(ranks.winners, champion.driver_name, "total_race_wins");
    if (w)
      out.push({
        label: "All-Time Race Wins",
        rank: w.rank,
        detail: `${w.row.total_race_wins} victories`,
      });
    const l = findRank(ranks.laps, champion.driver_name, "total_laps_led");
    if (l)
      out.push({
        label: "All-Time Laps Led",
        rank: l.rank,
        detail: `${Number(l.row.total_laps_led).toLocaleString("en-US")} laps in P1`,
      });
    const targetName = normalizeName(champion.driver_name);
    const mine = ranks.circuits
      .filter((r) => normalizeName(r.driver_name) === targetName)
      .sort((a, b) => b.total_wins_at_circuit - a.total_wins_at_circuit);
    mine.slice(0, 3).forEach((r) =>
      out.push({
        label: `Circuit Master · ${r.circuit_name}`,
        rank: 1,
        detail: `${r.total_wins_at_circuit} wins at this circuit`,
      }),
    );
    return out;
  }, [champion, ranks]);

  if (loadingList) {
    return (
      <section className="content-view active">
        <ChartSkeleton height={320} />
      </section>
    );
  }

  if (!champion) {
    return (
      <section className="content-view active">
        <div className="f1-empty-state">
          Champion not found.{" "}
          <Link to="/hall-of-fame" className="hof-back-link">
            Back to Hall of Fame
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section id="view-champion-detail" className="content-view active hof-detail">
      <nav className="hof-breadcrumb">
        <Link to="/hall-of-fame" className="hof-back-link">
          <i className="fa-solid fa-arrow-left"></i> Hall of Fame
        </Link>
        <span>/</span>
        <span>{champion.driver_name}</span>
      </nav>

      <ChampionHero champion={champion} profile={profile} stints={stints} />

      {driverId && loadingProfile ? (
        <CardGridSkeleton count={8} cardHeight={80} />
      ) : (
        <ChampionKpiGrid champion={champion} profile={profile} />
      )}

      {!driverId && (
        <div className="hof-notice">
          <i className="fa-solid fa-circle-info"></i> Detailed career statistics are not
          available for this champion yet. Showing Hall of Fame data only.
        </div>
      )}

      <div className="hof-grid-main">
        {driverId && (
          <>
            <Panel title="Career Trajectory" icon="fa-chart-column" className="hof-span-main">
              {seasonsLoading && rows.length === 0 ? (
                <ChartSkeleton height={300} />
              ) : rows.length > 0 ? (
                <>
                  <CareerTrajectoryChart rows={rows} titleYears={champion.years} />
                  <p className="hof-chart-note">
                    Gold bars mark championship seasons. Points scales differ across eras.
                  </p>
                </>
              ) : (
                <div className="f1-empty-state">No season data available.</div>
              )}
            </Panel>

            <Panel title="Conversion Rates" icon="fa-bullseye" className="hof-span-side">
              {loadingProfile ? (
                <ChartSkeleton height={200} />
              ) : (
                <ConversionDonuts profile={profile} />
              )}
            </Panel>
          </>
        )}

        <Panel title="Career Timeline" icon="fa-timeline" className="hof-span-main">
          <TitleTimeline
            start={span?.start}
            end={span?.end}
            titleYears={champion.years}
            rows={rows}
          />
        </Panel>

        <Panel title="All-Time Rankings" icon="fa-ranking-star" className="hof-span-side">
          <AllTimeRankBadges badges={badges} />
        </Panel>

        {driverId && (
          <Panel title="Teams Journey" icon="fa-flag-checkered" className="hof-span-full">
            <TeamsJourney
              stints={stints}
              fallbackTeams={profile?.teams_driven_for}
              isLoading={seasonsLoading}
            />
          </Panel>
        )}
      </div>

      <Panel title="Biography" icon="fa-book-open" className="hof-bio-panel">
        <ChampionBio bio={champion.bio} />
      </Panel>

      <div className="hof-pager">
        {prev ? (
          <Link to={`/hall-of-fame/${prev.slug}`} className="hof-pager-btn">
            <i className="fa-solid fa-arrow-left"></i>
            <span>
              <small>Previous</small>
              {prev.driver_name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/hall-of-fame/${next.slug}`} className="hof-pager-btn is-next">
            <span>
              <small>Next</small>
              {next.driver_name}
            </span>
            <i className="fa-solid fa-arrow-right"></i>
          </Link>
        ) : (
          <span />
        )}
      </div>
    </section>
  );
}
